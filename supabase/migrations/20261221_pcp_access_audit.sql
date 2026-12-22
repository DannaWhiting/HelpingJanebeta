-- Helping Jane: 7-day post-hospital visit refusals (append-only)
-- NOT APPLIED YET. Run in Supabase once accounts exist (Phase 2). Mirrors S.pcpAudit in src/legacy/helpingJane.js.

create table if not exists public.pcp_access_audit (
  id                 uuid primary key default gen_random_uuid(),
  event_type         text not null default 'pcp_7day_access_failure' check (event_type = 'pcp_7day_access_failure'),
  created_at         timestamptz not null default now(),   -- always the server's clock (see trigger)
  created_by         uuid not null default auth.uid(),
  family_ref         text not null,
  is_pilot_member    boolean not null default false,
  refused_at         timestamptz not null,
  pcp_first_name     text,
  pcp_last_name      text,
  pcp_npi            text check (pcp_npi is null or pcp_npi ~ '^\d{10}$'),
  clinic_name        text,
  clinic_address     text,
  clinic_phone       text,
  insurance_carrier  text not null,
  plan_type          text not null,
  plan_id            text,            -- may be a member ID: never exported
  hospital_name      text,
  discharge_date     date not null,
  target_date        date not null generated always as (discharge_date + 7) stored,
  reasons            text[] not null default '{}' check (reasons <@ array['past_7_days','no_np_pa_telehealth','sent_to_uc_er','plan_or_scheduling','records_first','no_answer','doctor_away','other']),   -- check all that apply
  manager_contact    text check (manager_contact in ('voicemail','said_no','not_reached')),
  note               text,            -- free text: never exported
  voice_clips        text[] not null default '{}',
  state              text,
  zip                text,
  shared_with_hj     boolean not null default false,   -- stays false until Danna decides how families give permission
  consent_version    text,
  check (not shared_with_hj or consent_version is not null)
);

-- "Stop sharing": a separate append-only record, so the report itself never changes.
create table if not exists public.pcp_access_share_stop (
  report_id   uuid primary key references public.pcp_access_audit (id),
  stopped_at  timestamptz not null default now(),
  stopped_by  uuid not null default auth.uid()
);

-- Log of notices sent to clinics and health plans (server only).
create table if not exists public.pcp_access_notices (
  id            uuid primary key default gen_random_uuid(),
  recipient     text not null,
  recipient_type text not null check (recipient_type in ('clinic','plan')),
  period_start  date not null,
  period_end    date not null,
  report_count  int not null check (report_count > 0),
  body          text not null,
  approved_by   uuid,
  sent_at       timestamptz,
  delivery      text check (delivery in ('email','fax','mail')),
  created_at    timestamptz not null default now(),
  unique (recipient_type, recipient, period_start, period_end)
);

create index if not exists pcp_access_audit_plan_idx   on public.pcp_access_audit (insurance_carrier, plan_type);
create index if not exists pcp_access_audit_clinic_idx on public.pcp_access_audit (clinic_name, pcp_npi);
create index if not exists pcp_access_audit_place_idx  on public.pcp_access_audit (state, zip);
create index if not exists pcp_access_audit_pilot_idx  on public.pcp_access_audit (is_pilot_member);

-- Nobody can edit, delete or backdate a record, not even the owner of the app.
create or replace function public.pcp_access_audit_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.created_by := auth.uid();
    return new;
  end if;
  raise exception 'pcp_access_audit is append-only';
end $$;

create trigger pcp_access_audit_row before insert or update or delete on public.pcp_access_audit
  for each row execute function public.pcp_access_audit_guard();
create trigger pcp_access_audit_truncate before truncate on public.pcp_access_audit
  for each statement execute function public.pcp_access_audit_guard();

alter table public.pcp_access_audit enable row level security;
revoke all on public.pcp_access_audit from anon, authenticated;
grant select, insert on public.pcp_access_audit to authenticated;
-- TODO when family accounts exist: also check that the person belongs to family_ref.
create policy "add own reports"  on public.pcp_access_audit for insert to authenticated with check (created_by = auth.uid());
create policy "read own reports" on public.pcp_access_audit for select to authenticated using (created_by = auth.uid());

