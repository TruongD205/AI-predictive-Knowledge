const {execFileSync} = require('child_process');
const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const get = u => { try { return execFileSync('curl', ['-sS', '-m', '35', '-A', UA, '-L', u], {maxBuffer: 1 << 28}).toString(); } catch (e) { return ''; } };

const seen = new Set();
const articles = new Map();
const queue = ['https://support.densorobotics.com/en/support/solutions'];
let pages = 0;
while (queue.length && pages < 90) {
  const url = queue.shift();
  if (seen.has(url)) continue;
  seen.add(url);
  const html = get(url);
  pages++;
  if (!html) continue;
  for (const m of html.matchAll(/href="(\/en\/support\/solutions\/(?:articles|topics|search|home)[^"]*)"/g)) {
    const p = m[1];
    if (p.includes('/articles/')) {
      const id = p.split('/').pop();
      if (!articles.has(id)) articles.set(id, p);
    } else if (!queue.some(q => q.endsWith(p)) && !p.includes('/search') && !p.endsWith('/home')) {
      queue.push('https://support.densorobotics.com' + p);
    }
  }
  for (const m of html.matchAll(/href="(https:\/\/support\.densorobotics\.com\/en\/support\/solutions\/articles\/[^"]+)"/g)) {
    const id = m[1].split('/').pop(); if (!articles.has(id)) articles.set(id, m[1]);
  }
}
console.log('pages crawled:', pages, '| articles found:', articles.size);
fs.writeFileSync('kb_articles.json', JSON.stringify([...articles.values()], null, 1));
[...articles.keys()].slice(0, 200).forEach(k => console.log(k));
