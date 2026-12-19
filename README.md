# Truong_demo — Chạy thử hệ thống truy xuất tri thức sự cố dây chuyền

Thư mục này chạy thử trực tiếp trên bộ dữ liệu chuẩn **`../Truong_dulieu/du-lieu-chuan/kho-su-co-day-chuyen.json`** (54 bản ghi) và bộ kiểm thử **`../Truong_dulieu/danh-gia-gold-set/cau-hoi-dap-an-chuan-gop.json`** (118 câu hỏi). Không cần cài thêm thư viện ngoài (`npm install`).

## 1. Cách chạy giao diện Web hỏi đáp (Demo cho thầy)
- **Cách nhanh nhất:** Bấm đúp vào file `chay_demo.bat` → tự mở trình duyệt tại `http://localhost:3000`.
- **Hoặc chạy bằng dòng lệnh:**
  ```powershell
  cd D:\StudyMaterials\Nam3\Ki1\NCKH\Truong_demo
  node server.js
  ```
  Sau đó mở trình duyệt tại `http://localhost:3000`.

### Kết nối Local AI (Ollama) — Tùy chọn
- Nếu máy **chưa cài Ollama**, hệ thống vẫn chạy bình thường ở chế độ **Truy xuất bám nguồn trực tiếp** (hiển thị chính xác cảnh báo an toàn, dấu hiệu, nguyên nhân, từng bước xử lý và trích nguồn).
- Nếu máy **đã cài Ollama** (chạy tại `http://127.0.0.1:11434`, ví dụ đã pull `qwen2.5:3b` hoặc `llama3.2`), giao diện sẽ tự phát hiện và cho phép bật công tắc **"Dùng Local AI (Ollama)"** để sinh câu trả lời tự nhiên bám sát bản ghi đã truy xuất.

## 2. Cách chạy đánh giá tự động trên 118 câu hỏi Gold set
```powershell
cd D:\StudyMaterials\Nam3\Ki1\NCKH\Truong_demo
node eval.js
```
Kết quả chi tiết từng câu được xuất ra file `ket-qua-danh-gia.csv`.