alter table public.pcp_access_share_stop enable row level security;
revoke all on public.pcp_access_share_stop from anon, authenticated;
grant select, insert on public.pcp_access_share_stop to authenticated;
create policy "stop own sharing" on public.pcp_access_share_stop for insert to authenticated
  with check (stopped_by = auth.uid() and exists (select 1 from public.pcp_access_audit a where a.id = report_id and a.created_by = auth.uid()));
create policy "read own stops" on public.pcp_access_share_stop for select to authenticated using (stopped_by = auth.uid());

alter table public.pcp_access_notices enable row level security;   -- no policies: families can't read it
revoke all on public.pcp_access_notices from anon, authenticated;

-- ONLY reports the caregiver agreed to share, and hasn't stopped sharing.
-- Export view, grouped by plan then clinic. Leaves out family names, hospital, notes, recordings, member IDs, exact dates and ZIPs.
-- Server only (service_role, behind the Founder ops sign-in).
create or replace view public.pcp_access_report with (security_invoker = true) as
select insurance_carrier as insurance_plan, plan_type, clinic_name as clinic, clinic_address,
       pcp_first_name as doctor_first_name, pcp_last_name as doctor_last_name, pcp_npi as npi,
       state, to_char(refused_at, 'YYYY-MM') as month,
       (refused_at::date - discharge_date) as days_after_discharge, array_to_string(reasons, '; ') as reasons, is_pilot_member, event_type
from public.pcp_access_audit a
where shared_with_hj and not exists (select 1 from public.pcp_access_share_stop s where s.report_id = a.id)
order by insurance_carrier, plan_type, clinic_name, refused_at;
revoke all on public.pcp_access_report from anon, authenticated;
grant select on public.pcp_access_report to service_role;

-- care_transition_metrics gets a matching flag when that table is created:
-- alter table public.care_transition_metrics add column pcp_7day_access_failure boolean not null default false;

-- Forced to use urgent care after a clinic couldn't give a 7-day visit (append-only, private to the family).
create table if not exists public.urgent_care_after_refusal (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  created_by        uuid not null default auth.uid(),
  report_id         uuid references public.pcp_access_audit (id),
  visit_date        date not null,
  insurance_carrier text not null,
  plan_type         text not null
);
alter table public.urgent_care_after_refusal enable row level security;
revoke all on public.urgent_care_after_refusal from anon, authenticated;
grant select, insert on public.urgent_care_after_refusal to authenticated;
create policy "add own urgent care" on public.urgent_care_after_refusal for insert to authenticated with check (created_by = auth.uid());
create policy "read own urgent care" on public.urgent_care_after_refusal for select to authenticated using (created_by = auth.uid());
-- care_transition_metrics: alter table public.care_transition_metrics add column urgent_care_after_refusal boolean not null default false;

-- What happened after a refusal: did the office call back, and did the health plan's phone line help? (append-only, private to the family)
create table if not exists public.pcp_access_followup (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  created_by        uuid not null default auth.uid(),
  report_id         uuid references public.pcp_access_audit (id),
  event_type        text not null check (event_type in ('manager_contact','manager_callback','health_plan_help','hospital_help')),
  outcome           text not null check (outcome in ('voicemail','visit','no','nocall','callback','noreach')),
  insurance_carrier text,
  plan_type         text,
  reference         text              -- never exported
);
create index if not exists pcp_access_followup_plan_idx on public.pcp_access_followup (insurance_carrier, event_type, outcome);
alter table public.pcp_access_followup enable row level security;
revoke all on public.pcp_access_followup from anon, authenticated;
grant select, insert on public.pcp_access_followup to authenticated;
create policy "add own followup" on public.pcp_access_followup for insert to authenticated with check (created_by = auth.uid());
create policy "read own followup" on public.pcp_access_followup for select to authenticated using (created_by = auth.uid());
