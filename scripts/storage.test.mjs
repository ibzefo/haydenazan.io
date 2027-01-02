import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';

test('local article editor', { timeout: 15000 }, async t => {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-test-'));
  const file = join(dir, 'articles.json');
  await copyFile(new URL('../server.js', import.meta.url), join(dir, 'server.mjs'));
  await writeFile(file, '[]');
  const oldPort = process.env.PORT;
  process.env.PORT = '0';
  const { server } = await import(pathToFileURL(join(dir, 'server.mjs')));
  t.after(async () => {
    if (oldPort === undefined) delete process.env.PORT;
    else process.env.PORT = oldPort;
    await new Promise(resolve => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  });
  if (!server.listening) await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/api/articles';
  assert.equal(server.address().address, '127.0.0.1');
  assert.equal((await fetch(origin + '/write.html')).status, 404);
  await mkdir(join(dir, '.local-editor'));
  for (const name of ['write.html', 'write.css', 'write.js', 'substack.css', 'substack.js']) {
    await writeFile(join(dir, '.local-editor', name), name);
    const asset = await fetch(origin + '/' + name);
    assert.equal(await asset.text(), name);
    assert.equal(asset.headers.get('cache-control'), 'no-store');
    assert.equal((await fetch(origin + '/.local-editor/' + name)).status, 403);
  }
  const put = (article, previous = null, headers = {}) => fetch(url, {
    method: 'PUT', headers: { origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ article, previous })
  });
  const post = {
    slug: 'first-post', title: 'My first post', date: '2027-01-01',
    summary: '', markdown: 'Hello, **world** 🌍', substackUrl: ''
  };
  assert.deepEqual(await (await fetch(url)).json(), []);
  assert.equal((await put(post, null, { origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await put(post, null, { 'Content-Type': 'text/plain' })).status, 415);
  for (const invalid of [{ slug: '../bad' }, { title: '' }, { markdown: ' ' },
    { substackUrl: 'javascript:alert(1)' }, { date: '2027-02-29' }, { extra: 1 }]) {
    assert.equal((await put({ ...post, ...invalid })).status, 400);
  }
  assert.deepEqual(await (await put(post)).json(), post);
  assert.equal((await put(post)).status, 409);
  assert.equal((await put({ ...post, slug: 'new' }, post)).status, 400);
  const edited = { ...post, substackUrl: 'https://haydenazan.substack.com/p/my-post' };
  assert.deepEqual(await (await put(edited, post)).json(), edited);
  assert.equal((await put(post, post)).status, 409);
  assert.deepEqual(await (await fetch(url)).json(), [edited]);
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), [edited]);
  await writeFile(file, 'broken');
  assert.equal((await put(post)).status, 500);
  assert.equal(await readFile(file, 'utf8'), 'broken');
});
