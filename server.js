const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data', 'database.json');

app.use(cors());
app.use(express.json());

// ---- "Database" tối giản: đọc/ghi 1 file JSON trên server ----
function readDb() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDb(notes) {
  fs.writeFileSync(DB_FILE, JSON.stringify(notes, null, 2));
}

// Log mỗi request để bạn theo dõi luồng App -> Backend -> Database
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// GET /notes -> Backend đọc Database và trả về cho App
app.get('/notes', (req, res) => {
  const notes = readDb();
  res.json(notes);
});

// POST /notes -> App gửi dữ liệu mới, Backend ghi vào Database
app.post('/notes', (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'Thiếu nội dung ghi chú' });
  }
  const notes = readDb();
  const newNote = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    createdAt: new Date().toISOString(),
  };
  notes.push(newNote);
  writeDb(notes);
  res.status(201).json(newNote);
});

// DELETE /notes/:id -> Backend xóa bản ghi khỏi Database
app.delete('/notes/:id', (req, res) => {
  const notes = readDb();
  const filtered = notes.filter((n) => n.id !== req.params.id);
  writeDb(filtered);
  res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend đang chạy tại http://localhost:${PORT}`);
  console.log(`Dữ liệu được lưu tại: ${DB_FILE}`);
});
