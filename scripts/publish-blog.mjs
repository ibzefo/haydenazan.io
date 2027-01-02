import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

async function publish() {
  if (git('branch', '--show-current') !== 'main') throw new Error('Switch to main first.');
  if (!git('ls-files', '--', 'articles.json')) throw new Error('Deploy the writing desk and articles.json first.');
  const before = JSON.parse(git('show', 'HEAD:articles.json'));
  const after = JSON.parse(readFileSync('articles.json', 'utf8'));
  if (!Array.isArray(after) || before.some(a => !after.some(b => a.slug === b.slug))) {
    throw new Error('Check articles.json for missing posts before publishing.');
  }
  const changed = after.filter(post => !before.some(a => JSON.stringify(post) === JSON.stringify(a)));
  if (!changed.length) return console.log('No new or edited posts to publish.');
  const remote = 'origin';
  if (git('remote', 'get-url', '--push', '--all', remote) !== git('remote', 'get-url', remote)) {
    throw new Error('Check origin. Expected a single matching fetch and push destination.');
  }
  const head = git('rev-parse', 'HEAD');
  if (git('ls-remote', remote, 'refs/heads/main').split(/\s/)[0] !== head) {
    throw new Error('Local and remote commits differ. Review git status and sync main before publishing.');
  }
  for (const post of changed) console.log('•', post.title);
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  let answer;
  try {
    answer = await prompt.question('Publish these changes to ' + remote + ' on main? [y/N] ');
  } finally {
    prompt.close();
  }
  if (!/^y(es)?$/i.test(answer.trim())) return;
  if (git('rev-parse', 'HEAD') !== head || git('branch', '--show-current') !== 'main' ||
      JSON.stringify(JSON.parse(readFileSync('articles.json', 'utf8'))) !== JSON.stringify(after)) {
    throw new Error('Changes detected. Review and run again.');
  }
  git('commit', '--only', '-m', 'Update blog articles', '--', 'articles.json');
  git('push', remote, 'HEAD:refs/heads/main');
  console.log('Pushed to main. Allow time for GitHub Pages to update.');
}

publish().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
