// Serves the web export (dist/) locally. Unknown paths fall back to index.html so deep links work.
// Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.argv[2] || 5193);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
};

async function file(p) {
  const f = normalize(join(ROOT, p));
  if (!f.startsWith(ROOT)) return null;
  try {
    return (await stat(f)).isFile() ? f : null;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = await file(p);
  if (!f && !extname(p)) f = await file('/index.html');
  if (!f) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(await readFile(f));
}).listen(PORT, () => console.log(`Pintail on http://localhost:${PORT}`));
