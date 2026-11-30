import http from 'node:http';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {read, update} from './server/store.mjs';
import {pages, metadata, exists, structuredData} from './src/seo.js';
import {photos} from './src/photos.js';
import {tours} from './src/catalog.js';
import {audit} from './server/audit.mjs';
import {buildHead, esc} from './src/head.js';

const isVercel = Boolean(process.env.VERCEL);
const prod = process.argv.includes('--production') || isVercel;
const port = Number(process.env.PORT || 5173);
const vite = prod ? null : await (await import('vite')).createServer({
  server: {middlewareMode: true},
  appType: 'custom',
});

if (!isVercel) {
  await fs.mkdir('data', {recursive: true});
}

const send = (res, status, body, type = 'text/html; charset=utf-8') => {
  res.writeHead(status, {'Content-Type': type, 'Cache-Control': 'no-store'});
  res.end(body);
};
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), 'application/json');

function localIds() {
  return Object.keys(photos).filter((id) =>
    existsSync(path.join(process.cwd(), 'public', 'photos', photos[id].file))
  );
}

function imageUrl(id, origin) {
  const photo = photos[id] || photos.river;
  const key = photos[id] ? id : 'river';
  return localIds().includes(key) ? `${origin}/photos/${photo.file}` : photo.url;
}

async function page(pathname, origin, state) {
  const prodTemplate = existsSync(path.join(process.cwd(), 'dist', 'server', 'index.html'))
    ? path.join(process.cwd(), 'dist', 'server', 'index.html')
    : path.join(process.cwd(), 'dist', 'client', 'index.html');
  let template = await fs.readFile(prod ? prodTemplate : path.join(process.cwd(), 'index.html'), 'utf8');
  if (vite) template = await vite.transformIndexHtml(pathname, template);
  const {render} = prod
    ? await import('./dist/server/entry-server.js')
    : await vite.ssrLoadModule('/src/entry-server.jsx');
  const props = {
    path: pathname,
    origin,
    state: pathname.startsWith('/admin') ? state : {seo: {}, reservas: [], audits: []},
    local: localIds(),
  };
  const meta = metadata(pathname, state);
  const head = buildHead({
    ...meta,
    canonical: exists(pathname) ? origin + pathname : origin + '/',
    image: imageUrl(meta.image, origin),
    jsonLd: structuredData(pathname, origin, meta),
  });
  const safeState = JSON.stringify(props).replace(/</g, '\\u003c');
  return template
    .replace('<!--head-->', () => head)
    .replace('<!--app-->', () => render(props))
    .replace('<!--state-->', () => `<script id="initial-state" type="application/json">${safeState}</script>`);
}

function readBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return Promise.resolve(req.body ? JSON.parse(req.body) : {});
      } catch {
        return Promise.reject(Object.assign(new Error('JSON inválido'), {status: 400}));
      }
    }
    return Promise.resolve(req.body && typeof req.body === 'object' ? req.body : {});
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    let settled = false;
    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };
    const ok = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 20000) {
        fail(Object.assign(new Error('Solicitud demasiado grande'), {status: 413}));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        ok(raw ? JSON.parse(raw) : {});
      } catch {
        fail(Object.assign(new Error('JSON inválido'), {status: 400}));
      }
    });
    req.on('error', fail);
  });
}

function resolveOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const proto = req.headers?.['x-forwarded-proto'] || 'http';
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host;
  if (isVercel && host) return `${proto}://${host}`;
  return `http://localhost:${port}`;
}

async function route(req, res) {
  const origin = resolveOrigin(req);
  const url = new URL(req.url, origin);
  const pathname = url.pathname.replace(/\/$/, '') || '/';
  const state = read();

  if (pathname === '/robots.txt') {
    return send(res, 200, `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, 'text/plain');
  }
  if (pathname === '/sitemap.xml') {
    const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
      pages.filter((item) => metadata(item, state).indexable).map((item) => `<url><loc>${esc(origin + item)}</loc></url>`).join('')
    }</urlset>`;
    return send(res, 200, body, 'application/xml');
  }

  if (pathname.startsWith('/api/')) {
    let data = {};
    if (req.method === 'POST') data = await readBody(req);
    const target = data.url || url.searchParams.get('url');

    if (pathname === '/api/seo' && pages.includes(target)) {
      if (req.method === 'GET') return json(res, 200, state.seo[target] || defaultsOf(target));
      if (req.method === 'POST') {
        await update((latest) => {
          latest.seo[target] = {
            title: String(data.title || '').slice(0, 255),
            description: String(data.description || '').slice(0, 1000),
            keyword: String(data.keyword || '').slice(0, 255),
            indexable: data.indexable === true,
          };
        });
        return json(res, 200, {ok: true});
      }
    }

    if (pathname === '/api/audit' && req.method === 'POST' && pages.includes(target)) {
      const result = audit(await page(target, origin, read()));
      const date = new Date().toISOString();
      await update((latest) => {
        latest.audits.push({url: target, score: result.score, date});
      });
      return json(res, 200, {...result, date});
    }

    if (pathname === '/api/book' && req.method === 'POST') {
      const people = Number(data.people);
      const valid = tours.some((tour) => tour.slug === data.slug)
        && String(data.name || '').trim()
        && /^\S+@\S+\.\S+$/.test(data.email)
        && /^\d{4}-\d{2}-\d{2}$/.test(data.date)
        && Number.isInteger(people)
        && people >= 1
        && people <= 20;
      if (!valid) return json(res, 400, {error: 'Revisa los campos'});
      await update((latest) => {
        latest.reservas.push({
          slug: data.slug,
          name: String(data.name).slice(0, 100),
          email: String(data.email).slice(0, 150),
          date: data.date,
          people,
        });
      });
      return json(res, 200, {ok: true});
    }

    return json(res, 400, {error: 'Ruta o datos inválidos'});
  }

  if (prod) {
    const root = path.resolve('dist/client');
    const file = path.resolve(root, '.' + pathname);
    if (file.startsWith(root + path.sep) && existsSync(file) && (await fs.stat(file)).isFile() && file !== path.join(root, 'index.html')) {
      const type = {
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.webp': 'image/webp',
      }[path.extname(file)] || 'application/octet-stream';
      return send(res, 200, await fs.readFile(file), type);
    }
  }

  return send(res, exists(pathname) ? 200 : 404, await page(pathname, origin, state));
}

function defaultsOf(target) {
  return metadata(target, {seo: {}});
}

export const handler = (req, res) => route(req, res).catch((error) => {
  vite?.ssrFixStacktrace(error);
  console.error(error);
  if (!res.headersSent) {
    if (error.status) json(res, error.status, {error: error.message});
    else send(res, 500, 'Error interno', 'text/plain');
  }
  else res.end();
});

export default handler;

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (!isVercel && isMain) {
  http.createServer((req, res) => {
    if (vite) vite.middlewares(req, res, () => handler(req, res));
    else handler(req, res);
  }).listen(port, '127.0.0.1', () => {
    console.log(`Amazonía Tours React: http://localhost:${port}`);
  });
}
