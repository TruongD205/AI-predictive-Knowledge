const http = require('http');
const fs = require('fs');
const path = require('path');
const { createRetriever, loadDefaultDataset } = require('./retrieval');

const PORT = Number(process.env.PORT || 3000);
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';

const { meta, records } = loadDefaultDataset();
const retriever = createRetriever(records, { gateMinScore: 15.0, gateMinCoverage: 0.45 });

async function checkOllama() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1200);
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return { available: false, models: [] };
    const data = await res.json();
    const models = (data.models || []).map((m) => m.name);
    return { available: true, models };
  } catch {
    return { available: false, models: [] };
  }
}

async function generateWithOllama(query, topRecord, modelName) {
  const prompt = [
    'Bạn là trợ lý kỹ thuật nhà máy. QUY TẮC BẮT BUỘC:',
    '1. CHỈ được trả lời dựa trên bản ghi sự cố dưới đây, tuyệt đối KHÔNG suy đoán hay thêm thông tin ngoài bản ghi.',
    '2. Hiển thị phần AN TOÀN trước tiên, giữ nguyên ý cảnh báo.',
    '3. Trình bày ngắn gọn, rõ ràng từng bước để công nhân mới làm theo ngay tại máy.',
    '',
    `Câu hỏi của công nhân: ${query}`,
    '',
    '--- BẢN GHI TRI THỨC ---',
    `Mã lỗi: ${topRecord.ma_loi}`,
    `Tên lỗi: ${topRecord.ten_loi.vi}`,
    `Nhóm thiết bị: ${topRecord.nhom_thiet_bi}`,
    `Cảnh báo an toàn: ${(topRecord.an_toan || []).join(' | ') || 'Không ghi nhận cảnh báo đặc biệt'}`,
    `Nguyên nhân: ${(topRecord.nguyen_nhan || []).map((n) => `${n.mo_ta_vi} (mức ${n.do_phoi_bien})`).join('; ')}`,
    `Các bước xử lý:\n${(topRecord.cac_buoc_xu_ly || []).map((b) => `${b.thu_tu}. ${b.hanh_dong_vi}`).join('\n')}`,
    `Nguồn: ${topRecord.nguon.mo_ta}`,
    '------------------------'
  ].join('\n');

  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelName,
      prompt,
      stream: false,
      options: { temperature: 0.1 }
    })
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  return data.response || '';
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/') {
    const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  if (req.method === 'GET' && url.pathname === '/api/info') {
    const ollama = await checkOllama();
    const groups = {};
    for (const r of records) {
      groups[r.nhom_thiet_bi] = (groups[r.nhom_thiet_bi] || 0) + 1;
    }
    return sendJson(res, 200, {
      meta,
      total_records: records.length,
      groups,
      ollama
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/records') {
    const list = records.map((r) => ({
      ma_loi: r.ma_loi,
      ten_loi: r.ten_loi.vi,
      nhom_thiet_bi: r.nhom_thiet_bi,
      trang_thai_duyet: r.trang_thai_duyet,
      so_buoc: (r.cac_buoc_xu_ly || []).length,
      nguon: r.nguon.mo_ta
    }));
    return sendJson(res, 200, { total: list.length, records: list });
  }

  if (req.method === 'POST' && url.pathname === '/api/ask') {
    try {
      const { query, useOllama, ollamaModel } = await readBody(req);
      if (!query || !String(query).trim()) {
        return sendJson(res, 400, { error: 'Vui lòng nhập mô tả sự cố hoặc mã lỗi.' });
      }
      const result = retriever.search(String(query).trim(), 3);
      let ai_answer = null;
      let ai_error = null;

      if (!result.tu_choi && useOllama && ollamaModel && result.ket_qua.length > 0) {
        try {
          ai_answer = await generateWithOllama(query, result.ket_qua[0].record, ollamaModel);
        } catch (err) {
          ai_error = `Không gọi được Ollama (${err.message}). Đang hiển thị câu trả lời bám nguồn trực tiếp.`;
        }
      }

      return sendJson(res, 200, {
        ...result,
        ai_answer,
        ai_error
      });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`=========================================================`);
  console.log(`  DEMO HE THONG TRUY XUAT TRI THUC SU CO DAY CHUYEN`);
  console.log(`  Mo trinh duyet tai: http://localhost:${PORT}`);
  console.log(`  So ban ghi da nap:  ${records.length} ban ghi (Truong_dulieu)`);
  console.log(`  Nhan Ctrl + C de dung server.`);
  console.log(`=========================================================`);
});
