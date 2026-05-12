const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// -------------------------------------------------------
// Socket.IO — allow React dev server (port 3000) to connect
// -------------------------------------------------------
const io = socketIo(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// -------------------------------------------------------
// Middleware
// -------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// -------------------------------------------------------
// State
// -------------------------------------------------------
let latestData = {
  shock1: 0, shock2: 0, shock3: 0, shock4: 0,
  tilt: 0, activeShockCount: 0,
  status: 'STABLE',
  timestamp: Date.now()
};

let historicalData = [];
const MAX_HISTORY = 100;

// -------------------------------------------------------
// Routes
// -------------------------------------------------------
app.get('/', (req, res) => {
  res.json({ message: 'Road Instability Detection Server', status: 'Running' });
});

// Arduino POSTs here
app.post('/api/sensor-data', (req, res) => {
  const data = req.body;

  if (!data || typeof data.status === 'undefined') {
    return res.status(400).json({ success: false, message: 'Invalid payload' });
  }

  latestData = {
    shock1:           Number(data.shock1)          || 0,
    shock2:           Number(data.shock2)          || 0,
    shock3:           Number(data.shock3)          || 0,
    shock4:           Number(data.shock4)          || 0,
    tilt:             Number(data.tilt)            || 0,
    activeShockCount: Number(data.activeShockCount) || 0,
    status:           String(data.status),
    timestamp:        Date.now()
  };

  historicalData.push({ ...latestData, id: historicalData.length });
  if (historicalData.length > MAX_HISTORY) historicalData.shift();

  io.emit('sensorUpdate', latestData);

  console.log(`[${new Date().toISOString()}] ${latestData.status} | shocks=${latestData.activeShockCount} tilt=${latestData.tilt}`);

  res.json({ success: true });
});

app.get('/api/latest-data', (req, res) => res.json(latestData));
app.get('/api/history',     (req, res) => res.json(historicalData));

// -------------------------------------------------------
// Socket.IO
// -------------------------------------------------------
io.on('connection', (socket) => {
  console.log('Dashboard connected:', socket.id);
  socket.emit('sensorUpdate',  latestData);
  socket.emit('historyUpdate', historicalData);
  socket.on('disconnect', () => console.log('Dashboard disconnected:', socket.id));
});

// -------------------------------------------------------
// Start — port 3001 so React dev server keeps port 3000
// -------------------------------------------------------
const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n================================');
  console.log(`Backend running on port ${PORT}`);
  console.log(`Arduino  -> POST http://<YOUR_IP>:${PORT}/api/sensor-data`);
  console.log(`Frontend -> http://localhost:3000  (proxied to :${PORT})`);
  console.log('================================\n');
});
