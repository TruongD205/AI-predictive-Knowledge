const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORKSPACE = path.resolve(ROOT, '..', '..');
const CLEAN_DIR = path.join(ROOT, 'raw_mo_rong', 'clean');
const NGUON_B4 = path.join(ROOT, 'nguon_goc_batch_4');
const URLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'url_map_mo_rong.json'), 'utf8'));
const R4 = JSON.parse(fs.readFileSync(path.join(ROOT, 'records_data4.json'), 'utf8'));
const KHO44 = JSON.parse(fs.readFileSync(path.join(WORKSPACE, 'kho_tri_thuc_day_chuyen_denso_44_loi.json'), 'utf8'));

const BASE_URL = 'https://support.densorobotics.com';
const NGAY_TRUY_CAP = '2026-12-23';
const TAC_GIA_DICH = 'AI Assistant - chua co chuyen gia duyet';

fs.mkdirSync(NGUON_B4, { recursive: true });

function findSource(id) {
  const files = fs.readdirSync(CLEAN_DIR);
  const cln = files.find(f => f.startsWith(id + '-'));
  if (!cln) throw new Error('Thieu file clean cho bai ' + id);
  const content = fs.readFileSync(path.join(CLEAN_DIR, cln), 'utf8');
  const lines = content.split('\n');
  const title = lines[0].replace(/\s*:\s*Knowledge Base\s*$/, '').trim();
  const modMatch = content.match(/Modified on [^\n]+/);
  const mod = modMatch ? modMatch[0].trim() : '';
  const relUrl = URLS[id];
  if (!relUrl) throw new Error('Thieu URL cho bai ' + id);
  // Copy source clean text into nguon_goc_batch_4
  fs.copyFileSync(path.join(CLEAN_DIR, cln), path.join(NGUON_B4, cln));
  return {
    title,
    mod,
    url: relUrl.startsWith('http') ? relUrl : BASE_URL + relUrl,
    sach: cln
  };
}

const ban_ghi_b4 = R4.map(r => {
  const s = findSource(r.bai);
  const o = {
    ma_loi: r.ma_loi,
    ten_loi: r.ten_loi,
    nhom_thiet_bi: r.nhom,
    dau_hieu: r.dau_hieu,
    nguyen_nhan: r.nguyen_nhan,
    cac_buoc_xu_ly: r.buoc,
    luu_y_tho: r.luu_y_tho || [],
    an_toan: r.an_toan || [],
    thoi_gian_phoi_bien_phut: null,
    bien_the_khac: r.bien_the_khac || [],
    lien_quan: r.lien_quan || [],
    nguon: {
      loai: 'tai_lieu_cong_khai',
      mo_ta: s.title + ' — DENSO Robotics Knowledge Base' + (s.mod ? ', ' + s.mod : '') + ' (nội dung được paraphrase, không sao chép nguyên văn)',
      url: s.url,
      so_doc_gia: r.bai,
      ngay_truy_cap: NGAY_TRUY_CAP
    },
    nguoi_duyet: [{ ten: 'CHUA_DUYET' }],
    trang_thai_duyet: 'chua_duyet'
  };
  if (r.dich && r.dich.length) {
    o.nhat_ky_dich = r.dich.map(d => ({
      vi: d[0],
      en: d[1],
      tac_gia: TAC_GIA_DICH,
      ngay: NGAY_TRUY_CAP
    }));
  }
  return o;
});

