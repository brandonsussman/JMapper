import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vitePluginJMapper from './plugins/vite-plugin-jmapper';

export default defineConfig({
  plugins: [vitePluginJMapper(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
  },
});
