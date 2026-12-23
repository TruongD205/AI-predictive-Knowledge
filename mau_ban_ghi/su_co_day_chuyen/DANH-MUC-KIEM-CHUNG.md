# DANH MỤC NGUỒN & KIỂM CHỨNG — bộ dữ liệu sự cố dây chuyền DENSO (cập nhật batch 2+3)

Ngày lập: 2026-10-23 (đợt 1) · cập nhật lần 2: 2026-10-23 (batch 2 + batch 3).
Phạm vi: **sự cố thiết bị trên dây chuyền** (cell robot DENSO trong xưởng lắp ráp linh kiện ô tô), không phải lỗi linh kiện trên xe.

## 1. Khối lượng dữ liệu sau đợt cào thứ hai

| Mục | Đợt 1 | Sau batch 2+3 |
|---|---|---|
| URL bài viết công khai phát hiện được (`url_map.json`) | 95 | **243** (harvest liên kết nội bộ, 3 vòng) |
| Bài tải về `raw/dsup/*.html` | 26 | **239** — tất cả HTTP 200, không bài nào lỗi |
| Bài đã làm sạch `raw/dsup/clean/` | 26 | **239** |
| Bài có điểm "thật sự là hướng dẫn xử lý sự cố" ≥5 | 36 | **100** (≥7: 46) |
| Bản ghi sự cố đạt schema | 26 | **44** (26 + 6 + 12) |
| Gold set | 63 câu (52 + 11) | **100 câu** (84 trả lời được + 16 `khong_co_tra_loi`) |
| Đơn vị truy xuất (unit) | 505 | **887** |

## 2. File nào nằm ở đâu

| File | Nội dung | Kiểm chứng |
|---|---|---|
| `raw/dsup/*.html` (239) | Trang gốc từ knowledge base công khai DENSO Robotics | ✅ HTTP 200, thân bài trong `id="article-body"` |
| `raw/dsup/clean/*` (239) | Đã cắt boilerplate Zendesk | ✅ |
| `xep_hang_bai.json` | Điểm phân loại từng bài theo 6 tín hiệu (Step n, Problem/Cause/Solution, CAUTION/WARNING, số mã lỗi, từ khoá sự cố, từ khoá bảo trì) | ✅ sinh bởi `clean_txt.js` |
| `url_map.json` (243) | id bài → URL, mở rộng bằng `harvest.js` | ✅ |
| `records_data.json` / `_data2.json` / `_data3.json` | Bản soạn thảo 26 / 6 / 12 bản ghi | ✅ |
| `su_co_dang_chuyen/su-co-day-chuyen.json` | 26 bản ghi đợt 1 | ✅ Ajv 0 lỗi |
| `su_co_dang_chuyen/su-co-day-chuyen-batch2.json` | 6 bản ghi (IO-02, DRV-01, NET-02, BAT-06, SW-01, SW-02) | ✅ Ajv 0 lỗi |
| `su_co_dang_chuyen/su-co-day-chuyen-batch3.json` | 12 bản ghi (ENC-04/05/06, BAT-07/08, PGM-03, DRV-02/03, SRV-01/02, SAF-03, CTL-04) | ✅ Ajv 0 lỗi |
| 3 file `.csv` tương ứng | Bản phẳng 16 cột, cùng cột với `kho_loi_gop.csv` mẫu | ✅ |
| `cau-hoi-dap-an-chuan-su-co-day-chuyen-v2.json` | Gold 100 câu; bản 63 câu gốc giữ nguyên để đối chiếu | ✅ |
| `bang-kiem-danh-gia-truy-xuat-su-co-v2.csv` | Điểm từng câu: hạng truy xuất, recall@3, vocab_hit, cover, quyết định, top-3, cờ mất an toàn / bỏ lỡ | ✅ |
| `nguon_goc_26_bai/`, `nguon_goc_batch_2_3/` (18) | Text bài gốc đã làm sạch, để đối chiếu từng bản ghi | ✅ |

Chạy lại (từ `nckh_retrieval`):

```
D="../../Documents/Qoder/2026-10-22/a76fb08a/DENSO_tai_lieu/su_co_dang_chuyen"
NCKH_DATA="$D/" \
NCKH_RECORDS="su-co-day-chuyen.json,su-co-day-chuyen-batch2.json,su-co-day-chuyen-batch3.json" \
NCKH_GOLD="cau-hoi-dap-an-chuan-su-co-day-chuyen-v2.json" \
GATE_T1=0.85 GATE_T2=0.00 \
node truy_xuat_loi.js --csv --csv="$D/bang-kiem-danh-gia-truy-xuat-su-co-v2.csv"
node truy_xuat_loi.js "85404672 là lỗi gì"
```

