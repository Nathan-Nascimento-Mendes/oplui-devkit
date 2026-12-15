import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' ensures assets resolve cleanly on GitHub Pages (any repo subpath)
export default defineConfig({
  base: './',
  plugins: [react()],
});
