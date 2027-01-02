import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRss } from './sync-substack.mjs';
import { renderMarkdown } from '../article.js';

function parse(content) {
  return parseRss(`<rss><item>
    <title>Example</title><description>A short preview of this essay.</description>
    <link>https://haydenazan.substack.com/p/example?source=rss</link>
    <content:encoded><![CDATA[${content}]]></content:encoded>
  </item></rss>`)[0];
}

test('RSS essays preserve text, images and links without embedding widgets', () => {
  const post = parse(`<p>One &amp; <strong>two</strong>.</p>
    <figure><img src="https://substackcdn.com/photo.jpg"><figcaption>My photo</figcaption></figure>
    <p class="cta-caption">Subscribe here</p><form>Subscribe</form>
    <script>bad()</script><p><a href="https://example.org">Next</a></p>`);
  assert.equal(post.url, 'https://haydenazan.substack.com/p/example');
  const html = renderMarkdown(post.markdown);
  assert.match(html, /One &amp; <strong>two<\/strong>/);
  assert.match(html, /<img src="https:\/\/substackcdn.com\/photo.jpg" alt="My photo">/);
  assert.match(html, /<a href="https:\/\/example.org">Next<\/a>/);
  assert.doesNotMatch(html, /Subscribe|bad\(\)|<script|<form/);
});

test('RSS entries with only a preview retain their external destination', () => {
  for (const content of ['', '<p>A short preview of this essay.</p>']) {
    assert.equal(parse(content).markdown, undefined);
  }
});
