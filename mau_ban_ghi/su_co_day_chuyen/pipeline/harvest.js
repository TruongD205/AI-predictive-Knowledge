const fs = require('fs');
const DIR = __dirname + '/raw/dsup/';
const cur = require('./url_map.json');
const before = Object.keys(cur).length;
for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.html')) || []) {
  const h = fs.readFileSync(DIR + f, 'utf8');
  for (const m of h.matchAll(/href="(\/en\/support\/solutions\/articles\/[^"]+)"/g)) {
    const p = m[1], id = p.split('/').pop().split('-')[0];
    if (!cur[id]) cur[id] = p;
  }
}
fs.writeFileSync(__dirname + '/url_map.json', JSON.stringify(cur, null, 1));
const have = new Set(fs.readdirSync(DIR).filter(x => x.endsWith('.html')).map(x => x.split('-')[0]));
const todo = Object.keys(cur).filter(id => !have.has(id));
console.log(`URL: ${before} -> ${Object.keys(cur).length} | da tai: ${have.size} | con lai: ${todo.length}`);