// Strict schema validator matching ban-ghi-loi.schema.json
function validateRecord(b) {
  const errs = [];
  const idRe = /^[A-Z0-9][A-Z0-9._-]{2,24}$/;
  if (!idRe.test(b.ma_loi || '')) errs.push('ma_loi sai pattern: ' + b.ma_loi);
  if (!b.ten_loi || typeof b.ten_loi.vi !== 'string' || b.ten_loi.vi.length < 5 || b.ten_loi.vi.length > 160) {
    errs.push('ten_loi.vi khong hop le (len=' + (b.ten_loi?.vi?.length) + ')');
  }
  if (!b.nhom_thiet_bi || b.nhom_thiet_bi.length < 3) errs.push('nhom_thiet_bi qua ngan');
  if (!Array.isArray(b.dau_hieu) || b.dau_hieu.length < 1) errs.push('thieu dau_hieu');
  else {
    for (const d of b.dau_hieu) {
      if (!d.vi || d.vi.length < 4) errs.push('dau_hieu.vi qua ngan');
      if (d.kieu && !['nhin', 'nghe', 'do_luong', 'cam_giac', 'tin_hieu_may'].includes(d.kieu)) {
        errs.push('dau_hieu.kieu sai enum: ' + d.kieu);
      }
    }
  }
  if (Array.isArray(b.nguyen_nhan)) {
    for (const n of b.nguyen_nhan) {
      if (!n.mo_ta_vi || n.mo_ta_vi.length < 4) errs.push('nguyen_nhan.mo_ta_vi qua ngan');
      if (!['cao', 'trung', 'thap'].includes(n.do_phoi_bien)) errs.push('do_phoi_bien sai enum');
    }
  }
  if (!Array.isArray(b.cac_buoc_xu_ly) || b.cac_buoc_xu_ly.length < 1) errs.push('thieu cac_buoc_xu_ly');
  else {
    for (const s of b.cac_buoc_xu_ly) {
      if (!Number.isInteger(s.thu_tu) || s.thu_tu < 1) errs.push('thu_tu sai');
      if (!s.hanh_dong_vi || s.hanh_dong_vi.length < 4) errs.push('hanh_dong_vi qua ngan');
    }
  }
  for (const lq of (b.lien_quan || [])) {
    if (!idRe.test(lq)) errs.push('lien_quan sai pattern: ' + lq);
  }
  if (!b.nguon || !['phong_van_tho', 'tu_do_o_xuong', 'tai_lieu_cong_khai', 'denso_duoc_cap', 'nhat_ky_theo_doi_loi'].includes(b.nguon.loai)) {
    errs.push('nguon.loai sai');
  }
  if (!b.nguon?.mo_ta || b.nguon.mo_ta.length < 8) errs.push('nguon.mo_ta qua ngan');
  if (!Array.isArray(b.nguoi_duyet) || b.nguoi_duyet.length < 1) errs.push('thieu nguoi_duyet');
  if (!['chua_duyet', 'da_duyet', 'co_bien_the', 'bi_bac'].includes(b.trang_thai_duyet)) errs.push('trang_thai_duyet sai');

  // Check unexpected CJK characters
  const str = JSON.stringify(b);
  if (/[\u4E00-\u9FFF]/.test(str)) errs.push('co ky tu Han trong ban ghi');
  return errs;
}

const all80 = [...KHO44.ban_ghi, ...ban_ghi_b4];
const seenIds = new Set();
let totalErrors = 0;

for (const b of all80) {
  if (seenIds.has(b.ma_loi)) {
    console.error('TRUNG MA LOI:', b.ma_loi);
    totalErrors++;
  }
  seenIds.add(b.ma_loi);
  const errs = validateRecord(b);
  if (errs.length > 0) {
    console.error('LOI SCHEMA tai', b.ma_loi, ':', errs);
    totalErrors += errs.length;
  }
}

if (totalErrors > 0) {
  throw new Error('Phat hien ' + totalErrors + ' loi schema!');
}

