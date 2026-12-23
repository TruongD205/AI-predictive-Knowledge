const fs = require('fs');
const path = require('path');

const RAW = __dirname + '/raw/dsup';
const OUT = __dirname + '/su_co_dang_chuyen';
const URLS = require(OUT + '/../url_map.json');
const HOST_KB = 'https://support.densorobotics.com';
const NGAY_TRUY_CAP = '2026-10-23';
const TAC_GIA_DICH = 'Qoder (AI) - chua co chuyen gia duyet';

function findFile(id) {
  const hit = fs.readdirSync(RAW).find(f => f.startsWith(id + '-') && f.endsWith('.txt'));
  const cln = fs.readdirSync(RAW + '/clean').find(f => f.startsWith(id + '-'));
  if (!hit || !cln) throw new Error('thiếu file cho ' + id);
  const title = fs.readFileSync(RAW + '/' + hit, 'utf8').split('\n')[0].replace(/\s*:\s*Knowledge Base\s*$/, '').trim();
  const mod = (fs.readFileSync(RAW + '/clean/' + cln, 'utf8').match(/Modified on [^\n]+/) || [''])[0].trim();
  return { title, mod, url: (URLS[id] || '').startsWith('http') ? URLS[id] : HOST_KB + URLS[id], sach: cln };
}

const R = require('./' + (process.env.RECDIR || 'records_data.json'));

const ban_ghi = R.map(r => {
  const s = findFile(r.bai);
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
      mo_ta: s.title + ' — DENSO Robotics Knowledge Base, ' + s.mod + ' (nội dung được paraphrase, không sao chép nguyên văn)',
      url: s.url,
      so_doc_gia: r.bai,
      ngay_truy_cap: NGAY_TRUY_CAP
    },
    nguoi_duyet: [{ ten: 'CHUA_DUYET' }],
    trang_thai_duyet: 'chua_duyet'
  };
  if (r.dich && r.dich.length) {
    o.nhat_ky_dich = r.dich.map(d => ({ vi: d[0], en: d[1], tac_gia: TAC_GIA_DICH, ngay: NGAY_TRUY_CAP }));
  }
  return o;
});

fs.writeFileSync(OUT + '/' + (process.env.OUTNAME || 'su-co-day-chuyen.json'), JSON.stringify({
  meta: {
    ten_de_tai: 'Xây dựng hệ thống truy xuất tri thức ứng dụng AI hỗ trợ xử lý sự cố trên dây chuyền sản xuất linh kiện ô tô',
    buoc: 1,
    muc_dich: 'Bộ bản ghi sự cố thiết bị TRÊN DÂY CHUYỀN (tay máy DENSO + bộ điều khiển trong cell lắp ráp linh kiện ô tô), trích từ Knowledge Base công khai của DENSO Robotics. Đây là dữ liệu đúng phạm vi đề tài, khác với kho bugi/máy nén (chỉ dùng làm test-bench cho pipeline).',
    pham_vi: 'Sự cố làm dừng/giảm năng suất cell robot: mất dữ liệu encoder, lỗi mức 5, cầu chì I/O, pin lưu trữ, hiệu chuẩn CALSET, an toàn chuyển động, fieldbus, tham số chương trình.',
    ngay_soan: NGAY_TRUY_CAP,
    nguon_soan: '26 bài viết công khai tại support.densorobotics.com/en/support/solutions/articles, tải và làm sạch ngày ' + NGAY_TRUY_CAP + '. Danh mục file gốc: raw/dsup/clean/.',
    quy_uoc_dich: 'Bản dịch tiếng Việt do Qoder (AI) thực hiện ngày ' + NGAY_TRUY_CAP + ', THUẬT NGỮ CHƯA ĐƯỢC CHUYÊN GIA DUYỆT. Toàn bộ bản ghi đặt trang_thai_duyet = chua_duyet nên theo schema KHÔNG được dùng làm đáp án trong demo cho tới khi người duyệt.',
    quy_uoc_thoi_gian: 'thoi_gian_phoi_bien_phut để null ở mọi bản ghi vì chưa đo bằng đồng hồ. thoi_gian_giay trong cac_buoc_xu_ly chỉ ghi khi tài liệu DENSO nêu con số chờ cụ thể.',
    ghi_chu_nhom: 'HUONG-DAN-DIEN.md (chứa danh sách nhom_thiet_bi cố định) không có trong file Mẫu bản ghi.rar, nên nhãn nhom_thiet_bi ở đây là đề xuất mới, cần nhóm chốt trước khi dùng để lọc.',
    so_luong: ban_ghi.length
  },
  ban_ghi
}, null, 2));

const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
const head = ['ma_loi', 'ten_loi', 'nhom_thiet_bi', 'dau_hieu', 'nguyen_nhan (do_phoi_bien)', 'cac_buoc_xu_ly (theo thu tu)', 'luu_y_tho', 'an_toan', 'thoi_gian_phoi_bien_phut', 'bien_the_khac', 'lien_quan', 'nguon_loai', 'nguon_mo_ta', 'nguon_url', 'nguoi_duyet', 'trang_thai_duyet'];
const lines = [head.join(',')];
for (const b of ban_ghi) {
  lines.push([
    b.ma_loi, b.ten_loi.vi, b.nhom_thiet_bi,
    b.dau_hieu.map(d => d.vi + (d.kieu ? ' [' + d.kieu + ']' : '')).join(' | '),
    b.nguyen_nhan.map(n => n.mo_ta_vi + ' (' + n.do_phoi_bien + ')').join(' | '),
    b.cac_buoc_xu_ly.map(x => x.thu_tu + '. ' + x.hanh_dong_vi + (x.dung_cu ? ' {dụng cụ: ' + x.dung_cu + '}' : '') + (x.thoi_gian_giay ? ' [' + x.thoi_gian_giay + 's]' : '')).join(' | '),
    b.luu_y_tho.join(' | '), b.an_toan.join(' | '), '',
    b.bien_the_khac.join(' | '), b.lien_quan.join(' | '),
    b.nguon.loai, b.nguon.mo_ta, b.nguon.url,
    b.nguoi_duyet.map(n => n.ten).join(' | '), b.trang_thai_duyet
  ].map(esc).join(','));
}
fs.writeFileSync(OUT + '/' + (process.env.OUTNAME || 'su-co-day-chuyen.json').replace('.json','.csv'), '\ufeff' + lines.join('\r\n'));
console.log('records:', ban_ghi.length);
for (const b of ban_ghi) if (!b.nguon.url) console.log('KHÔNG CÓ URL:', b.ma_loi);
