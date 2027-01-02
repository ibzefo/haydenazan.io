import { readingStats } from './article.js';

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

export function mergeWriting(articles, existing) {
  const originals = articles.map(article => ({
    ...article,
    date: dateFormat.format(new Date(article.date)).toUpperCase(),
    readTime: readingStats(article.markdown).readTime,
  }));
  const others = existing.filter(post => {
    if (!post.url?.startsWith('https://haydenazan.substack.com/p/')) return true;
    const path = new URL(post.url).pathname.replace(/\/$/, '');
    const match = originals.find(article => article.substackUrl
      ? new URL(article.substackUrl).pathname.replace(/\/$/, '') === path
      : article.slug === post.slug || article.title.trim().toLowerCase() === post.title.trim().toLowerCase());
    if (!match) return true;
    match.substackUrl ||= post.url;
    match.substackSlug = post.slug;
    return false;
  });
  return [...originals, ...others].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}
