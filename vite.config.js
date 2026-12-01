import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // base نسبي عشان الـ build يشتغل تحت أي مسار في موقع الفعالية (مثلاً /challenges/)
  base: './',
  server: { port: 5173, host: true }, // host: true = تقدر تفتحه من الجوال على نفس الشبكة
  // es2022 عشان top-level await في src/lib/api/index.js (Firebase يتحمّل بس في وضع remote)
  // يدعمه Safari 15+ و Chrome 89+ — يعني كل الجوالات الحديثة
  build: { target: 'es2022' },
  optimizeDeps: { esbuildOptions: { target: 'es2022' } },
});
