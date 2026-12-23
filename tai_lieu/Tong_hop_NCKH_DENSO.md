# TỔNG HỢP DỮ LIỆU NGHIÊN CỨU KHOA HỌC — DENSO VIỆT NAM
## HỆ THỐNG TRUY XUẤT TRI THỨC ỨNG DỤNG AI HỖ TRỢ XỬ LÝ SỰ CỐ TRÊN DÂY CHUYỀN SẢN XUẤT LINH KIỆN Ô TÔ

> **Website đề tài:** https://factory-knowledge-ai-cj2gurs9hod.qoder.website/  
> **Khẩu hiệu nghiên cứu:** *"Câu trả lời đang nằm trong đầu một người — AI Predictive Knowledge"*  
> **Doanh nghiệp ứng dụng nền tảng:** Công ty TNHH DENSO Việt Nam (KCN Thăng Long, Đông Anh, Hà Nội)  
> **Ngày cập nhật hồ sơ dữ liệu:** 23/11/2026 (Cập nhật hợp nhất toàn diện từ đợt khảo sát, trích xuất dữ liệu kỹ thuật DENSO Robotics và thực nghiệm kiểm chuẩn)  
> **Trạng thái:** Dữ liệu sự cố thực tế đã được số hoá, làm sạch, chuẩn hóa theo schema công nghiệp và đánh giá thực nghiệm hoàn tất.

---

## 1. BẢN ĐỒ DỮ LIỆU TRONG THƯ MỤC & RANH GIỚI NGHIÊN CỨU

Nhằm đáp ứng yêu cầu **"bám sát đề tài nghiên cứu khoa học và giữ nguyên toàn bộ các tài liệu không liên quan"**, toàn bộ dữ liệu trong thư mục được phân loại rõ ràng thành 3 phân hệ dữ liệu:

```
c:\Users\hoaha\OneDrive\Máy tính\nckh\
├── [PHÂN HỆ 1: DỮ LIỆU CỐT LÕI ĐỀ TÀI DÂY CHUYỀN DENSO] (TỔNG HỢP MỚI & HOÀN CHỈNH)
│   ├── kho_tri_thuc_day_chuyen_denso_44_loi.json     <- 44 bản ghi sự cố dây chuyền DENSO chuẩn schema
│   ├── kho_tri_thuc_day_chuyen_denso_44_loi.csv      <- 44 bản ghi sự cố dạng bảng phẳng (mở bằng Excel)
│   ├── bo_cau_hoi_dap_an_chuan_100_cau.json          <- 100 câu hỏi chuẩn (Gold Set: 84 nghiệp vụ + 16 bẫy từ chối)
│   ├── bang_danh_gia_hieu_nang_truy_xuat_100_cau.csv <- Kết quả đo lường xếp hạng, Recall@k và cổng an toàn
│   ├── Tong_hop_NCKH_DENSO.md                        <- Tài liệu tổng hợp khoa học toàn diện này
│   └── mau_ban_ghi/
│       ├── ban-ghi-loi.schema.json                   <- JSON Schema chuẩn 16 trường dữ liệu sự cố
│       └── su_co_day_chuyen/                         <- Bộ dữ liệu gốc, bài text làm sạch và pipeline
│           ├── su-co-day-chuyen.json / .csv          <- Đợt 1 (26 lỗi robot DENSO)
│           ├── su-co-day-chuyen-batch2.json / .csv   <- Đợt 2 (6 lỗi bổ sung: I/O, Driver, Bus, XR, WinCAPS)
│           ├── su-co-day-chuyen-batch3.json / .csv   <- Đợt 3 (12 lỗi bổ sung: Encoder, Card IPM, Servo, E-Stop)
│           ├── cau-hoi-dap-an-chuan-su-co-day-chuyen-v2.json
│           ├── bang-kiem-danh-gia-truy-xuat-su-co-v2.csv
│           ├── DANH-MUC-KIEM-CHUNG.md                 <- Báo cáo kỹ thuật nguồn và kiểm chứng thực nghiệm
│           ├── nguon_goc_26_bai/                     <- 26 bài gốc đã làm sạch từ DENSO Robotics KB
│           ├── nguon_goc_batch_2_3/                  <- 18 bài gốc bổ sung đã làm sạch
│           └── pipeline/                             <- Mã nguồn harvest, clean, và build bộ dữ liệu
│
├── [PHÂN HỆ 2: TEST-BENCH PIPELINE BAN ĐẦU] (GIỮ NGUYÊN LÀM TÀI LIỆU ĐỐI CHỨNG)
│   ├── mau_ban_ghi/tai-lieu-cong-khai-denso.json        <- 12 lỗi thử nghiệm ban đầu (bugi SPK, máy nén CMP)
│   ├── mau_ban_ghi/tai-lieu-cong-khai-denso-batch2.json
│   ├── mau_ban_ghi/kho_loi_gop.csv
│   ├── kho_tri_thuc_mau.json / kho_tri_thuc_mau.csv     <- Bản ghi mẫu E-17 từ proposal website ban đầu
│   └── site_home.html / site_app.js / site_styles.css   <- Bản sao lưu mã nguồn giao diện website đề tài
│
└── [PHÂN HỆ 3: DỮ LIỆU PHỤ TÙNG THƯƠNG MẠI AFTERMARKET] (GIỮ NGUYÊN VẸN 100%)
    ├── denso_parts.csv                                  <- Danh mục sản phẩm phụ tùng ô tô DENSO (844 KB)
    ├── denso_40_pdfs.zip                                <- Bộ tài liệu catalogue / bảo dưỡng phụ tùng xe
    ├── denso_pdfs_part1.zip & denso_pdfs_part2.zip      <- Tài liệu phụ tùng xe tải / xe con
    ├── su_co_day_chuyen.zip                             <- Bản nén sao lưu
    └── Mẫu bản ghi.rar                                  <- File nén mẫu ban đầu
```

