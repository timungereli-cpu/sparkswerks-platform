import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths, so the built app works from any folder it is hosted in.
  base: './',
  plugins: [react()],
});
