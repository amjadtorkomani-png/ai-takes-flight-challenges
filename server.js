// ============================================================
//  سيرفر بسيط يعرض نسخة البناء (dist) — يستخدمه Firebase App Hosting عبر `npm start`
//  بدون أي مكتبات خارجية. ما يحتاج أحد يعدّله.
//  للتجربة محلياً:  npm run build  ثم  npm start  ← http://localhost:8080
// ============================================================
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 8080;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

async function send(res, file, status = 200) {
  const body = await readFile(file);
  const isAsset = file.includes(`${sep}assets${sep}`); // ملفات Vite فيها hash بالاسم
  res.writeHead(status, {
    'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
    'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(ROOT, path));
    if (file !== ROOT && !file.startsWith(ROOT + sep)) return send(res, join(ROOT, 'index.html')); // منع الخروج من dist

    const info = await stat(file).catch(() => null);
    if (info?.isFile()) return send(res, file);
    return send(res, join(ROOT, 'index.html')); // أي مسار ثاني ← الصفحة الرئيسية
  } catch (err) {
    console.error(err);
    res.writeHead(500).end('Server error');
  }
}).listen(PORT, '0.0.0.0', () => console.log(`Serving dist on :${PORT}`));