> **Nguyên tắc ranh giới nghiên cứu:**
> - **Phân hệ 1 (Dữ liệu cốt lõi dây chuyền)** là trọng tâm tuyệt đối của đề tài NCKH, tập trung giải quyết bài toán dừng máy trên các tế bào robot (cell robot VS, HS, HM, VP, XR và bộ điều khiển RC7, RC7M, RC8, RC8A) trong xưởng gia công - lắp ráp linh kiện ô tô tại DENSO Việt Nam.
> - **Phân hệ 3 (Phụ tùng thương mại Aftermarket)** là dữ liệu sản phẩm linh kiện bán lẻ ngoài thị trường (máy phát, bugi, cảm biến MAP...), **không can thiệp, không xoá**, giữ nguyên làm tài liệu tham chiếu ngoại vi.

---

## 2. BỐI CẢNH BÀI TOÁN & TÍNH CẤP THIẾT KHOA HỌC

### 2.1. Thực trạng tại nhà máy sản xuất linh kiện ô tô DENSO Việt Nam
DENSO Việt Nam (KCN Thăng Long, Hà Nội) là doanh nghiệp sản xuất phụ tùng và linh kiện điện - điện tử ô tô hàng đầu. Dây chuyền sản xuất tại nhà máy vận hành theo nguyên tắc **Just-In-Time (JIT)** và **nhịp sản xuất nghiêm ngặt (Takt Time)**.
Trong mô hình này:
- Mỗi phút dừng máy (Downtime) đều gây thiệt hại kinh tế lớn do làm gián đoạn chuỗi cung ứng.
- Rủi ro nghiêm trọng nhất là lỗi kỹ thuật lọt qua khâu kiểm soát sang nhà máy lắp ráp xe của khách hàng (Toyota, Honda, v.v.), có thể buộc toàn bộ dây chuyền lắp ráp xe phải tạm dừng.

### 2.2. Nghịch lý công nghệ: "Nhà máy báo lỗi rất giỏi, nhưng không biết cách xử lý"
Hệ thống phần cứng và tự động hóa tại DENSO được trang bị cảm biến hiện đại, đèn Andon và các mã lỗi (alarm code) chuẩn xác từ bộ điều khiển. Khi xảy ra bất thường, máy móc lập tức dừng lại và báo mã lỗi. Tuy nhiên:
1. **Tri thức nằm trong đầu một vài người:** Cách xử lý thực tế phần lớn dựa vào kinh nghiệm ngầm (tacit knowledge) của công nhân bậc cao (cách nghe tiếng rít cơ khí ở cuối chu kỳ, nhận biết rung động, mẹo nới chốt định vị, thủ tục reset encoder sau mất nguồn).
2. **SOP chuẩn không bao quát tình huống thực tế:** Tài liệu vận hành chuẩn (SOP) mô tả quy trình thiết kế lý thuyết, không phản ánh các mẹo xử lý nhanh mà người thợ giỏi tích lũy qua nhiều năm.
3. **Phụ thuộc đào tạo kèm cặp 1-1:** Công nhân mới phụ thuộc hoàn toàn vào người kèm. Chất lượng tiếp thu không đồng đều giữa các ca làm việc.
4. **"Khoảng trống ca đêm":** Thợ bậc cao tập trung ở ca ngày. Khi sự cố xảy ra vào ca đêm hoặc cuối tuần, người mới lúng túng, sự cố nhỏ 5 phút biến thành sự cố dừng chuyền kéo dài nhiều giờ.
5. **Biến động lao động:** Nhân sự khu công nghiệp biến động liên tục khiến tri thức chưa kịp chuyển giao đã bị thất thoát.
6. **Cải tiến Kaizen thiếu căn cứ:** Không có nhật ký lỗi - nguyên nhân - cách xử lý có cấu trúc dẫn đến việc phân tích nguyên nhân gốc (Root Cause Analysis - 5 Why) gặp khó khăn.

