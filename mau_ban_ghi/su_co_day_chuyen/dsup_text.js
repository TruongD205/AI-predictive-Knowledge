const fs = require('fs');
const dir = 'C:/Users/hoaha/Documents/Qoder/2026-10-22/a76fb08a/DENSO_tai_lieu/raw/dsup/';
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.html'))) {
  const t = fs.readFileSync(dir + f, 'utf8');
  const title = (t.match(/<title>([^<]+)</) || [])[1] || f;
  let m = t.match(/id="article-body"([\s\S]*?)<\/div>\s*<(footer|aside|div class="article-relevance)/i) || t.match(/itemprop="articleBody"([\s\S]*?)(<footer|<aside)/i);
  let body = m ? m[1] : t;
  body = body.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<\/(p|li|h\d|tr|div)>/gi, '\n').replace(/<li[^>]*>/gi, ' - ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n').trim();
  const out = dir + f.replace('.html', '.txt');
  fs.writeFileSync(out, title + '\n\n' + body);
  console.log(f.replace('.html', ''), '->', body.length, 'chars');
}
