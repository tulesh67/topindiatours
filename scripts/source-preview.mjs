import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderDestination, renderPackage, renderReferencePackage, renderArticle, routes } from '../src/site.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentType = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const css = Promise.all(['site.css', 'additions.css', 'design-reference.css'].map(name => readFile(path.join(root, 'assets', name), 'utf8'))).then(parts => parts.join('\n'));
const settings = readFile(path.join(root, 'config', 'site-settings.json'), 'utf8').then(JSON.parse);
const locals = ['ja', 'en'];

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'POST' && url.pathname === '/api/inquiries') {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ ok: false, error: 'not_configured' }));
    }
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
    if (url.pathname === '/') { res.writeHead(302, { Location: '/ja/' }); return res.end(); }
    if (url.pathname === '/packages' || url.pathname === '/packages/') { res.writeHead(302, { Location: '/ja/packages/' }); return res.end(); }
    let data, type = 'text/html; charset=utf-8';
    if (url.pathname === '/assets/site.css') data = await css;
    else if (url.pathname === '/assets/site.js') data = await readFile(path.join(root, 'src', 'site-client.js'));
    else {
      const parts = url.pathname.split('/').filter(Boolean);
      const locale = parts[0];
      if (!locals.includes(locale)) { res.writeHead(404); return res.end('Not found'); }
      if (parts[1] === 'destinations' && parts[2]) data = renderDestination(locale, parts[2]);
      else if (parts[1] === routes.tours && parts[2]) data = renderPackage(locale, parts[2]);
      else if (parts[1] === routes.packages && parts[2]) data = renderReferencePackage(locale, parts[2]);
      else if (parts[1] === routes.guide && parts[2]) data = renderArticle(locale, parts[2]);
      else {
        const route = parts[1] || '';
        const page = Object.keys(routes).find(key => routes[key] === route);
        if (!page) { res.writeHead(404); return res.end('Not found'); }
        data = renderPage(locale, page).replace('<!--CURRENCY_CONFIG-->', `<script>window.TOPINDIA_CURRENCY=${JSON.stringify(await settings)};</script>`);
      }
      if (!data) { res.writeHead(404); return res.end('Not found'); }
    }
    type = contentType[path.extname(url.pathname)] || type;
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Local source preview error');
  }
}).listen(Number(process.env.PORT) || 4174, () => console.log(`Source preview at http://localhost:${Number(process.env.PORT) || 4174}`));
