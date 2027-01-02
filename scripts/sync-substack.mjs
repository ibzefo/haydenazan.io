import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readingStats } from '../article.js';

const FEED_URL = 'https://haydenazan.substack.com/feed';
const ALLOWED_PREFIX = 'https://haydenazan.substack.com/';
const OUTPUT_PATH = resolve(fileURLToPath(new URL('..', import.meta.url)), 'posts.js');
const MAX_SUMMARY_LENGTH = 180;
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const STRICT = process.argv.includes('--strict');

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  mdash: '—',
  ndash: '–',
  hellip: '…',
};

function decodeEntities(value) {
  return String(value ?? '').replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity) => {
    const lower = entity.toLowerCase();
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    if (lower.startsWith('#')) {
      const code = Number.parseInt(lower.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return Object.hasOwn(NAMED_ENTITIES, lower) ? NAMED_ENTITIES[lower] : match;
  });
}

function unwrapCdata(raw) {
  const trimmed = String(raw ?? '').trim();
  const cdata = trimmed.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return cdata ? cdata[1] : trimmed;
}

function extractTag(block, tagName) {
  const pattern = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(pattern);
  return match ? unwrapCdata(match[1]) : '';
}

function stripHtml(html) {
  const withoutBlocks = String(html ?? '')
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/blockquote)\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(withoutBlocks).replace(/\s+/g, ' ').trim();
}

function truncateSummary(text, maxLength = MAX_SUMMARY_LENGTH) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const clipped = (lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice)
    .replace(/[,;:.\-–—\s]+$/, '');
  return `${clipped}…`;
}

function formatDate(dateString) {
  const timestamp = Date.parse(dateString);
  if (!Number.isFinite(timestamp)) return { label: '', timestamp: 0 };
  const date = new Date(timestamp);
  const month = MONTHS[date.getUTCMonth()];
  const day = String(date.getUTCDate()).padStart(2, '0');
  const year = date.getUTCFullYear();
  return { label: `${month} ${day}, ${year}`, timestamp };
}

function normalizeUrl(rawLink) {
  const cleaned = decodeEntities(String(rawLink ?? '').trim());
  if (!cleaned.startsWith(ALLOWED_PREFIX)) return null;
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.origin !== 'https://haydenazan.substack.com') {
    return null;
  }
  parsed.search = '';
  parsed.hash = '';
  const finalUrl = parsed.toString();
  if (!finalUrl.startsWith(ALLOWED_PREFIX)) return null;
  const slugMatch = parsed.pathname.match(/^\/p\/([^/]+)\/?$/i);
  if (!slugMatch) return null;
  const slug = slugMatch[1].toLowerCase();
  return { url: finalUrl, slug };
}