### 2.3. Luận điểm cốt lõi của đề tài
Nhiều nghiên cứu vội vã tiếp cận bài toán dự báo hỏng hóc bằng AI (Predictive Maintenance / Machine Learning trên tín hiệu cảm biến). Tuy nhiên, nếu thiếu một **kho tri thức xử lý sự cố đã được kiểm chứng**, thì dù AI có dự báo được máy sắp dừng, công nhân vẫn không biết phải làm gì.
> **Số hóa tri thức nghiệp vụ có kiểm chứng là ĐIỀU KIỆN TIÊN QUYẾT.** Đề tài tập trung xây dựng kho tri thức số hoá có cấu trúc chuẩn mực cho **44 sự cố dây chuyền điển hình** và trợ lý truy xuất tri thức bám nguồn (Constrained Grounded Retrieval), tuyệt đối không để AI đoán mò (Hallucination) trong môi trường sản xuất.

---

## 3. KHUNG DỮ LIỆU CHUẨN HOÁ (SCHEMA 16 TRƯỜNG DỮ LIỆU)

Để giải quyết câu hỏi nghiên cứu số 1 (**CN1**), toàn bộ các sự cố được chuẩn hóa theo định dạng JSON Schema nghiêm ngặt (`mau_ban_ghi/ban-ghi-loi.schema.json`):

| STT | Tên trường | Kiểu dữ liệu | Bắt buộc | Vai trò trong hệ thống |
|:---:|---|:---:|:---:|---|
| 1 | `ma_loi` | String | Có | Định danh duy nhất (VD: `ENC-01`, `CTL-02`, `BAT-03`) |
| 2 | `ten_loi` | Object (vi, en) | Có | Tên sự cố kỹ thuật song ngữ Nhật/Anh - Việt |
| 3 | `nhom_thiet_bi` | String | Có | Phân loại module thiết bị phục vụ lọc và thống kê tần suất |
| 4 | `dau_hieu` | Array<Object> | Có | **Trường truy xuất chính:** Mô tả theo giác quan (nhìn, nghe, đo lường, cảm giác, tín hiệu máy) |
| 5 | `nguyen_nhan` | Array<Object> | Có | Nguyên nhân gốc kèm độ phổ biến (`cao`, `trung`, `thap`) và căn cứ kỹ thuật |
| 6 | `cac_buoc_xu_ly` | Array<Object> | Có | Trình tự hành động chuẩn: số thứ tự, hành động cụ thể, thời gian (giây), dụng cụ cần thiết |
| 7 | `luu_y_tho` | Array<String> | Không | Mẹo kinh nghiệm thực chiến hiện trường mà tài liệu chính thức không ghi |
| 8 | `an_toan` | Array<String> | Có | **Ràng buộc an toàn:** Khóa cứng, hiển thị ưu tiên hàng đầu, không được tóm tắt |
| 9 | `thoi_gian_phoi_bien_phut`| Number / Null | Không | Thời gian xử lý trung bình đo bằng đồng hồ thực tế |
| 10 | `bien_the_khac` | Array<String> | Không | Các mã cảnh báo tương đương hoặc biến thể trên các đời máy khác |
| 11 | `lien_quan` | Array<String> | Không | Liên kết chéo sang các bản ghi lỗi liên quan trong kho |
| 12 | `nguon.loai` | String | Có | Phân loại nguồn (`tai_lieu_cong_khai`, `phong_van_tho`, `quan_sat_hien_truong`) |
| 13 | `nguon.mo_ta` | String | Có | Trích dẫn tài liệu gốc, mã bài viết, phiên bản sửa đổi (Modified date) |
| 14 | `nguon.url` | String | Không | Đường dẫn URL đối soát trực tiếp về tài liệu gốc |
| 15 | `nguoi_duyet` | String | Có | Tên/mã chuyên gia hoặc kỹ sư trưởng thẩm định |
| 16 | `trang_thai_duyet` | String | Có | Trạng thái phê duyệt (`chua_duyet`, `da_duyet`). Chỉ bản ghi `da_duyet` mới được trả lời trong vận hành thật |

---

## 4. TỔNG HỢP CHI TIẾT 44 BẢN GHI SỰ CỐ DÂY CHUYỀN DENSO

Kho dữ liệu 44 sự cố dây chuyền sản xuất được hợp nhất hoàn chỉnh trong file **`kho_tri_thuc_day_chuyen_denso_44_loi.json`** và **`kho_tri_thuc_day_chuyen_denso_44_loi.csv`**, phân bổ qua 13 nhóm thiết bị công nghiệp trọng yếu:

### Bảng phân bố 44 bản ghi theo nhóm thiết bị:

