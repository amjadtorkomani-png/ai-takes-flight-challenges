import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // base نسبي عشان الـ build يشتغل تحت أي مسار في موقع الفعالية (مثلاً /challenges/)
  base: './',
  server: { port: 5173, host: true }, // host: true = تقدر تفتحه من الجوال على نفس الشبكة
});
