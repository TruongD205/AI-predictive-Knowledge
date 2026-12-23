const fs = require('fs');
const path = require('path');

const BASE = 'https://support.densorobotics.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';

const ROOT = path.resolve(__dirname, '..');
const URL_MAP_ORIG = path.join(ROOT, 'url_map.json');
const URL_MAP_OUT = path.join(ROOT, 'url_map_mo_rong.json');
const RAW_DIR = path.join(ROOT, 'raw_mo_rong');
const CLEAN_DIR = path.join(RAW_DIR, 'clean');
const RANK_OUT = path.join(ROOT, 'xep_hang_bai_mo_rong.json');

fs.mkdirSync(CLEAN_DIR, { recursive: true });

async function fetchText(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml' },
        signal: AbortSignal.timeout(25000)
      });
      if (res.ok) return await res.text();
    } catch (e) {
      // retry
    }
    await new Promise(r => setTimeout(r, 800 * (attempt + 1)));
  }
  return '';
}

function extractArticleText(html, fallbackName) {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = (titleMatch ? titleMatch[1] : fallbackName)
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

  let m = html.match(/id="article-body"[^>]*>([\s\S]*?)<\/div>\s*<(?:footer|aside|div class="article-relevance|section)/i)
       || html.match(/itemprop="articleBody"[^>]*>([\s\S]*?)(?:<footer|<aside)/i)
       || html.match(/class="[^"]*article-body[^"]*"[^>]*>([\s\S]*?)(?:<footer|<aside)/i);
  let body = m ? m[1] : html;
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|li|h\d|tr|div|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, ' - ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n ?/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();

  const lines = body.split('\n');
  const modIdx = lines.findIndex(l => /Modified on /.test(l));
  let cleanLines = modIdx >= 0 ? lines.slice(modIdx) : lines;
  const stopIdx = cleanLines.findIndex(l => /Was this article helpful\?|Articles in this folder/.test(l));
  if (stopIdx > 0) cleanLines = cleanLines.slice(0, stopIdx);
  const cleanText = cleanLines.join('\n').replace(/\n{2,}/g, '\n').trim();
  return { title, rawText: title + '\n\n' + body, cleanText };
}

function scoreArticle(title, t) {
  const codes = (t.match(/\b[0-9A-F]{4,9}\b/g) || [])
    .filter(x => /[0-9]/.test(x) && (x.length === 4 || x.length === 8)).length;
  return (/\bStep \d/i.test(t) ? 3 : 0)
    + (/\b(Problem|Troubleshooting|Possible Cause|Possible causes|Error Description|Remedy|Solution|Symptom)\b/i.test(t) ? 3 : 0)
    + (/\bCAUTION\b|\bWARNING\b/i.test(t) ? 1 : 0)
    + Math.min(3, codes)
    + (/\berror\b|\bfault\b|\balarm\b|\btroubleshoot/i.test(title + ' ' + t) ? 1 : 0)
    + (/CALSET|battery|fuse|encoder|semaphore|field ?bus|license|backup|calibrat|overcurrent|bus-off|STO\b|E-?stop|I\/O/i.test(title + ' ' + t) ? 1 : 0);
}

async function main() {
  const skipCrawl = process.argv.includes('--download-only') && fs.existsSync(URL_MAP_OUT);
  const urlMap = JSON.parse(fs.readFileSync(skipCrawl ? URL_MAP_OUT : URL_MAP_ORIG, 'utf8'));
  const origCount = Object.keys(urlMap).length;

  // 1. Crawl KB directory pages (categories, folders, topics, pagination)
  const seenPages = new Set();
  const queue = skipCrawl ? [] : [BASE + '/en/support/solutions'];
  let crawledPages = 0;

  while (queue.length > 0 && crawledPages < 350) {
    const batch = [];
    while (queue.length > 0 && batch.length < 6 && crawledPages + batch.length < 350) {
      const u = queue.shift();
      if (!seenPages.has(u)) {
        seenPages.add(u);
        batch.push(u);
      }
    }
    if (batch.length === 0) break;

    const results = await Promise.all(batch.map(async u => ({ u, html: await fetchText(u) })));
    crawledPages += results.length;

    for (const { html } of results) {
      if (!html) continue;
      for (const m of html.matchAll(/href="((?:https:\/\/support\.densorobotics\.com)?\/en\/support\/solutions\/[^"#]+)"/gi)) {
        let p = m[1].replace(/^https:\/\/support\.densorobotics\.com/i, '');
        if (p.includes('/articles/')) {
          const cleanPath = p.split('?')[0];
          const slug = cleanPath.split('/').pop();
          const id = slug.split('-')[0];
          if (/^\d+$/.test(id) && !urlMap[id]) {
            urlMap[id] = cleanPath;
          }
        } else if (!p.includes('/search') && !p.endsWith('/home') && !p.endsWith('/solutions')) {
          const full = BASE + p;
          if (!seenPages.has(full) && !queue.includes(full)) {
            queue.push(full);
          }
        }
      }
    }
  }

  fs.writeFileSync(URL_MAP_OUT, JSON.stringify(urlMap, null, 1));
  console.log(`Crawled pages: ${crawledPages} | URLs: ${origCount} -> ${Object.keys(urlMap).length}`);

  // 2. Determine already-used 44 IDs
  const kho44 = JSON.parse(fs.readFileSync(path.resolve(ROOT, '..', '..', 'kho_tri_thuc_day_chuyen_denso_44_loi.json'), 'utf8'));
  const used44 = new Set(kho44.ban_ghi.map(b => b.nguon.so_doc_gia));

  // Download all entries from urlMap that aren't already in CLEAN_DIR
  const existingClean = new Set(fs.readdirSync(CLEAN_DIR).map(f => f.split('-')[0]));
  const entries = Object.entries(urlMap).filter(([id]) => !existingClean.has(id));
  console.log(`Total URLs: ${Object.keys(urlMap).length} | Need download: ${entries.length}`);

  let downloaded = 0, failed = 0;
  for (let i = 0; i < entries.length; i += 2) {
    const chunk = entries.slice(i, i + 2);
    await Promise.all(chunk.map(async ([id, relPath]) => {
      const url = relPath.startsWith('http') ? relPath : BASE + relPath;
      const slug = relPath.split('/').pop();
      const html = await fetchText(url);
      if (!html || html.length < 3000) {
        failed++;
        return;
      }
      // Also harvest any cross-linked articles inside article HTML
      for (const m of html.matchAll(/href="((?:https:\/\/support\.densorobotics\.com)?\/en\/support\/solutions\/articles\/[^"#?]+)"/gi)) {
        const p = m[1].replace(/^https:\/\/support\.densorobotics\.com/i, '');
        const aid = p.split('/').pop().split('-')[0];
        if (/^\d+$/.test(aid) && !urlMap[aid]) urlMap[aid] = p;
      }
      const { title, cleanText } = extractArticleText(html, slug);
      fs.writeFileSync(path.join(CLEAN_DIR, slug), title + '\n' + cleanText + '\n');
      downloaded++;
    }));
    await new Promise(r => setTimeout(r, 350));
    if ((i + 2) % 20 === 0 || i + 2 >= entries.length) {
      console.log(`Progress: ${Math.min(i + 2, entries.length)}/${entries.length} (ok=${downloaded}, fail=${failed})`);
    }
  }

  // Save updated urlMap if cross-links added any
  fs.writeFileSync(URL_MAP_OUT, JSON.stringify(urlMap, null, 1));

  // 3. Rank all clean articles in CLEAN_DIR
  const ranked = [];
  for (const f of fs.readdirSync(CLEAN_DIR)) {
    const id = f.split('-')[0];
    const full = fs.readFileSync(path.join(CLEAN_DIR, f), 'utf8');
    const nl = full.indexOf('\n');
    const title = nl >= 0 ? full.slice(0, nl).trim() : f;
    const body = nl >= 0 ? full.slice(nl + 1) : full;
    const score = scoreArticle(title, body);
    ranked.push({
      id,
      file: f,
      url: urlMap[id] ? BASE + urlMap[id] : '',
      used_in_44: used44.has(id),
      chars: body.length,
      score,
      title
    });
  }
  ranked.sort((a, b) => b.score - a.score || b.chars - a.chars);
  fs.writeFileSync(RANK_OUT, JSON.stringify(ranked, null, 1));
  const unusedGood = ranked.filter(r => !r.used_in_44 && r.score >= 4);
  console.log(`Done! Total ranked: ${ranked.length} | Unused with score >= 4: ${unusedGood.length}`);
}

main().catch(e => { console.error(e); process.exit(1); });
