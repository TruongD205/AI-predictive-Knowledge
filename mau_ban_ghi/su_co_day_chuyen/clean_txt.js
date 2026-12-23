const fs = require('fs');
const DIR = __dirname + '/raw/dsup/';
const OUT = DIR + 'clean/';
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

let n = 0;
for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.txt'))) {
  const raw = fs.readFileSync(DIR + f, 'utf8').split('\n');
  const s = raw.findIndex(l => /Modified on /.test(l));
  let body = raw.slice(s < 0 ? 1 : s);
  const stopAt = body.findIndex(l => /Was this article helpful\?|Articles in this folder/.test(l));
  if (stopAt > 0) body = body.slice(0, stopAt);
  const txt = body.join('\n').replace(/[ \t]+/g, ' ').replace(/\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
  fs.writeFileSync(OUT + f.replace('.txt', ''), txt + '\n');
  n++;
}
console.log('clean files:', n);

// Phân loại mức độ "có sự cố" để ưu tiên soạn bản ghi
const rows = [];
for (const f of fs.readdirSync(OUT)) {
  const t = fs.readFileSync(OUT + f, 'utf8');
  const codes = (t.match(/\b[0-9A-F]{4,9}\b/g) || []).filter(x => /[0-9]/.test(x) && (x.length === 4 || x.length === 8)).length;
  const score = (/\bStep \d/.test(t) ? 3 : 0) + (/\b(Problem|Troubleshooting|Possible Cause|Possible causes|Error Description|Remedy|Solution)\b/i.test(t) ? 3 : 0)
    + (/\bCAUTION\b|\bWARNING\b/.test(t) ? 1 : 0) + Math.min(3, codes) + (/\berror\b|\bfault\b|\balarm\b/i.test(t) ? 1 : 0)
    + (/CALSET|battery|fuse|encoder|semaphore|field ?bus|license|backup|calibrat/i.test(t) ? 1 : 0);
  const head = DIR + f + '.txt';
  const title = fs.existsSync(head) ? fs.readFileSync(head, 'utf8').split('\n')[0].replace(/\s*:\s*Knowledge Base\s*/, '').trim() : f;
  rows.push({ file: f, chars: t.length, score, title });
}
rows.sort((a, b) => b.score - a.score || b.chars - a.chars);
fs.writeFileSync(__dirname + '/xep_hang_bai.json', JSON.stringify(rows, null, 1));
console.log('score >= 5 (du dac tinh mot ban ghi):', rows.filter(r => r.score >= 5).length, '/', rows.length);
for (const r of rows.slice(0, 45)) console.log(String(r.score).padStart(2), String(r.chars).padStart(6), r.file.replace(/^(\d+)-.*/, '$1'), r.title.slice(0, 74));
