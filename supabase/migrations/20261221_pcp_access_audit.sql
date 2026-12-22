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
  reason             text not null check (reason in ('past_7_days','no_np_pa_telehealth','sent_to_uc_er','plan_or_scheduling')),
  note               text,            -- free text: never exported
  voice_clips        text[] not null default '{}',
  state              text,
  zip                text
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

-- Export view, grouped by plan then clinic. Leaves out family names, notes, recordings, member IDs, exact dates and full ZIPs.
-- Server only (service_role, behind the Founder ops sign-in).
create or replace view public.pcp_access_report with (security_invoker = true) as
select insurance_carrier as insurance_plan, plan_type, clinic_name as clinic, clinic_address,
       pcp_first_name as doctor_first_name, pcp_last_name as doctor_last_name, pcp_npi as npi,
       state, left(zip, 3) as zip3, extract(year from refused_at)::int as year,
       (refused_at::date - discharge_date) as days_after_discharge, reason, is_pilot_member, event_type
from public.pcp_access_audit
order by insurance_carrier, plan_type, clinic_name, refused_at;
revoke all on public.pcp_access_report from anon, authenticated;
grant select on public.pcp_access_report to service_role;

-- care_transition_metrics gets a matching flag when that table is created:
-- alter table public.care_transition_metrics add column pcp_7day_access_failure boolean not null default false;
