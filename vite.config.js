import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Modern browser targets so CSS features the app uses (light-dark(), :has())
// are kept as written instead of being rewritten.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    chunkSizeWarningLimit: 2000,
  },
});