function writeCsv(filePath, records) {
  const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const head = [
    'ma_loi', 'ten_loi', 'nhom_thiet_bi', 'dau_hieu', 'nguyen_nhan (do_phoi_bien)',
    'cac_buoc_xu_ly (theo thu tu)', 'luu_y_tho', 'an_toan', 'thoi_gian_phoi_bien_phut',
    'bien_the_khac', 'lien_quan', 'nguon_loai', 'nguon_mo_ta', 'nguon_url',
    'nguoi_duyet', 'trang_thai_duyet'
  ];
  const lines = [head.join(',')];
  for (const b of records) {
    lines.push([
      b.ma_loi,
      b.ten_loi.vi,
      b.nhom_thiet_bi,
      (b.dau_hieu || []).map(d => d.vi + (d.kieu ? ' [' + d.kieu + ']' : '')).join(' | '),
      (b.nguyen_nhan || []).map(n => n.mo_ta_vi + ' (' + n.do_phoi_bien + ')').join(' | '),
      (b.cac_buoc_xu_ly || []).map(x => x.thu_tu + '. ' + x.hanh_dong_vi + (x.dung_cu ? ' {dụng cụ: ' + x.dung_cu + '}' : '') + (x.thoi_gian_giay ? ' [' + x.thoi_gian_giay + 's]' : '')).join(' | '),
      (b.luu_y_tho || []).join(' | '),
      (b.an_toan || []).join(' | '),
      b.thoi_gian_phoi_bien_phut === null || b.thoi_gian_phoi_bien_phut === undefined ? '' : b.thoi_gian_phoi_bien_phut,
      (b.bien_the_khac || []).join(' | '),
      (b.lien_quan || []).join(' | '),
      b.nguon.loai,
      b.nguon.mo_ta,
      b.nguon.url || '',
      (b.nguoi_duyet || []).map(n => n.ten).join(' | '),
      b.trang_thai_duyet
    ].map(esc).join(','));
  }
  fs.writeFileSync(filePath, '\ufeff' + lines.join('\r\n'));
}

// Write Batch 4 JSON & CSV
const b4JsonPath = path.join(ROOT, 'su-co-day-chuyen-batch4.json');
fs.writeFileSync(b4JsonPath, JSON.stringify({
  meta: {
    ten_de_tai: KHO44.meta.ten_de_tai,
    buoc: 1,
    dot: 'batch4',
    muc_dich: 'Đợt 4 mở rộng: 36 bản ghi sự cố, bảo trì phục hồi và cấu hình an toàn/I-O/CALSET trên dây chuyền robot DENSO, cào và trích xuất từ DENSO Robotics Knowledge Base.',
    ngay_soan: NGAY_TRUY_CAP,
    nguon_soan: 'Mở rộng crawl từ 243 lên 272 URL công khai tại support.densorobotics.com (271 bài tải về & làm sạch trong raw_mo_rong/clean/; 36 bài nguồn của Batch 4 lưu đối chiếu tại nguon_goc_batch_4/).',
    so_luong: ban_ghi_b4.length
  },
  ban_ghi: ban_ghi_b4
}, null, 2));
writeCsv(path.join(ROOT, 'su-co-day-chuyen-batch4.csv'), ban_ghi_b4);

// Write merged 80-record JSON & CSV
const master80JsonPath = path.join(WORKSPACE, 'kho_tri_thuc_day_chuyen_denso_80_loi.json');
fs.writeFileSync(master80JsonPath, JSON.stringify({
  meta: {
    ...KHO44.meta,
    tong_so_ban_ghi: all80.length,
    ngay_tong_hop: NGAY_TRUY_CAP,
    nguon_du_lieu: 'Hợp nhất Batch 1–3 (44 bản ghi) + Batch 4 cào mở rộng từ DENSO Robotics Knowledge Base (36 bản ghi mới)'
  },
  ban_ghi: all80
}, null, 2));
writeCsv(path.join(WORKSPACE, 'kho_tri_thuc_day_chuyen_denso_80_loi.csv'), all80);

// Group stats
const groupStats = {};
for (const b of all80) groupStats[b.nhom_thiet_bi] = (groupStats[b.nhom_thiet_bi] || 0) + 1;
console.log('THANH CONG! Batch 4:', ban_ghi_b4.length, '| Tong hop:', all80.length, '| Loi schema:', totalErrors);
console.log('Phan bo 80 ban ghi theo nhom thiet bi:', groupStats);
