import test from 'node:test';
import assert from 'node:assert/strict';
import { readingStats, renderMarkdown, slugify } from '../article.js';

test('reading time rounds up every 220 words and excludes formatting and image URLs', () => {
  const text = '## Heading\n\n![A long caption](https://example.org/img.jpg)\n\n[Two words](https://example.org) ' + 'word '.repeat(217);
  assert.deepEqual(readingStats(text), { words: 220, minutes: 1, readTime: '1 MIN READ' });
  assert.equal(readingStats(text + 'more').readTime, '2 MIN READ');
});

test('article slugs are bounded and URL safe', () => {
  assert.equal(slugify('  What’s new at Café #2? '), 'whats-new-at-cafe-2');
  assert.equal(slugify('?!'), '');
  assert.equal(slugify('a'.repeat(79) + ' b'), 'a'.repeat(79));
});

test('headings, paragraphs and emphasis preserve line boundaries', () => {
  assert.equal(renderMarkdown('# Start\r\n**Bold** and *italic*\r\n_second_\r\n\r\n## More'), [
    '<h2>Start</h2>',
    '<p><strong>Bold</strong> and <em>italic</em><br><em>second</em></p>',
    '<h3>More</h3>',
  ].join('\n'));
});

test('adjacent lists and quotes stay separate', () => {
  assert.equal(renderMarkdown('- one\n* two\n1. first\n2. next\n> a\n> b\nend'), [
    '<ul><li>one</li><li>two</li></ul>',
    '<ol><li>first</li><li>next</li></ol>',
    '<blockquote>a<br>b</blockquote>',
    '<p>end</p>',
  ].join('\n'));
});

test('code stays literal even inside an unfinished fence', () => {
  assert.equal(renderMarkdown('`**hi**`\n```js\n  <script>\n\n- a'),
    '<p><code>**hi**</code></p>\n<pre><code>  &lt;script&gt;\n\n- a</code></pre>');
});

test('links and images escape attributes and preserve URL punctuation', () => {
  assert.equal(renderMarkdown('[**here**](https://example.org/(a)?x=1&y=2) !["hi"](https://example.org/image.jpg)'),
    '<p><a href="https://example.org/(a)?x=1&amp;y=2"><strong>here</strong></a> <img src="https://example.org/image.jpg" alt="&quot;hi&quot;"></p>');
});

test('raw HTML, unsafe schemes and non-HTTPS images remain inert', () => {
  for (const value of [
    '<img onerror="alert(1)">', '[go](javascript:alert(1))', '![x](data:image/svg+xml,foo)',
    '![x](http://example.org)', '[x](//example.org)', '[x](https://)', '[x](javascript&#58;alert)',
  ]) {
    assert.doesNotMatch(renderMarkdown(value), /<(?:a |img|script)/i);
  }
});