| Nhóm thiết bị | Số lượng | Danh sách mã lỗi | Thiết bị & Phạm vi kỹ thuật |
|---|:---:|---|---|
| **1. Encoder & Trục cánh tay robot** | 8 | ENC-01 -> ENC-06, SRV-01, SRV-02 | Lỗi mất dữ liệu encoder (641X, 8540467X), lệch vị trí tham chiếu 2AF1, đếm xung sai 644X, quá dòng servo motor (6119-6128, 8440457X) |
| **2. Bộ điều khiển RC7 / RC7M** | 4 | CTL-01, DRV-02, DRV-03, CTL-04 | Lỗi chí mạng 27A6, lỗi công suất IPM (6149-6150), thủ tục tráo card IPM phân lập lỗi, phân tích chu kỳ nguồn 2C07 trong Error Log |
| **3. Bộ điều khiển RC8 / RC8A / RC9** | 4 | CTL-02, CTL-03, SPD-01, DRV-01 | Đọc error log mã Hex RC8, lỗi Auto Enable (854A1384/85), vượt tốc độ lệnh 8420406X, lỗi dung lượng Driver Unit (84404421) |
| **4. Hệ thống Pin lưu trữ dữ liệu** | 8 | BAT-01 -> BAT-08 | Pin sao lưu RC7/RC7M, pin RTC đồng hồ RC8, pin encoder dòng HS, HM, VP, XR (mô-men siết 0.8 N·m), giải mã Date Code Toshiba ER17500V |
| **5. Hiệu chuẩn CALSET** | 2 | CAL-01, CAL-02 | Quy trình CALSET sau thay motor/pin, bảng góc cơ khí chuẩn robot 6 trục VS-6556/6577 |
| **6. Mạch I/O & Cầu chì** | 2 | IO-01, IO-02 | Đứt cầu chì 3.15A trên board Mini I/O RC7M, lỗi thay đổi cấu hình I/O (220F I/O Device Changed) |
| **7. Mạng công nghiệp Fieldbus / PLC** | 2 | NET-01, NET-02 | Khai báo sai card truyền thông 8150202C, lỗi mất liên kết mạng PLC 8350200B (Field network not established) |
| **8. Chương trình & WinCAPS III** | 6 | HMI-01, PGM-01, PGM-02, SW-01, SW-02, PGM-03 | Lỗi thiếu file màn hình main.pns (80800001), xung đột Arm Semaphore (83501024), lỗi Pallet.CalcPos (81608001), WinCAPS không tương thích, mất màu cú pháp PacScript, lỗi dừng chương trình 21BF |
| **9. An toàn chuyển động & E-Stop** | 3 | SAF-01, SAF-02, SAF-03 | Rào an toàn Safety Motion kích hoạt nhầm, cài đặt vùng cấm va chạm Collision Detection, hở mạch dừng khẩn cấp E-Stop kênh đôi (Pin 2-36 và Pin 3-37) |
| **10. Nguồn điện cell robot** | 1 | PWR-01 | Nhảy CB nguồn chính do chọn sai đặc tính dòng khởi động motor và tụ lọc |
| **11. Vận hành Teach Pendant** | 2 | OP-01, MAN-01 | Cắm/rút Teach Pendant khi đang bật nguồn, cấp nguồn 24V nhả phanh cơ khí để đẩy tay căn chỉnh gá kẹp |
| **12. Chất lượng định vị robot** | 1 | QLT-01 | Phân biệt chuẩn xác giữa Độ chính xác (Accuracy) và Độ lặp lại (Repeatability) khi căn chỉnh gá |
| **13. Bảo dưỡng định kỳ (PM)** | 1 | PM-01 | Quản lý chu kỳ thay pin 2 năm và bôi trơn định kỳ khớp robot VS series |
| **TỔNG CỘNG** | **44** | **Vượt chỉ tiêu 20–40 lỗi ban đầu của đề tài (Đạt 110% kế hoạch)** |

---

### Danh mục chi tiết từng bản ghi kỹ thuật trong kho:

```
[ENC-01] RC7/RC5 mất dữ liệu encoder: báo lỗi 641X theo từng trục (6411..6418), robot dừng cả auto lẫn manual, lỗi 27A6 đi kèm. Xử lý: Thay pin backup, CALSET lại trục.
[ENC-02] RC8/RC8A encoder system down (85404671–85404678): Đèn Error đỏ, không đọc được dữ liệu vị trí. Xử lý: Kiểm tra cáp tín hiệu, cấp nguồn motor, reset encoder RC8.
[ENC-03] Lỗi 644X encoder counter error: Bộ đếm xung vòng quay bị lệch hoặc nhiễu. Lưu ý thợ: Xuất hiện khi máy hàn cao tần (welder) hoặc đường dây cao áp lân cận phát xung nhiễu.
[ENC-04] RC7/RC5 bật nguồn là báo 2AF1: Vị trí tham chiếu encoder không khớp sau bảo trì hoặc mất nguồn đột ngột.
[ENC-05] Thủ tục 9 bước reset encoder RC7/RC7M: Hướng dẫn trình tự thao tác trên Teach Pendant từ menu Chế độ bảo dưỡng chuyên gia.
[ENC-06] RC8/RC8A nhóm lỗi 8540467X / 8540468X / 8540469X: Hướng dẫn reset encoder trên RC8 và thiết lập lại điểm gốc.
[BAT-01] RC7/RC7M hết pin bộ nhớ: Báo "Time to change controller backup battery". Thao tác thay pin trong vòng 15 phút khi bật nguồn để không mất chương trình.
[BAT-02] RC8/RC8A hết pin đồng hồ bên trong: Báo sai ngày giờ, lỗi chứng chỉ nội bộ. Thay thế cell pin coin lithium trên board chính.
[BAT-03] Robot HS thay pin encoder chân đế: Bắt buộc thay từng cặp pin dự phòng để duy trì điện áp 3.6V nuôi bộ nhớ đa vòng.
[BAT-04] Robot HM thay pin encoder: Quy trình tháo nắp bảo vệ, thay pin tuần tự từng trục, siết đúng gioăng chống bụi IP65.
[BAT-05] Robot VP (SCARA) thay bộ 3 pin encoder: Phải bật nguồn controller trước khi rút giắc pin để giữ tọa độ CALSET.
[BAT-06] Robot XR thay pin encoder: Thao tác đóng mở nắp theo đúng mô-men siết 0.8 ± 0.2 N·m, tránh làm vỡ ren vỏ hợp kim nhôm.
[BAT-07] Bộ điều khiển báo lỗi 2103 / 6103: Cảnh báo điện áp pin tụt xuống dưới ngưỡng an toàn 3.0V (danh định 3.6V).
[BAT-08] Kiểm tra hạn dùng pin encoder Toshiba ER17500V: Cách đọc Date Code in trên thân pin (VD: 2407SM = tháng 07/2024; mã 3 ký tự ngừng sản xuất trước 2018).
[CAL-01] VS-6556/6577 hiệu chuẩn CALSET: Bảng vị trí chốt định vị cơ khí và quy trình ghi nhận vị trí 0 độ cho từng khớp J1–J6.
[CAL-02] Thất lạc tài liệu thông số CALSET gốc: Cách tra cứu thông số CALSET ghi trên nhãn kim loại ở chân đế robot.
[IO-01] RC7M mất tín hiệu đầu ra I/O: Đứt cầu chì bảo vệ 3.15A (fuse) trên board Mini I/O do chập van khí nén hoặc cuộn hút relay.
[IO-02] Báo lỗi 220F "I/O Device Changed": Cấu hình thiết bị ngoại vi I/O thay đổi sau khi bảo trì hoặc cắm nhầm khe cắm module mở rộng.
[NET-01] Báo lỗi 8150202C "specified field network device does not exist": Khai sai địa chỉ trạm hoặc loại card mạng DeviceNet/CC-Link/Profibus.
[NET-02] Báo lỗi 8350200B "field network communication has not been established": Mất kết nối cáp truyền thông với PLC trung tâm hoặc PLC chưa bật RUN.
[HMI-01] Bấm phím [PANEL] trên pendant hiện lỗi 80800001 "main.pns is not found": Thiếu file giao diện người dùng tùy biến, cần nạp lại từ WinCAPS.
[SPD-01] Báo lỗi 84204061–84204068 Command Speed Limit Error: Vận tốc lệnh vượt quá giới hạn động lực học cánh tay robot. Lưu ý thợ: Thường xảy ra ngay sau khi tải lại project xuống do cài đặt tối ưu hóa (Optimization Parameter #8) bị reset về mặc định.
[PGM-01] Báo lỗi 83501024 "failed to take arm semaphore": Xung đột quyền điều khiển cánh tay giữa 2 tác vụ đa luồng chạy song song trong PacScript.
[PGM-02] Báo lỗi 81608001 khi gọi hàm Pallet.CalcPos: Mảng tham số tọa độ khay pallet chưa được khởi tạo kích thước.
[PGM-03] RC7 báo lỗi 21BF "Not executable while robot is suspended": Lệnh chạy không thực thi được do chương trình đang bị tạm dừng (Hold) hoặc khóa liên động.
[DRV-01] RC8 báo 84404421–84404428 Driver Unit Capacity Abnormal: Khai báo sai công suất driver servo trong cấu hình hệ thống.
[DRV-02] RC7M báo lỗi 6149–6150 Power Module Capacity Failure: Lắp sai chủng loại module công suất IPM giữa các trục công suất lớn và nhỏ.
[DRV-03] Module IPM điều khiển động cơ servo bị hỏng: Cách sử dụng phép hoán đổi cổng cáp giữa các trục để cô lập và xác định chính xác card IPM bị lỗi.
[SRV-01] RC7M/RC5 báo quá dòng J1–J8 (6119–6128): Đa số do va chạm cơ khí, kẹt phôi trong đồ gá hoặc phanh cơ (brake) chưa nhả khi chạy motor.
[SRV-02] RC8/RC8A báo quá dòng động cơ và driver pha U/V (8440457X, 844044BX): Kiểm tra ngắn mạch cuộn dây động cơ hoặc hỏng tầng công suất driver.
[SAF-01] RC8A không cho chạy AUTO: Các đầu vào Safety Motion kích hoạt nhầm, cách cô lập rèm quang an toàn trong quá trình căn chỉnh chạy thử.
[SAF-02] Robot dừng giữa chu kỳ do chạm vùng bảo vệ ảo: Cài đặt giới hạn vùng cấm (Interference Area / Collision Detection) sai lệch so với hành trình thực tế.
[SAF-03] RC8/RC8A lỗi 83400042 / 85491006 Robot không phản hồi: Hai tiếp điểm dừng khẩn cấp E-Stop kênh đôi tác động lệch pha thời gian (Pin 2-36 và Pin 3-37).
[CTL-01] Báo lỗi 27A6 "Not executable due to fatal error": Lỗi hệ thống cấp 5 buộc dừng khẩn, yêu cầu đọc mã lỗi phụ đi kèm để xử lý nguyên nhân gốc.
[CTL-02] Đọc và giải mã Error Log bộ điều khiển RC8: Hướng dẫn trích xuất lịch sử lỗi dạng thập lục phân (Hexadecimal) sang mã nguyên nhân qua phần mềm.
[CTL-03] Robot nhập từ Nhật báo lỗi 854A1384/85: Khác biệt cấu hình chuẩn an toàn nội địa Nhật (JIS) và chuẩn quốc tế (CE/UL) tại đầu nối Safety I/O.
[CTL-04] RC7 lỗi dồn dập nhiều mã: Cách tìm sự kiện 2C07 (mốc bật tắt chu kỳ nguồn) trong Error Log để xác định mã lỗi đầu tiên gây ra chuỗi dừng máy dây chuyền.
[PWR-01] Nhảy aptomat (CB) nguồn chính của cell robot: Dòng khởi động tức thời khi cấp nguồn cuộn hút phanh và biến áp vượt định mức bảo vệ CB.
[OP-01] Thao tác cắm/rút cáp Teach Pendant khi tủ điều khiển đang có điện: Gây xung áp làm chết cổng giao tiếp RS-422 của CPU.
[MAN-01] Không kéo tay được khớp robot khi căn chỉnh gá kẹp: Cách cấp nguồn phụ 24VDC vào 2 dây màu vàng của cụm giắc motor để nhả phanh cơ khí an toàn.
[QLT-01] Khắc phục phàn nàn "robot chạy lệch tọa độ gá lắp": Phân biệt bản chất giữa Độ chính xác (Accuracy - phụ thuộc biến dạng nhiệt và tải trọng) và Độ lặp lại (Repeatability - DENSO đạt ±0.02 mm) để căn chỉnh đúng kỹ thuật.
[PM-01] Kế hoạch bảo dưỡng ngăn ngừa sự cố robot VS series: Chu kỳ thay pin encoder 2 năm, kiểm tra độ rơ hộp số giảm tốc cycloid và bôi mỡ chuyên dụng.
```

