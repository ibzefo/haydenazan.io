import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeWriting } from '../writing.js';

test('site originals take precedence over synced cross-posts', () => {
  const article = { title: 'New title', date: '2027-01-01', markdown: 'Essay', slug: 'essay' };
  const synced = { title: 'Old title', slug: 'old', date: 'DEC 31, 2026', url: 'https://haydenazan.substack.com/p/old' };
  const other = { title: 'Another', date: 'JAN 02, 2027', body: ['Text'] };
  for (const override of [{ title: 'Old title' }, { slug: 'old' }, { substackUrl: synced.url + '/' }]) {
    const posts = mergeWriting([{ ...article, ...override }], [synced, other]);
    assert.equal(posts.length, 2);
    assert.equal(posts[0], other);
    assert.equal(posts[1].markdown, 'Essay');
    assert.equal(posts[1].date, 'JAN 1, 2027');
    assert.equal(posts[1].substackSlug, synced.slug);
    assert.equal(posts[1].substackUrl, override.substackUrl || synced.url);
  }
  assert.equal(mergeWriting([article], [synced]).length, 2);
});
