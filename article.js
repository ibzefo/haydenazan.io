export function readingStats(markdown) {
  const text = markdown
    .replace(/!\[[^\]\n]*\]\([^\s]+\)/g, ' ')
    .replace(/\[([^\]\n]+)\]\([^\s]+\)/g, '$1');
  const words = text.split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token)).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return { words, minutes, readTime: minutes + ' MIN READ' };
}

export function slugify(title) {
  return title.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80).replace(/^-|-$/g, '');
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function safeUrl(value, image) {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (!image && url.protocol === 'http:');
  } catch {
    return false;
  }
}

// Tokenize the source once per level. Never parse already generated HTML.
const token = /`([^`]+)`|(!?)\[([^\[\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|\b_([^_]+)_\b/g;

function inline(source, inLink = false, depth = 0) {
  if (depth >= 4) return escapeHtml(source);
  let html = '';
  let cursor = 0;
  for (const match of source.matchAll(token)) {
    const [raw, code, image, label, url, bold, italic, emphasis] = match;
    html += escapeHtml(source.slice(cursor, match.index));
    cursor = match.index + raw.length;
    if (code) {
      html += `<code>${escapeHtml(code)}</code>`;
    } else if (url) {
      if (inLink || !safeUrl(url, image)) {
        html += escapeHtml(raw);
      } else if (image) {
        html += `<img src="${escapeHtml(url)}" alt="${escapeHtml(label)}">`;
      } else {
        html += `<a href="${escapeHtml(url)}">${inline(label, true, depth + 1)}</a>`;
      }
    } else {
      const tag = bold ? 'strong' : 'em';
      html += `<${tag}>${inline(bold || italic || emphasis, inLink, depth + 1)}</${tag}>`;
    }
  }
  return html + escapeHtml(source.slice(cursor));
}

const block = /^(?:```|(?<heading>#{1,3})\s+|(?<blockquote>>)\s?|(?<ul>[-*])\s+|(?<ol>\d+\.)\s+)/;

export function renderMarkdown(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i++].trim();
    if (!line) continue;
    const match = line.match(block);
    if (line.startsWith('```')) {
      const code = [];
      while (i < lines.length && lines[i].trim() !== '```') code.push(lines[i++]);
      i++;
      html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
    } else if (match?.groups.heading) {
      const tag = 'h' + (match.groups.heading.length + 1);
      html.push(`<${tag}>${inline(line.slice(match[0].length))}</${tag}>`);
    } else if (match) {
      const tag = match.groups.blockquote ? 'blockquote' : match.groups.ul ? 'ul' : 'ol';
      const items = [inline(line.slice(match[0].length))];
      while (i < lines.length && lines[i].trim().match(block)?.groups[tag]) {
        items.push(inline(lines[i++].trim().replace(block, '')));
      }
      const body = tag === 'blockquote' ? items.join('<br>') : `<li>${items.join('</li><li>')}</li>`;
      html.push(`<${tag}>${body}</${tag}>`);
    } else {
      const paragraph = [inline(line)];
      while (i < lines.length && lines[i].trim() && !block.test(lines[i].trim())) {
        paragraph.push(inline(lines[i++].trim()));
      }
      html.push(`<p>${paragraph.join('<br>')}</p>`);
    }
  }
  return html.join('\n');
}
