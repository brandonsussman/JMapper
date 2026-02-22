import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vitePluginJMapper from './plugins/vite-plugin-jmapper';

export default defineConfig({
  plugins: [vitePluginJMapper(), react()],
});