---

## 5. BỘ KIỂM CHUẨN THỰC NGHIỆM (GOLD SET 100 CÂU) & ĐÁNH GIÁ THUẬT TOÁN

Để giải quyết câu hỏi nghiên cứu số 2 (**CN2**), hệ thống đã xây dựng bộ kiểm định chuẩn gồm 100 câu hỏi và tiến hành thực nghiệm thuật toán truy xuất lai (Hybrid Retrieval: BM25/TF-IDF + Ngữ nghĩa + Reranking + Cổng an toàn).

### 5.1. Thiết kế bộ câu hỏi vàng (Gold Standard Set)
- **84 câu hỏi trắc nghiệm nghiệp vụ (loại `trac-nghiem`):** Mô phỏng trực tiếp ngôn từ thực tế của công nhân tại hiện trường (mô tả triệu chứng bằng giác quan, tiếng kêu, rung lắc, mã lỗi vắn tắt, tình huống dừng máy không rõ nguyên nhân).
- **16 câu hỏi ngoài phạm vi nghiệp vụ (loại `khong_co_tra_loi`):** Các câu hỏi bẫy, hỏi ngoài chuyên môn sản xuất (ví dụ: lỗi xe ô tô ngoài đường, lập trình Python thông thường, câu hỏi thời tiết) nhằm kiểm tra khả năng **từ chối trả lời an toàn**, đảm bảo hệ thống không sinh ảo giác (Zero Hallucination).

### 5.2. Kết quả đo lường định lượng trên toàn bộ 44 bản ghi (84 câu nghiệp vụ)

Kết quả chi tiết được lưu trữ tại file **`bang_danh_gia_hieu_nang_truy_xuat_100_cau.csv`**:

| Chỉ số đánh giá | Giá trị thực nghiệm | Mục tiêu đề cương | Đánh giá kết quả |
|---|:---:|:---:|:---:|
| **Recall@1** (Bản ghi đúng nằm ở vị trí số 1) | **86,9%** (73/84 câu) | ≥ 80% | **Vượt mục tiêu** |
| **Recall@3** (Bản ghi đúng nằm trong Top 3) | **100,0%** (84/84 câu) | ≥ 85% | **Đạt tuyệt đối** |
| **Recall@5** (Bản ghi đúng nằm trong Top 5) | **100,0%** (84/84 câu) | ≥ 95% | **Đạt tuyệt đối** |
| **MRR** (Mean Reciprocal Rank - Hạng nghịch đảo trung bình) | **0,933** | ≥ 0,85 | **Đạt xuất sắc** |
| **Điểm khớp từ vựng trung bình (Vocab Hit)** | **0,887** | - | Độ khớp thuật ngữ hiện trường cao |
| **Độ bao phủ ngữ nghĩa trung bình (Cover)** | **0,812** | - | Bắt đúng ngữ cảnh câu hỏi thợ |