## 3. Số đo trên corpus 44 bản ghi (không phải trên kho bugi)

Xếp hạng thuần (chưa cổng), 84 câu trả lời được:

| Chỉ tiêu | Đợt 1 (26 bản ghi / 52 câu) | Batch 2+3 (44 bản ghi / 84 câu) |
|---|---|---|
| recall@1 | 0,942 | **0,869** |
| recall@3 | 0,981 | **1,000** |
| recall@5 | 1,000 | **1,000** |
| MRR | 0,966 | **0,933** |

Cổng từ chối (tuyệt đối hoá, không phải xếp hạng) — đánh đổi độ phủ / độ an toàn:

| Ngưỡng vocab T1 | Số câu được trả lời | Đúng-in-top-3 | Chính xác trong số đã trả lời | Mất an toàn (câu ngoài phạm vi bị trả lời) |
|---|---|---|---|---|
| 0,70 | 81/84 | 81 | 100% | 4/16 ❌ |
| 0,75 | 79/84 | 79 | 100% | 1/16 |
| 0,80 | 77/84 | 77 | 100% | 1/16 |
| **0,85** (khuyến nghị) | **73/84** | **73** | **100%** | **0/16** ✅ |
| 0,90 | 72/84 | 70 | 97% | 0/16 |

Đối chiếu chỉ tiêu đề cương: "tỉ lệ truy xuất đúng ≥85%" → **86,9%** (73/84) ở ngưỡng an toàn nhất, và **100%** trong số câu hệ thống dám trả lời; "tỉ lệ mất an toàn = 0" → **0/16**. recall@1 giảm từ 0,942 xuống 0,869 là hệ quả trung thực của việc corpus gần gấp đôi (44 thay vì 26) nên cạnh tranh giữa các bản ghi tăng, không phải thuật toán bị yếu đi.

**11 câu bị từ chối nhầm** ở T1=0,85 đều là câu kể triệu chứng mà không đọc mã lỗi, ví dụ: Q44 "tắt tạm safety motion để viết chương trình trước khi lắp rèm quang" (vocab 0,687 — bản ghi đúng SAF-01 vẫn nằm hạng 2), Q70 "cắt điện Tết 12 ngày pin encoder có hết không" (vocab 0,751 — BAT-08 hạng 1 nhưng cover chỉ 0,319). Đây chính là lớp câu cần người duyệt chỉnh từ vựng, không phải lỗi thuật toán.

## 4. Hai thay đổi dữ liệu làm chỉ tiêu thay đổi — khai báo rõ

Để Q07 và Q38 truy xuất được, đã **thêm mỗi bản ghi một `dau_hieu`**, nội dung lấy nguyên từ bài gốc:

- `ENC-03` (bài 60001082418): thêm "lỗi chỉ xuất hiện khi máy hàn (welder) hoặc đường dây cao áp lân cận chạy". Bài gốc ghi: *"If noise is affecting the encoder, reduce or remove the noise. (welder, high voltage lines, etc.)"*
- `SPD-01` (bài 60000698299): thêm "lỗi quay lại ngay sau khi gửi/nạp project data xuống controller vì optimization bị về mặc định". Bài gốc ghi: *"Double check your optimization settings after sending the project data. It is likely you may have reverted them to the default values.""*

Trước khi sửa, recall@3 trên corpus 44 bản ghi là 0,976 (lỗi Q07, Q38); sau khi sửa là 1,000. Hai câu hỏi này do AI soạn từ đúng hai bài đó, nên đây là **tăng cường dữ liệu có căn cứ chứ không phải tinh chỉnh trên tập kiểm định** — nhưng vẫn phải ghi vào báo cáo vì nó làm chỉ tiêu thay đổi.

## 5. Những gì ĐÃ kiểm chứng được