// Keep editorial content as Markdown. Never serve raw RSS markup or embedded forms.
function feedMarkdown(html) {
  const clean = html
    .replace(/<(script|style|form|button|iframe|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<p\b[^>]*class=["'][^"']*cta-caption[^"']*["'][^>]*>[\s\S]*?<\/p>/gi, '')
    .replace(/<figure\b[^>]*>([\s\S]*?)<\/figure>/gi, (_, figure) => {
      const image = figure.match(/<img\b[^>]*>/i)?.[0] || '';
      const src = image.match(/\ssrc=["'](https:\/\/substackcdn\.com\/[^"'\s]+)["']/i)?.[1];
      const caption = stripHtml(extractTag(figure, 'figcaption'));
      const alt = image.match(/\salt=["']([^"']*)["']/i)?.[1] || '';
      const label = (alt || caption).replace(/[\[\]]/g, '');
      return (src ? '\n\n![' + label + '](' + src + ')\n\n' : '') + (caption ? '*' + caption + '*\n\n' : '');
    })
    .replace(/<a\b[^>]*\shref=["'](https?:\/\/[^"'\s]+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<\/?(?:strong|b)\b[^>]*>/gi, '**')
    .replace(/<\/?(?:em|i|sub)\b[^>]*>/gi, '*')
    .replace(/<h[1-6]\b[^>]*>/gi, '\n\n## ')
    .replace(/<blockquote\b[^>]*>/gi, '\n\n> ')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|blockquote|ul|ol)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(clean).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

export function parseRss(xml) {
  const items = [];
  const seenSlugs = new Set();
  const itemMatches = xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi);

  for (const match of itemMatches) {
    const block = match[1];
    const linkInfo = normalizeUrl(extractTag(block, 'link'));
    if (!linkInfo || seenSlugs.has(linkInfo.slug)) continue;

    const title = decodeEntities(stripHtml(extractTag(block, 'title')));
    if (!title) continue;

    const { label: date, timestamp } = formatDate(extractTag(block, 'pubDate'));
    const descriptionText = stripHtml(extractTag(block, 'description'));
    const content = extractTag(block, 'content:encoded');
    const contentText = stripHtml(content);
    const markdown = feedMarkdown(content);
    const summarySource = descriptionText.length >= 20 ? descriptionText : stripHtml(extractTag(content, 'p')) || descriptionText || contentText;

    seenSlugs.add(linkInfo.slug);
    items.push({
      timestamp,
      post: {
        slug: linkInfo.slug,
        title,
        date,
        readTime: readingStats(markdown || descriptionText).readTime,
        summary: truncateSummary(summarySource),
        url: linkInfo.url,
        ...(markdown && markdown !== descriptionText ? { markdown } : {}),
      },
    });
  }

  return items
    .sort((a, b) => b.timestamp - a.timestamp)
    .map(entry => entry.post);
}

function jsString(value) {
  return `'${String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\r', ' ')
    .replaceAll('\n', ' ')}'`;
}

function formatPostsModule(posts) {
  const entries = posts.map(post => [
    '  {',
    `    slug: ${jsString(post.slug)},`,
    `    title: ${jsString(post.title)},`,
    `    date: ${jsString(post.date)},`,
    `    readTime: ${jsString(post.readTime)},`,
    `    summary: ${jsString(post.summary)},`,
    `    url: ${jsString(post.url)},`,
    ...(post.markdown ? [`    markdown: ${JSON.stringify(post.markdown)},`] : []),
    '  },',
  ].join('\n'));

  return `// Auto-synced from ${FEED_URL} via \`npm run sync:blog\`.\nexport const substackPosts = [\n${entries.join('\n')}\n];\n`;
}

function failSoft(message) {
  console.warn(`[sync-substack] ${message} Keeping existing posts.js unchanged.`);
  process.exitCode = STRICT ? 1 : 0;
}

async function main() {
  let response;
  try {
    response = await fetch(FEED_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ibzefo-github-io-sync/1.0; +https://ibzefo.github.io)',
        Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8',
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    failSoft(`Failed to fetch feed (${error?.message || error}).`);
    return;
  }

  if (!response.ok) {
    failSoft(`Feed returned HTTP ${response.status} ${response.statusText}.`);
    return;
  }

  const xml = await response.text();
  if (!/<rss[\s>]/i.test(xml) || !/<item[\s>]/i.test(xml)) {
    failSoft('Response did not look like a valid RSS feed containing <item> entries.');
    return;
  }

  const posts = parseRss(xml);
  if (!posts.length) {
    failSoft('Parsed 0 valid Substack posts from feed.');
    return;
  }

  const nextContent = formatPostsModule(posts);
  let prevContent = '';
  try {
    prevContent = await readFile(OUTPUT_PATH, 'utf8');
  } catch {
    // Missing posts.js — create it cleanly.
  }

  if (prevContent === nextContent) {
    console.log(`[sync-substack] posts.js is already up to date (${posts.length} posts).`);
    return;
  }

  await writeFile(OUTPUT_PATH, nextContent, 'utf8');
  console.log(`[sync-substack] Updated posts.js with ${posts.length} posts.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
