const fs = require('fs');
const path = require('path');

const STOPWORDS = new Set([
  'la', 'cua', 'va', 'thi', 'ma', 'co', 'duoc', 'khong', 'bi', 'o', 'tai', 'khi',
  'cho', 'voi', 'lam', 'sao', 'gi', 'nao', 'nhu', 'the', 'nhung', 'phai', 'can',
  'nen', 'mot', 'cac', 'nhung', 'nay', 'do', 'day', 'vao', 'ra', 'len', 'xuong',
  'hoi', 'xem', 'em', 'anh', 'toi', 'minh', 'nhe', 'a', 'da', 'dang', 'se', 'bi',
  'hay', 'hoac', 'neu', 'vi', 'de', 'tu', 'den', 've', 'trong', 'ngoai', 'tren',
  'duoi', 'sau', 'truoc', 'moi', 'con', 'het', 'rat', 'qua', 'hon', 'nhat', 'chi',
  'lai', 'di', 'cung', 'van', 'chua', 'roi', 'khac', 'bao', 'nhieu', 'cach', 'xu',
  'ly', 'loi', 'may', 'thiet', 'bi', 'kiem', 'tra', 'dau', 'tien', 'biet', 'hien'
]);

// Đồng nghĩa / ánh xạ thuật ngữ thực tế trên dây chuyền
const SYNONYM_GROUPS = [
  ['piston', 'xi lanh', 'xilanh', 'cylinder', 'ty day'],
  ['cong tac tu', 'auto switch', 'cam bien tu', 'cam bien vi tri'],
  ['pendant', 'tay cam', 'teach pendant', 'man hinh cam tay'],
  ['pin', 'battery', 'ac quy', 'nguon du phong'],
  ['qua dong', 'overcurrent', 'qua tai dong'],
  ['hieu chuan', 'cal', 'calibration', 've goc', 'origin', 'home'],
  ['va cham', 'collision', 'dam', 'va dap'],
  ['toc do', 'speed', 'cham', 'nhanh', 'giat'],
  ['khi nen', 'ap suat', 'hoi', 'khi'],
  ['cau chi', 'fuse', 'mat nguon io'],
  ['khoi dong lai', 'reset', 'tat mo lai', 'reboot'],
  ['an toan', 'safety', 'safety motion', 'khoa an toan'],
  ['mang', 'network', 'fieldbus', 'ethernet', 'giao tiep', 'mat ket noi'],
  ['dong co', 'motor', 'servo', 'truc'],
  ['bo dieu khien', 'controller', 'tu dieu khien']
];

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function normalizeText(str) {
  return stripAccents(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str, keepStopwords = false) {
  const norm = normalizeText(str).replace(/-/g, ' ');
  if (!norm) return [];
  return norm.split(' ').filter((t) => t.length >= 2 && (keepStopwords || !STOPWORDS.has(t)));
}

function extractCodes(str) {
  const norm = normalizeText(str);
  const codes = new Set();
  // Mã lỗi hex/số 4-8 ký tự (vd 6413, 27a6, 85404672, 8150202c, 2af1, 21bf)
  const hexMatches = norm.match(/\b(?:[0-9]{4,8}|[0-9a-f]{4,8})\b/g) || [];
  for (const m of hexMatches) {
    if (/[0-9]/.test(m)) codes.add(m);
  }
  // Mã lỗi chuẩn trong kho (vd enc-01, kn-01, drv-02, saf-01)
  const idMatches = norm.match(/\b[a-z]{2,4}-[0-9]{2,3}\b/g) || [];
  for (const m of idMatches) codes.add(m);
  // Tên dòng controller / thiết bị đặc trưng
  const modelMatches = norm.match(/\b(?:rc7m?|rc8a?|rc5|vs-?6556|vs-?6577|hs|hm|vp|xr|mwp|smc|ipm|wincaps|pacscript)\b/g) || [];
  for (const m of modelMatches) codes.add(m.replace(/-/g, ''));
  return codes;
}

function expandSynonyms(normText) {
  const extra = [];
  for (const group of SYNONYM_GROUPS) {
    if (group.some((term) => normText.includes(term))) {
      for (const term of group) {
        extra.push(...tokenize(term));
      }
    }
  }
  return extra;
}

function getBigrams(tokens) {
  const bg = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bg.push(tokens[i] + '_' + tokens[i + 1]);
  }
  return bg;
}

