const fs = require('fs');
const DIR = __dirname + '/su_co_dang_chuyen';
const base = JSON.parse(fs.readFileSync(DIR + '/cau-hoi-dap-an-chuan-su-co-day-chuyen.json', 'utf8'));

const them = [
  ['Q53', 'IO-02', 'RC8 báo 220F I/O device changed sau khi thay card I/O mới, robot không cho chạy', 'Tình huống đổi phần cứng I/O mà chưa cập nhật khai báo'],
  ['Q54', 'DRV-01', '84404423 là lỗi gì, J3 driver unit capacity abnormal xử lý thế nào', 'Hỏi theo đúng mã lỗi'],
  ['Q55', 'DRV-01', 'Lắp tay máy mới vào controller cũ, vào màn Driver Unit thấy chữ màu đỏ', 'Không nhắc mã lỗi, chỉ mô tả chữ đỏ'],
  ['Q56', 'NET-02', 'WinCAPS báo 8350200B field network communication has not been established', 'Hỏi theo mã'],
  ['Q57', 'NET-02', 'Cắm cáp Ethernet từ PLC vào robot mà không connect được, trong Project Property I/O mình để Device là EtherNet I/P Adapter', 'Không có mã, mô tả cấu hình'],
  ['Q58', 'BAT-06', 'Tay máy XR thay pin encoder ở vị trí nào và siết nắp bao nhiêu N.m', 'Hỏi mô-men + vị trí'],
  ['Q59', 'SW-01', 'Không mở được project WinCAPS III vì file tạo trên bản phần mềm mới hơn', 'Lỗi tương thích phiên bản'],
  ['Q60', 'SW-02', 'Comment trong chương trình PacScript không còn màu xanh, lệnh không tô màu tím nữa', 'Không nhắc PAC.ini'],
  ['Q61', 'ENC-04', 'Vừa bật nguồn RC7 lên đã báo 2AF1, hình như hôm qua mất điện có người đẩy tay máy', 'Kịch bản điển hình'],
  ['Q62', 'ENC-04 CAL-01', 'Báo 2AF1 sau khi thay motor trục 2, làm sao để robot chạy lại chương trình', 'Ràng buộc phải CALSET'],
  ['Q63', 'ENC-05', 'Cần reset encoder trên RC7M, đường menu trên pendant bấm thế nào', 'Hỏi thủ tục'],
  ['Q64', 'ENC-06 ENC-02', 'RC8A báo 85404672 sau khi thay pin encoder, có phải reset encoder rồi CALSET không', 'Mã cụ thể theo trục'],
  ['Q65', 'ENC-06', '85404690 xuất hiện sau khi ai đó quay mạnh trục lúc controller chưa cấp nguồn', 'Tràn bộ đếm encoder'],
  ['Q66', 'BAT-07', 'Controller hiện 2103 Time to change the controller backup battery có khẩn cấp không và xử lý sao', 'Nhắc cả mã lẫn thông điệp'],
  ['Q67', 'BAT-07', '6103 backup battery low voltage, mình thay pin rồi mà vẫn báo', 'Quên reset reminder'],
  ['Q68', 'BAT-08', 'Pin encoder trên tay máy in mã 2109SN thì còn hạn không', 'Đọc date code 6 ký tự'],
  ['Q69', 'BAT-08', 'Muốn biết pin Toshiba ER17500V sản xuất năm nào mà trên pin chỉ có 3 ký tự', 'Date code kiểu cũ'],
  ['Q70', 'BAT-08 BAT-01', 'Nhà máy cắt điện Tết 12 ngày thì pin encoder có bị hết theo không', '2 năm tích lũy lúc mất nguồn'],
  ['Q71', 'PGM-03', '21BF Not executable while robot is suspended, chương trình đang chạy thì đứng lại', 'Hỏi theo mã'],
  ['Q72', 'PGM-03', 'Robot dừng giữa chu kỳ, bấm ProgRst có bị mất chương trình không', 'Hỏi thao tác reset program'],
  ['Q73', 'DRV-02', '614A power module capacity failure ở J2 là do cái gì', 'Mã theo trục'],
  ['Q74', 'DRV-03', 'Fuse trên card IPM RC7M bị đứt, mình hàn lại fuse có được không', 'Bẫy an toàn: DENSO cấm'],
  ['Q75', 'DRV-03', 'Đổi card IPM sang khe khác mà lỗi nhảy sang khe đó, vậy kết luận gì', 'Phép hoán đổi khe'],
  ['Q76', 'SRV-01', 'RC7M báo 6123 J3 overcurrent mỗi khi jog trục 3, không thấy va chạm gì', 'Mã overcurrent RC7M'],
  ['Q77', 'SRV-01', 'Robot báo quá dòng từ khi gắp loại phôi nặng hơn trước, mình chưa sửa tham số payload', 'Không có mã'],
  ['Q78', 'SRV-02', '84404435 driver unit overcurrent U-phase J5 trên RC8A nghĩa là gì', 'Mã pha U của RC8'],
  ['Q79', 'SRV-02 DRV-01', 'RC8 báo 84404574 ngay khi vừa bật motor power, kiểm tra gì trước tiên', 'Thời điểm xuất hiện lỗi'],
  ['Q80', 'SAF-03', '83400042 robot không phản hồi, tụi mình đấu hai mạch E-stop đi qua chung một tiếp điểm', 'Nguyên nhân điển hình'],
  ['Q81', 'SAF-03', 'E-stop signal 1 và E-stop signal 2 tương ứng pin nào với pin nào trên controller RC8', 'Hỏi sơ đồ pin'],
  ['Q82', 'CTL-04', 'Error log của RC7 đầy lỗi, làm sao biết lỗi nào thuộc ca này', 'Kỹ năng đọc log'],
  ['Q83', 'CTL-04', '2C07 Interruption of Power Detected có phải lỗi cần sửa không', 'Mã mốc chu kỳ nguồn'],
  ['Q84', 'CTL-04', 'Lỗi mức 5 trên RC7 phải làm gì robot mới chạy lại được', 'Phân biệt mức 1-4 với mức 5'],
  ['R12', '', 'Băng tải con lăn bị kẹt, motor reducer kêu to, có phải thay dầu không', 'Ngoài phạm vi: thiết bị phụ trợ không thuộc corpus DENSO'],
  ['R13', '', 'Máy nén khí trục vít báo áp thấp nên loader không nạp liệu', 'Ngoài phạm vi'],
  ['R14', '', 'Súng siết Bulova không đạt torque, hiệu lực chuẩn thế nào', 'Ngoài phạm vi'],
  ['R15', '', 'Cảm biến quang mất tín hiệu do bụi bám gương, vệ sinh bao lâu một lần', 'Ngoài phạm vi: thiết bị cell khác hãng'],
  ['R16', '', 'Bugi đánh lửa mòn điện cực, chọn loại bugi nào cho phù hợp', 'Thuộc kho linh kiện aftermarket, không phải sự cố dây chuyền']
];

