import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, /api is forwarded to a running API (default: local uvicorn on :8000).
const API = process.env.API_DEV_URL ?? 'http://127.0.0.1:8000';

export default defineConfig({
  base: '/',
  plugins: [react()],
  server: { proxy: { '/api': { target: API, changeOrigin: true, rewrite: (p) => p.replace(/^\/api/, '') } } },
});