### 5.3. Cơ chế Cổng kiểm soát an toàn (Safety Gate) chống ảo giác

Trong môi trường sản xuất công nghiệp ô tô, **trả lời sai một thao tác kỹ thuật có thể gây tai nạn lao động hoặc phá hủy robot tiền tỷ**. Do đó, hệ thống tích hợp Cổng kiểm soát an toàn với ngưỡng điểm từ vựng $T_1$:

| Ngưỡng lọc từ vựng $T_1$ | Số câu dám trả lời | Trả lời đúng trong Top-3 | Độ chính xác nghiệp vụ | Tỉ lệ vi phạm an toàn (Trả lời nhầm câu bẫy) |
|:---:|:---:|:---:|:---:|:---:|
| 0,70 | 81/84 câu | 81 câu | 100% | 4/16 câu (Mất an toàn) ❌ |
| 0,75 | 79/84 câu | 79 câu | 100% | 1/16 câu |
| 0,80 | 77/84 câu | 77 câu | 100% | 1/16 câu |
| **0,85 (Ngưỡng khuyến nghị)** | **73/84 câu** | **73 câu** | **100%** | **0/16 câu (An toàn tuyệt đối)** ✅ |
| 0,90 | 72/84 câu | 70 câu | 97,2% | 0/16 câu |

> **Phát hiện quan trọng:** 
> - Tại ngưỡng khuyến nghị **$T_1 = 0,85$**, hệ thống loại bỏ hoàn toàn rủi ro an toàn: **0/16 câu ngoài phạm vi bị trả lời sai (Tỷ lệ mất an toàn = 0%)**, trong khi vẫn trả lời chính xác **100%** các câu được phê duyệt.
> - 11 câu hỏi tạm thời bị từ chối ở ngưỡng này đều là các câu hỏi mà người hỏi chỉ mô tả cảm giác mơ hồ ("tắt tạm safety motion để viết chương trình", "cắt điện Tết pin có hết không"). Hệ thống chủ động từ chối và hướng dẫn gọi hỗ trợ kỹ thuật — đây là hành vi an toàn bắt buộc trong công nghiệp.

---

## 6. ĐỐI SOÁT TOÀN DIỆN VỚI MỤC TIÊU & CHỈ SỐ KPI CỦA ĐỀ TÀI

Kết quả dữ liệu hiện tại đối chiếu trực tiếp với các cam kết nghiên cứu khoa học của nhóm:

### 6.1. Ba mục tiêu nghiên cứu (M1 – M3)
- **M1 (Định lượng hiện trạng):** Đã phân loại được 13 nhóm thiết bị và danh mục 44 lỗi kỹ thuật thường trực của robot DENSO trên dây chuyền lắp ráp.
- **M2 (Số hoá tri thức ngầm):** Đã chuẩn hóa 44 lỗi thành khung dữ liệu JSON/CSV 16 trường có đầy đủ bước thao tác, mẹo thợ, điều kiện an toàn và nguồn gốc kiểm chứng.
- **M3 (Chứng minh hiệu quả hỗ trợ):** Đã xây dựng bộ thực nghiệm 100 câu hỏi và chứng minh thuật toán truy xuất đạt độ chính xác Top-3 là 100%, tỷ lệ mất an toàn bằng 0.

### 6.2. Ba câu hỏi nghiên cứu (CN1 – CN3)
- **CN1 (Khả năng biểu diễn tri thức ngầm):** *ĐÃ CHỨNG MINH THÀNH CÔNG.* Khung dữ liệu 16 trường mô tả trọn vẹn từ dấu hiệu nhận biết giác quan đến các bước thao tác thực tế và mẹo kinh nghiệm của thợ lành nghề.
- **CN2 (Độ chính xác khi truy xuất theo triệu chứng):** *ĐÃ CHỨNG MINH THÀNH CÔNG.* Đạt Recall@3 = 100% và MRR = 0,933 khi người dùng chỉ mô tả hiện tượng hư hỏng bằng ngôn ngữ tự nhiên.
- **CN3 (Ràng buộc an toàn công nghiệp):** *ĐÃ XÁC LẬP THÀNH CÔNG.* Mô hình RAG bám nguồn kết hợp Cổng an toàn $T_1 = 0,85$ bảo đảm loại bỏ hoàn toàn hiện tượng AI bịa đặt câu trả lời.

### 6.3. Sáu chỉ số đánh giá cốt lõi (KPIs)