const mk = id => ({ id, loai: id[0] === 'Q' ? 'trac-nghiem' : 'khong_co_tra_loi', cau_hoi: '', ma_ban_ghi_ky_vong: [], ghi_chu: '' });
const dong = [];
const tu = base.cau_hoi[base.cau_hoi.length - 1].id;
for (const [id, ma, q, note] of them) {
  const o = mk(id);
  o.cau_hoi = q;
  o.ma_ban_ghi_ky_vong = ma ? ma.split(' ') : [];
  o.ghi_chu = note;
  dong.push(o);
}

const out = {
  meta: Object.assign({}, base.meta, {
    muc_dich: 'Đo khả năng truy xuất trên corpus sự cố thiết bị dây chuyền gộp 44 bản ghi (su-co-day-chuyen.json 26 + batch2 6 + batch3 12), trích từ Knowledge Base công khai DENSO Robotics.',
    so_cau: base.cau_hoi.length + dong.length,
    ngay_soan: '2026-10-23',
    ghi_chu_gold: 'Câu hỏi do Qoder (AI) soạn theo văn phong công nhân vận hành, CHƯA lấy từ phiếu hỏi thực tế của kỹ sư dây chuyền. Bản gốc 63 câu giữ nguyên trong cau-hoi-dap-an-chuan-su-co-day-chuyen.json.'
  }),
  cau_hoi: base.cau_hoi.concat(dong)
};
fs.writeFileSync(DIR + '/cau-hoi-dap-an-chuan-su-co-day-chuyen-v2.json', JSON.stringify(out, null, 2));
const d = out.cau_hoi.filter(x => x.loai === 'trac-nghiem').length;
console.log('tong cau:', out.cau_hoi.length, '| trac-nghiem:', d, '| khong_co_tra_loi:', out.cau_hoi.length - d, '| noi dung cuoi:', tu);