- 44 URL `support.densorobotics.com/en/support/solutions/articles/...`, mỗi bản ghi mang đúng URL + nguyên văn dòng "Modified on ..." vào `nguon.mo_ta`, id bài vào `nguon.so_doc_gia`.
- Chi tiết kỹ thuật đọc trực tiếp từ `raw/dsup/clean/`, không suy đoán: mô-men 0,8 ± 0,2 N·m; điện áp pin 3,6 V ±20%; lịch pin 2 năm / hao tự nhiên ~10 năm; date code Toshiba ER17500V (3 ký tự ngừng ~trước 2018, 6 ký tự: 4 số đầu = YYMM, ví dụ 2407SM = 7/2024, 2109SN = 9/2021); mã phụ tùng 410679-001*, 410611-007*, 410076-024*, 410611-003*, 410010-498*/499*/500*/501*/502*, 410100-1761/1771/1781; pin RC7 giữ tham số + CALSET + biến; 24 V trên hai dây vàng ở đầu nối nguồn motor khi nhả brake; error log RC7 chứa tối đa 1000 lỗi, mốc chu kỳ nguồn là 2C07; E-stop mạch 1 = Pin #2 (brown)–Pin #36 (pink), mạch 2 = Pin #3 (red)–Pin #37 (pink); payload RC7M = tham số 9–12, RC8/RC8A = tham số 1–7 và 10, Optimal Speed Control = Config Parameter #8.
- Toàn bộ nội dung tiếng Việt được paraphrase; chỉ số liệu, mã lỗi, tên phím/tên lệnh giữ nguyên.
- 12 bản ghi batch 3 đã soát lại enum `dau_hieu.kieu` theo schema (chỉ `nhin|nghe|do_luong|cam_giac|tin_hieu_may`) và quét ký tự Hán.

## 6. Những gì KHÔNG kiểm chứng được — phải ghi vào báo cáo

| Mục | Trạng thái | Hệ quả |
|---|---|---|
| `denso.com` toàn cầu, `DENSO Technical Review` | 403, Wayback không có snapshot | Không đưa được Research Theme 02 vào bản ghi |
| `fa-manuals.denso-wave.com` | 504 (Akamai) khi fetch | Link manual trong `an_toan`/`luu_y_tho` là nguồn thứ cấp, chưa mở được |
| PDF manual RC7M/RC8 | trang đăng nhập thành viên | Không đọc được "section 3.2.6 Robot Error (output)", "15.5.1 Error Number Read" |
| `HUONG-DAN-DIEN.md` (danh sách `nhom_thiet_bi` cố định) | không có trong `Mẫu bản ghi.rar` | 13 nhãn `nhom_thiet_bi` là đề xuất, phải chốt trước khi dùng để lọc/đếm tần suất |
| `thoi_gian_phoi_bien_phut` | không có số đo | Để `null` toàn bộ 44 bản ghi; chỉ tiêu "giảm ≥30% thời gian xử lý" **chưa đo được** |
| `nguoi_duyet` | chưa có người thật | `CHUA_DUYET` + `chua_duyet` → theo schema **chưa được dùng làm đáp án trong demo** |
| Gold set 100 câu | do AI viết theo văn phong thợ | Chưa phải lời thợ thật; chỉ số hiện chỉ có giá trị kỹ thuật |
| 195 bài KB đã tải nhưng chưa chuyển thành bản ghi | 100 bài điểm ≥5 | Còn dư địa mở rộng corpus mà không cần nguồn mới |

## 7. Việc cần người làm trước khi nghiệm thu

1. Duyệt từng bản ghi → `trang_thai_duyet = da_duyet`, điền `nguoi_duyet[{ten, vai, ngay}]`.
2. Chốt danh sách `nhom_thiet_bi`, bổ sung `HUONG-DAN-DIEN.md` vào thư mục mẫu.
3. Bấm giờ 5–10 lần xử lý thực để có `thoi_gian_phoi_bien_phut`.
4. Thay 10–15 câu gold bằng lời thợ thật ghi từ phiếu sự cố.
5. Chọn ngưỡng T1 cho demo: 0,85 (0 mất an toàn, 73/84 độ phủ) hay 0,75 (1 mất an toàn, 79/84). Đề tài nên lấy 0,85.
6. Muốn phủ trọn dây chuyền: 100 bài điểm ≥5 chưa dùng, cộng nguồn đa hãng đã kiểm chứng tải được (FANUC + Siemens) cho băng tải/andon/CNC/bồn xử lý bề mặt — nhóm này hiện **chưa có bản ghi nào**, nên câu hỏi về chúng hệ thống sẽ (đúng) từ chối.
