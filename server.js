import http from 'node:http';
import { readFile, rename, stat, writeFile, unlink } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { randomUUID } from 'node:crypto';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.pdf': 'application/pdf', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const articleFile = resolve(root, 'articles.json');
const editorFiles = new Set(['write.html', 'write.css', 'write.js', 'substack.css', 'substack.js']);

function localRequest(req) {
  const port = req.socket.localPort;
  return ['localhost', '127.0.0.1'].some(name =>
    req.headers.host === (port === 80 ? name : name + ':' + port));
}
const fields = ['slug', 'title', 'date', 'summary', 'markdown', 'substackUrl'];
let saving = false;

function validateArticle(article) {
  if (!article || Object.keys(article).length !== fields.length ||
      !fields.every(key => typeof article[key] === 'string')) return 'Invalid article fields.';
  if (!article.title.trim() || !article.markdown.trim()) return 'Add a title and body.';
  if (article.slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) {
    return 'Use a slug of up to 120 lowercase letters, numbers and single hyphens.';
  }
  const date = new Date(article.date);
  if (!/^\d{4}-\d\d-\d\d$/.test(article.date) || !Number.isFinite(+date) ||
      date.toISOString().slice(0, 10) !== article.date) return 'Use a valid publication date.';
  if (article.substackUrl && !/^https:\/\/haydenazan\.substack\.com\/p\/[a-z0-9_-]+\/?$/i.test(article.substackUrl)) {
    return 'Use the published haydenazan.substack.com post link without tracking parameters.';
  }
  if (Buffer.byteLength(JSON.stringify(article)) > 1_000_000) return 'Keep each article under 1 MB.';
}

async function articlesApi(req, res) {
  function send(status, value) {
    res.writeHead(status, { 'Content-Type': types['.json'], 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(value));
  }
  const host = req.headers.host;
  if ((req.method !== 'GET' || req.headers.origin) && req.headers.origin !== `http://${host}`) {
    return send(403, { error: 'Use the local preview server to edit articles.' });
  }
  if (req.method === 'GET') return send(200, JSON.parse(await readFile(articleFile, 'utf8')));
  if (req.method !== 'PUT') return send(405, { error: 'Expected GET or PUT.' });
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return send(415, { error: 'Expected application/json.' });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) return send(413, { error: 'Request too large.' });
    chunks.push(chunk);
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return send(400, { error: 'Invalid JSON.' });
  }
  const { article, previous } = payload ?? {};
  const error = validateArticle(article);
  if (error) return send(400, { error });
  if (previous !== null && previous?.slug !== article.slug) {
    return send(400, { error: 'An existing article must keep its slug.' });
  }

  // Serialize the read/check/replace sequence. Readers see only complete files.
  if (saving) return send(409, { error: 'Another save is in progress. Try again.' });
  saving = true;
  const temp = resolve(root, `.articles-${randomUUID()}.tmp`);
  try {
    const articles = JSON.parse(await readFile(articleFile, 'utf8'));
    const index = articles.findIndex(post => post.slug === article.slug);
    if (!isDeepStrictEqual(articles[index] ?? null, previous)) {
      return send(409, { error: previous === null ? 'That slug is already in use.' : 'Article changed on disk. Check the latest version before saving.' });
    }
    if (index === -1) articles.unshift(article);
    else articles[index] = article;
    await writeFile(temp, JSON.stringify(articles, null, 2) + '\n', { flag: 'wx' });
    await rename(temp, articleFile);
    send(200, article);
  } finally {
    saving = false;
    await unlink(temp).catch(() => {});
  }
}

export const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!localRequest(req)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    if (pathname === '/api/articles') {
      return articlesApi(req, res).catch(() => {
        res.writeHead(500, { 'Content-Type': types['.json'] });
        res.end(JSON.stringify({ error: 'Could not read or save articles.json. Check the file and its permissions.' }));
      });
    }
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const editor = editorFiles.has(relative);
    const file = editor ? resolve(root, '.local-editor', relative) : resolve(root, relative);
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || relative.split(/[\\/]/).some(part => part.startsWith('.'))) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    if (!(await stat(file)).isFile()) { res.writeHead(404); res.end('Not found'); return; }
    const content = await readFile(file);
    if (editor) {
      res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    }
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': editor ? 'no-store' : 'no-cache' });
    res.end(content);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Portfolio preview: http://localhost:${server.address().port}`));
