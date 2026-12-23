const { execFileSync } = require('child_process');
const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const DIR = __dirname + '/raw/dsup/';
const BASE = 'https://support.densorobotics.com';

const urls = require('./' + (process.env.URLMAP || 'url_map.json'));
const have = new Set(fs.readdirSync(DIR).filter(f => f.endsWith('.html')).map(f => f.split('-')[0]));
const todo = Object.entries(urls).filter(([id]) => !have.has(id));
console.log('can tai:', todo.length);

const get = u => { try { return execFileSync('curl', ['-sS', '-m', '40', '-A', UA, '-L', u], { maxBuffer: 1 << 28 }).toString(); } catch (e) { return ''; } };

let ok = 0, fail = [];
for (const [id, path] of todo) {
  const url = BASE + path;
  const slug = path.split('/').pop();
  let html = get(url);
  for (let retry = 0; retry < 2 && (!html || html.length < 5000); retry++) {
    execFileSync('sleep', ['2']); html = get(url);
  }
  if (!html || html.length < 5000) { fail.push(id); continue; }
  fs.writeFileSync(DIR + slug + '.html', html);
  ok++;
  if (ok % 10 === 0) console.log('  da tai', ok, '/', todo.length);
}
console.log('OK =', ok, '| FAIL =', fail.join(' ') || 'khong');
fs.writeFileSync(__dirname + '/download_log.json', JSON.stringify({ ngay: new Date().toISOString(), da_tai: ok, that_bai: fail }, null, 1));
