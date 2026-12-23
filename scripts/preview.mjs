/**
 * Az elkészült oldal helyi kiszolgálása, az API-val együtt.
 * Azért kell, mert a @astrojs/netlify adapter nem támogatja az `astro preview` parancsot.
 */
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { Readable } from 'node:stream';

const DIST = 'dist';
const FUNCTION = new URL('../.netlify/v1/functions/ssr/ssr.mjs', import.meta.url);
const port = Number(process.env.PORT ?? 4321);

if (!existsSync(FUNCTION)) {
  console.error('Nincs elkészült oldal. Előbb futtasd: npm run build');
  process.exit(1);
}
if (existsSync('.env')) process.loadEnvFile('.env');
const { default: handler } = await import(FUNCTION.href);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
};

const staticFile = (pathname) => {
  const file = join(DIST, normalize(pathname), pathname.endsWith('/') ? 'index.html' : '');
  return existsSync(file) && statSync(file).isFile() ? file : undefined;
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const file = staticFile(decodeURIComponent(url.pathname));
    if (file) {
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
      res.end(await readFile(file));
      return;
    }
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }),
    });
    const response = await handler(request, { ip: req.socket.remoteAddress });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
}).listen(port, () => console.log(`Előnézet: http://localhost:${port}/`));