function createRetriever(records, options = {}) {
  const gateMinScore = options.gateMinScore ?? 15.0;
  const gateMinCoverage = options.gateMinCoverage ?? 0.45;

  // Chuẩn bị tài liệu theo từng trường
  const docs = records.map((rec) => {
    const fIdTitle = [rec.ma_loi, rec.ten_loi?.vi, rec.ten_loi?.en].filter(Boolean).join(' ');
    const fSymptoms = (rec.dau_hieu || []).map((d) => [d.vi, d.en].filter(Boolean).join(' ')).join(' ');
    const fGroup = rec.nhom_thiet_bi || '';
    const fBody = [
      ...(rec.nguyen_nhan || []).map((n) => [n.mo_ta_vi, n.en, n.can_cu].filter(Boolean).join(' ')),
      ...(rec.cac_buoc_xu_ly || []).map((b) => [b.hanh_dong_vi, b.en, b.dung_cu].filter(Boolean).join(' ')),
      ...(rec.luu_y_tho || []),
      ...(rec.an_toan || []),
      ...(rec.bien_the_khac || [])
    ].join(' ');

    const fullText = [fIdTitle, fSymptoms, fGroup, fBody].join(' ');
    const fullNorm = normalizeText(fullText);

    const tIdTitle = tokenize(fIdTitle);
    const tSymptoms = tokenize(fSymptoms);
    const tGroup = tokenize(fGroup);
    const tBody = tokenize(fBody);
    const allTokens = [...tIdTitle, ...tSymptoms, ...tGroup, ...tBody];
    const tokenSet = new Set(allTokens);
    const bigramSet = new Set([
      ...getBigrams(tokenize(fIdTitle, true)),
      ...getBigrams(tokenize(fSymptoms, true)),
      ...getBigrams(tokenize(fBody, true))
    ]);
    const codes = extractCodes(fullText);

    // Đếm tần suất theo trường (weighted TF)
    const weightedTf = new Map();
    const addTf = (arr, w) => {
      for (const tok of arr) {
        weightedTf.set(tok, (weightedTf.get(tok) || 0) + w);
      }
    };
    addTf(tIdTitle, 2.8);
    addTf(tSymptoms, 3.0);
    addTf(tGroup, 1.4);
    addTf(tBody, 1.0);

    return {
      rec,
      fullNorm,
      tokenSet,
      bigramSet,
      codes,
      weightedTf,
      docLen: allTokens.length || 1
    };
  });

  // Tính IDF cho toàn bộ kho
  const N = docs.length;
  const df = new Map();
  let totalLen = 0;
  for (const d of docs) {
    totalLen += d.docLen;
    for (const tok of d.tokenSet) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
  }
  const avgLen = totalLen / (N || 1);
  const idf = (tok) => {
    const freq = df.get(tok) || 0;
    return Math.log(1 + (N - freq + 0.5) / (freq + 0.5));
  };

  function search(query, topK = 3) {
    const qNorm = normalizeText(query);
    const qTokensRaw = tokenize(query);
    const qTokensExpanded = [...new Set([...qTokensRaw, ...expandSynonyms(qNorm)])];
    const qBigrams = getBigrams(tokenize(query, true));
    const qCodes = extractCodes(query);

    const k1 = 1.5;
    const b = 0.65;

    const scored = docs.map((d) => {
      let bm25 = 0;
      let matchedRawCount = 0;
      let matchedIdfSum = 0;
      let totalRawIdfSum = 0;

      for (const tok of qTokensRaw) {
        const wIdf = idf(tok);
        totalRawIdfSum += wIdf;
        if (d.tokenSet.has(tok)) {
          matchedRawCount++;
          matchedIdfSum += wIdf;
        }
      }

      for (const tok of qTokensExpanded) {
        const tf = d.weightedTf.get(tok) || 0;
        if (tf > 0) {
          const isOrig = qTokensRaw.includes(tok);
          const mult = isOrig ? 1.0 : 0.45;
          const denom = tf + k1 * (1 - b + b * (d.docLen / avgLen));
          bm25 += mult * idf(tok) * ((tf * (k1 + 1)) / denom);
        }
      }

      // Thưởng bigram khớp
      let bigramBonus = 0;
      for (const bg of qBigrams) {
        if (d.bigramSet.has(bg)) bigramBonus += 1.4;
      }

      // Thưởng khớp mã lỗi / mã bản ghi / dòng máy chính xác
      let codeBonus = 0;
      let exactErrorCodeHit = false;
      for (const c of qCodes) {
        if (c === d.rec.ma_loi.toLowerCase()) {
          codeBonus += 18;
          exactErrorCodeHit = true;
        } else if (d.codes.has(c) || d.fullNorm.includes(c)) {
          if (/^[0-9a-f]{4,8}$/.test(c) && /[0-9]/.test(c)) {
            codeBonus += 14;
            exactErrorCodeHit = true;
          } else {
            codeBonus += 3.5;
          }
        }
      }

      const coverage = totalRawIdfSum > 0 ? matchedIdfSum / totalRawIdfSum : 0;
      const totalScore = bm25 + bigramBonus + codeBonus;

      return {
        ma_loi: d.rec.ma_loi,
        record: d.rec,
        score: Number(totalScore.toFixed(3)),
        coverage: Number(coverage.toFixed(3)),
        matchedRawCount,
        exactErrorCodeHit
      };
    });

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, topK);
    const best = top[0];

    // Cổng từ chối an toàn (Safety Gate)
    let tu_choi = false;
    let ly_do_tu_choi = '';

    if (!best || best.score <= 0) {
      tu_choi = true;
      ly_do_tu_choi = 'Không tìm thấy bản ghi nào khớp với mô tả trong kho tri thức.';
    } else if (!best.exactErrorCodeHit && (best.score < gateMinScore || best.coverage < gateMinCoverage)) {
      tu_choi = true;
      ly_do_tu_choi = `Độ khớp thấp (score=${best.score}, coverage=${best.coverage}) — sự cố có thể nằm ngoài kho tri thức hiện có.`;
    }

    return {
      query,
      tu_choi,
      ly_do_tu_choi,
      top_score: best ? best.score : 0,
      top_coverage: best ? best.coverage : 0,
      ket_qua: top
    };
  }

  return { search };
}

function loadDefaultDataset() {
  const localPath = path.join(__dirname, '..', 'du_lieu', 'kho_tri_thuc_day_chuyen_denso.json');
  const teamPath = path.join(__dirname, '..', 'Truong_dulieu', 'du-lieu-chuan', 'kho-su-co-day-chuyen.json');
  const dataPath = fs.existsSync(localPath) ? localPath : teamPath;
  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  return {
    meta: raw.meta,
    records: Array.isArray(raw) ? raw : raw.ban_ghi
  };
}

module.exports = { createRetriever, loadDefaultDataset };
