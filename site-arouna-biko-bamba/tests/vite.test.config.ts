import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [{ name: 'doublure', enforce: 'pre', resolveId(s) { if (/services\/base-(publique|admin)$/.test(s)) return new URL('./base-memoire.ts', import.meta.url).pathname; } }, react(), tailwindcss()],
  define: Object.fromEntries(['API_KEY', 'PROJECT_ID', 'APP_ID'].map((k) => [`import.meta.env.VITE_FIREBASE_${k}`, '"test"'])),
});
