const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function readState() {
  if (fs.existsSync(STATE_FILE)) {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  }
  return null;
}

function writeState(data) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/state', (req, res) => {
  try {
    return res.json(readState());
  } catch (err) {
    return res.status(500).json({ error: 'State o‘qishda xatolik' });
  }
});

app.post('/api/state', (req, res) => {
  try {
    const incoming = req.body;
    incoming._updatedAt = Date.now();
    writeState(incoming);
    return res.json({ ok: true, _updatedAt: incoming._updatedAt });
  } catch (err) {
    return res.status(500).json({ error: 'State saqlashda xatolik' });
  }
});

// Atomic chat message endpoint so two users chatting never overwrite each other
app.post('/api/chat', (req, res) => {
  try {
    const msg = req.body;
    const current = readState();
    if (!current) return res.status(404).json({ error: 'State topilmadi' });
    if (!Array.isArray(current.chatMessages)) current.chatMessages = [];
    if (!current.chatMessages.some(m => m.id === msg.id)) {
      current.chatMessages.push(msg);
    }
    current._updatedAt = Date.now();
    writeState(current);
    return res.json({ ok: true, chatMessages: current.chatMessages });
  } catch (err) {
    return res.status(500).json({ error: 'Chat xabarini saqlashda xatolik' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`6-d sinf portali ishga tushdi: http://localhost:${PORT}`);
});