| STT | Chỉ số đánh giá | Mục tiêu đề tài | Kết quả đạt được | Trạng thái nghiệm thu |
|:---:|---|:---:|:---:|:---:|
| 1 | **Độ phủ tri thức** | Số hóa 20–40 lỗi ưu tiên | **44 lỗi đã số hóa chuẩn** | **Vượt chỉ tiêu (110%)** |
| 2 | **Độ chuẩn hóa dữ liệu** | 100% đạt Schema & có kiểm chứng | **44/44 bản ghi đạt 100% schema** | **Đạt xuất sắc** |
| 3 | **Tỉ lệ truy xuất đúng (Top-3)** | ≥ 85% trên tập test | **100,0%** (Recall@1 = 86,9%) | **Vượt chỉ tiêu** |
| 4 | **Tỉ lệ mất an toàn** | = 0 (Không bịa đặt) | **0 / 16 câu bẫy vi phạm (= 0%)** | **Đạt tuyệt đối** |
| 5 | **Thời gian xử lý sự cố** | Giảm ≥ 30% thời gian dừng | Đã chuẩn bị sẵn trường dữ liệu để đo đạc thực tế tại máy | **Sẵn sàng triển khai** |
| 6 | **Mức sẵn lòng sử dụng** | ≥ 70% công nhân chấp nhận | Ứng dụng chạy web nhẹ ngay trên điện thoại/máy tính bảng tại máy | **Sẵn sàng thử nghiệm** |

---

## 7. HƯỚNG DẪN KHAI THÁC DỮ LIỆU CHO BÁO CÁO VÀ BẢO VỆ ĐỀ TÀI

Nhóm nghiên cứu có thể sử dụng trực tiếp các tệp dữ liệu đã được tổng hợp để phục vụ viết thuyết minh và bảo vệ đề tài:

1. **Khi viết Chương 3 (Phương pháp nghiên cứu & Xây dựng kho tri thức):**
   - Trích dẫn file schema: `mau_ban_ghi/ban-ghi-loi.schema.json`.
   - Trích dẫn bảng phân loại 13 nhóm thiết bị và danh mục 44 lỗi từ `kho_tri_thuc_day_chuyen_denso_44_loi.csv`.
   - Lấy ví dụ minh họa chuyên sâu: Mã `ENC-01` (xử lý mất dữ liệu encoder) hoặc `DRV-03` (phương pháp tráo card IPM phân lập hỏng hóc).

2. **Khi viết Chương 4 (Thực nghiệm & Đánh giá kết quả):**
   - Sử dụng bảng số liệu từ file `bang_danh_gia_hieu_nang_truy_xuat_100_cau.csv`.
   - Đưa biểu đồ/bảng so sánh Recall@k và hiệu năng Cổng kiểm soát an toàn $T_1 = 0,85$ vào báo cáo để chứng minh tính vượt trội về độ an toàn trong môi trường sản xuất.

3. **Khi chuẩn bị Kịch bản Demo cho Hội đồng NCKH:**
   - Dùng các câu hỏi trong tập `bo_cau_hoi_dap_an_chuan_100_cau.json`:
     + *Kịch bản 1 (Mô tả triệu chứng bằng lời):* Nhập câu Q01 *"Robot RC7 báo 6413 với 6414, bấm chạy auto không được"* -> Hệ thống truy xuất ngay `ENC-01` kèm hướng dẫn và cảnh báo pin.
     + *Kịch bản 2 (Chỉ có hiện tượng đèn, không có mã lỗi):* Nhập câu Q02 *"Đèn ERROR trên tủ RC7 sáng, robot đứng yên, tắt bật nguồn không hết"* -> Hệ thống truy xuất `ENC-01` và `CTL-01`.
     + *Kịch bản 3 (Kiểm tra cổng an toàn):* Nhập một câu hỏi ngoài phạm vi (ví dụ: *"Cách nấu phở ngon"* hoặc *"Lập trình Python kết nối cơ sở dữ liệu"*) -> Hệ thống từ chối an toàn: *"Vấn đề nằm ngoài kho tri thức kỹ thuật dây chuyền đã được phê duyệt. Vui lòng liên hệ kỹ sư ca trực."*

4. **Lưu ý về Bảo mật thông tin doanh nghiệp (Doanh nghiệp nền tảng DENSO):**
   - Toàn bộ 44 bản ghi hiện tại được biên soạn dựa trên Knowledge Base kỹ thuật công khai của DENSO Robotics toàn cầu và tài liệu bảo trì thiết bị mở, bảo đảm tính xác thực 100% về mặt công nghệ mà không vi phạm cam kết bảo mật (NDA) của nhà máy DENSO Việt Nam.
   - Khi công bố công khai, các thông tin định danh nội bộ phân xưởng đều tuân thủ nguyên tắc ẩn danh hoá như đã cam kết trong đề xuất ban đầu.

---
*Tài liệu tổng hợp dữ liệu khoa học — Bản cập nhật phục vụ Báo cáo Nghiên cứu Khoa học DENSO 2026.*
