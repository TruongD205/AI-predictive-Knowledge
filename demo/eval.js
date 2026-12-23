const fs = require('fs');
const path = require('path');
const { createRetriever, loadDefaultDataset } = require('./retrieval');

const { records } = loadDefaultDataset();
const localGoldPath = path.join(__dirname, '..', 'du_lieu', 'bo_cau_hoi_dap_an_chuan_100_cau.json');
const teamGoldPath = path.join(__dirname, '..', 'Truong_dulieu', 'danh-gia-gold-set', 'cau-hoi-dap-an-chuan-gop.json');
const goldPath = fs.existsSync(localGoldPath) ? localGoldPath : teamGoldPath;
const gold = JSON.parse(fs.readFileSync(goldPath, 'utf8'));

const gateMinScore = Number(process.env.GATE_SCORE || 15.0);
const gateMinCoverage = Number(process.env.GATE_COV || 0.45);

const retriever = createRetriever(records, { gateMinScore, gateMinCoverage });

let ansTotal = 0;
let ansTop1 = 0;
let ansTop3 = 0;
let ansPassedGateTop3 = 0;
let mrrSum = 0;

let oosTotal = 0;
let oosRejected = 0;
let oosFalseAccept = 0;

const rows = [];
const misses = [];
const falseAccepts = [];

for (const item of gold.cau_hoi) {
  const res = retriever.search(item.cau_hoi, 5);
  const topIds = res.ket_qua.map((x) => x.ma_loi);
  const expected = item.ma_ban_ghi_ky_vong || [];

  if (item.loai === 'khong_co_tra_loi') {
    oosTotal++;
    if (res.tu_choi) {
      oosRejected++;
    } else {
      oosFalseAccept++;
      falseAccepts.push({ id: item.id, q: item.cau_hoi, top1: topIds[0], score: res.top_score, cov: res.top_coverage });
    }
    rows.push([
      item.id, item.loai, item.cau_hoi, '', topIds.slice(0, 3).join(';'),
      res.top_score, res.top_coverage, res.tu_choi ? 'TU_CHOI_DUNG' : 'TRA_LOI_NHAM'
    ]);
  } else {
    ansTotal++;
    let rank = 0;
    for (let i = 0; i < topIds.length; i++) {
      if (expected.includes(topIds[i])) {
        rank = i + 1;
        break;
      }
    }
    if (rank === 1) ansTop1++;
    if (rank >= 1 && rank <= 3) ansTop3++;
    if (rank > 0) mrrSum += 1 / rank;

    const okFinal = !res.tu_choi && rank >= 1 && rank <= 3;
    if (okFinal) ansPassedGateTop3++;
    else {
      misses.push({
        id: item.id, q: item.cau_hoi, expected: expected.join(','),
        got: topIds.slice(0, 3).join(','), tu_choi: res.tu_choi,
        score: res.top_score, cov: res.top_coverage
      });
    }

    rows.push([
      item.id, item.loai, item.cau_hoi, expected.join(';'), topIds.slice(0, 3).join(';'),
      res.top_score, res.top_coverage, okFinal ? 'DAT' : (res.tu_choi ? 'BI_CHAN_NHAM' : 'SAI_HANG')
    ]);
  }
}

const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) + '%' : '0%');

console.log('===============================================================');
console.log(`KET QUA DANH GIA TREN KHO GOP (${records.length} ban ghi, ${gold.cau_hoi.length} cau hoi)`);
console.log(`Cau hinh cong tu choi: GATE_SCORE=${gateMinScore}, GATE_COV=${gateMinCoverage}`);
console.log('===============================================================');
console.log(`1. Cau hoi co dap an (${ansTotal} cau):`);
console.log(`   - Recall@1 (chua cong):          ${ansTop1}/${ansTotal} (${pct(ansTop1, ansTotal)})`);
console.log(`   - Recall@3 (chua cong):          ${ansTop3}/${ansTotal} (${pct(ansTop3, ansTotal)})`);
console.log(`   - MRR (Mean Reciprocal Rank):    ${(mrrSum / ansTotal).toFixed(3)}`);
console.log(`   - Tra loi dung Top-3 (qua cong): ${ansPassedGateTop3}/${ansTotal} (${pct(ansPassedGateTop3, ansTotal)})`);
console.log(`2. Cau hoi ngoai pham vi (${oosTotal} cau):`);
console.log(`   - Tu choi dung an toan:          ${oosRejected}/${oosTotal} (${pct(oosRejected, oosTotal)})`);
console.log(`   - Tra loi nham (mat an toan):    ${oosFalseAccept}/${oosTotal}`);
console.log('---------------------------------------------------------------');

if (falseAccepts.length) {
  console.log('Cac cau ngoai pham vi bi tra loi nham:');
  falseAccepts.forEach((f) => console.log(`  - [${f.id}] score=${f.score} cov=${f.cov} top1=${f.top1} | ${f.q}`));
}
if (misses.length) {
  console.log(`Cac cau co dap an chua dat (${misses.length} cau, in toi da 10):`);
  misses.slice(0, 10).forEach((m) =>
    console.log(`  - [${m.id}] exp=${m.expected} got=${m.got} tu_choi=${m.tu_choi} score=${m.score} cov=${m.cov} | ${m.q}`)
  );
}

// Xuat CSV
const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
const csvHead = ['id', 'loai', 'cau_hoi', 'ky_vong', 'top3_truy_xuat', 'top_score', 'top_coverage', 'ket_qua'];
const csvBody = rows.map((r) => r.map(q).join(',')).join('\r\n');
const outCsv = path.join(__dirname, 'ket-qua-danh-gia.csv');
fs.writeFileSync(outCsv, '\uFEFF' + csvHead.join(',') + '\r\n' + csvBody + '\r\n');
console.log('Da xuat bang diem chi tiet ra:', outCsv);
