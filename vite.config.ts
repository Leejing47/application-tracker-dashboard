import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves this repository under /application-tracker-dashboard/.
  // Keep local development and other hosts at the domain root.
  base: process.env.GITHUB_PAGES === 'true' ? '/application-tracker-dashboard/' : '/',
});
