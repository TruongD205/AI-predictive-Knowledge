# Hệ thống truy xuất tri thức xử lý sự cố dây chuyền (NCKH)

Thư mục `Truong_demo` chạy trực tiếp trên bộ dữ liệu chuẩn `../Truong_dulieu/du-lieu-chuan/kho-su-co-day-chuyen.json` (54 bản ghi) và bộ kiểm thử `../Truong_dulieu/danh-gia-gold-set/cau-hoi-dap-an-chuan-gop.json` (118 câu hỏi). Không cần cài thêm thư viện ngoài (`npm install`), chỉ cần cài sẵn **Node.js**.

> **Lưu ý cấu trúc thư mục khi tải về máy khác:**
> Hãy đặt `Truong_demo/` và `Truong_dulieu/` nằm **cùng một thư mục cha** (ví dụ `NCKH/Truong_demo` và `NCKH/Truong_dulieu`). Toàn bộ mã nguồn đều dùng đường dẫn tương đối nên chạy được trên mọi máy mà không cần sửa code.

---

## 1. Cách chạy giao diện Web hỏi đáp (Demo)
- **Cách nhanh nhất (Windows):** Mở thư mục `Truong_demo` và bấm đúp vào file `chay_demo.bat` → tự khởi động server và mở trình duyệt tại `http://localhost:3000`.
- **Hoặc chạy bằng dòng lệnh (PowerShell / Terminal):**
  Mở terminal ngay trong thư mục `Truong_demo` (hoặc `cd` vào đường dẫn `Truong_demo` trên máy của bạn) rồi chạy:
  ```powershell
  node server.js
  ```
  Sau đó mở trình duyệt tại `http://localhost:3000`.

### Kết nối Local AI (Ollama) — Tùy chọn
- Nếu máy **chưa cài Ollama**, hệ thống vẫn chạy bình thường ở chế độ **Truy xuất bám nguồn trực tiếp** (hiển thị chính xác cảnh báo an toàn, dấu hiệu, nguyên nhân, từng bước xử lý và trích nguồn).
- Nếu máy **đã cài Ollama** (chạy tại `http://127.0.0.1:11434`, ví dụ đã pull `qwen2.5:3b` hoặc `llama3.2`), giao diện sẽ tự phát hiện và cho phép bật công tắc **"Dùng Local AI (Ollama)"** để sinh câu trả lời tự nhiên bám sát bản ghi đã truy xuất.

---

## 2. Cách chạy đánh giá tự động trên 118 câu hỏi Gold set
Mở terminal ngay trong thư mục `Truong_demo` và chạy:
```powershell
node eval.js
```
Kết quả chi tiết từng câu được xuất ra file `ket-qua-danh-gia.csv` ngay trong `Truong_demo/`.

---

## 3. Phân công nhiệm vụ nhóm NCKH (5 thành viên)

| Bước | Thành viên | Vai trò & Nhiệm vụ chính |
|---|---|---|
| **Bước 1**<br>*(Tìm dataset, gán nhãn & chuẩn hoá)* | **Phạm Thị Khánh Hoà** | **Tìm kiếm & thu thập bộ dataset** sự cố dây chuyền (nhóm Máy gia công & Điều khiển: Robot, CNC, PLC, HMI, Servo từ manual hãng, KB công khai, bộ dữ liệu mở); gán nhãn, chuẩn hoá theo schema JSON/CSV; kiểm chéo đối chiếu nguồn cho Bùi Thị Hồng Vân. |
| **Bước 1**<br>*(Tìm dataset, gán nhãn & chuẩn hoá)* | **Bùi Thị Hồng Vân** | **Tìm kiếm & thu thập bộ dataset** sự cố dây chuyền (nhóm Khí nén, Băng tải, Cấp phôi, Cảm biến & Camera QC); gán nhãn, chuẩn hoá theo schema chung; kiểm chéo & hoàn thiện ký duyệt cho Phạm Thị Khánh Hoà và kho dữ liệu hiện có. |
| **Bước 2**<br>*(Thuật toán truy xuất tối ưu)* | **Đặng Nguyên Trường**<br>*(Nhóm trưởng)* | Điều phối chung, quản lý GitHub, gộp dữ liệu/code và kiểm soát chất lượng (`kiem-ban-ghi.js`, `quet-ky-tu-la.js`); nghiên cứu và tối ưu thuật toán truy xuất lai (`retrieval.js`), ngưỡng cổng từ chối an toàn; tổng hợp báo cáo & slide. |
| **Bước 2**<br>*(Kiểm thử & đánh giá)* | **Dương Thị Thu Trang** | Xây dựng và mở rộng bộ câu hỏi kiểm thử **Gold set** sát với cách mô tả thực tế của công nhân (không chứa mã lỗi); chạy thực nghiệm đánh giá (`eval.js`), thống kê các ca sai/lọt ngưỡng và viết phần Thực nghiệm & Đánh giá trong báo cáo. |
| **Bước 3**<br>*(Local AI & Giao diện)* | **Nguyễn Huy Hoàng** | Cài đặt và vận hành **Local AI** chạy offline (qua Ollama); tích hợp vào `server.js` với prompt ép AI chỉ trả lời bám nguồn và giữ nguyên cảnh báo an toàn; hoàn thiện giao diện web (`public/index.html`) và kịch bản demo. |
