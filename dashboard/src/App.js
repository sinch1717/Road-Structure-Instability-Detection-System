import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './App.css';

const SERVER_URL = `http://${window.location.hostname}:3001`;

const STATUS_MAP = {
  STABLE:      { color: '#10b981', label: 'Road Stable' },
  WARNING:     { color: '#fbbf24', label: 'Warning — Localised Vibration' },
  HIGH_STRESS: { color: '#f97316', label: 'High Structural Stress' },
  DANGER:      { color: '#ef4444', label: 'DANGER — Critical Instability' },
};

function randomDummyData() {
  const s1 = Math.random() > 0.7 ? 1 : 0;
  const s2 = Math.random() > 0.7 ? 1 : 0;
  const s3 = Math.random() > 0.7 ? 1 : 0;
  const s4 = Math.random() > 0.7 ? 1 : 0;
  const tilt = Math.random() > 0.85 ? 1 : 0;
  const activeShockCount = s1 + s2 + s3 + s4;

  let status;
  if (tilt) status = 'DANGER';
  else if (activeShockCount >= 3) status = 'HIGH_STRESS';
  else if (activeShockCount >= 1) status = 'WARNING';
  else status = 'STABLE';

  return { shock1: s1, shock2: s2, shock3: s3, shock4: s4, tilt, activeShockCount, status, timestamp: Date.now() };
}

function App() {
  const [sensorData, setSensorData] = useState(randomDummyData());
  const [historicalData, setHistoricalData] = useState(() =>
    Array.from({ length: 10 }, (_, i) => ({ ...randomDummyData(), id: i }))
  );
  const [connected,   setConnected]   = useState(false);
  const [chartData,   setChartData]   = useState(() =>
    Array.from({ length: 10 }, (_, i) => {
      const d = randomDummyData();
      return { time: `0:0${i}`, shockCount: d.activeShockCount, tilt: d.tilt };
    })
  );
  const [autoUpdate, setAutoUpdate] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000
    });
    socketRef.current = socket;

    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('sensorUpdate', (data) => {
      setSensorData(data);
      setChartData(prev => [...prev, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        shockCount: data.activeShockCount,
        tilt: data.tilt
      }].slice(-30));
    });

    socket.on('historyUpdate', (data) => setHistoricalData(data));

    return () => socket.disconnect();
  }, []);

  function handleDummyUpdate() {
    const data = randomDummyData();
    setSensorData(data);
    setHistoricalData(prev => [...prev, { ...data, id: prev.length }].slice(-100));
    setChartData(prev => [...prev, {
      time: new Date(data.timestamp).toLocaleTimeString(),
      shockCount: data.activeShockCount,
      tilt: data.tilt
    }].slice(-30));
  }

  useEffect(() => {
    if (!autoUpdate) return;
    const interval = setInterval(handleDummyUpdate, 1000);
    return () => clearInterval(interval);
  }, [autoUpdate]);

  const { color, label } = STATUS_MAP[sensorData.status] || { color: '#6b7280', label: 'Unknown' };
  const dangerReadings = historicalData.filter(d => d.status === 'DANGER').length;
  const warnReadings   = historicalData.filter(d => d.status === 'WARNING' || d.status === 'HIGH_STRESS').length;

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <h1>🛣️ Road Instability Detection System</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="update-btn" onClick={() => setAutoUpdate(p => !p)}>
              {autoUpdate ? '⏸ Pause' : '▶ Resume'}
            </button>
            <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
              <span className="status-dot"></span>
              {connected ? 'Live' : 'Demo Mode'}
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard">
        {/* Status card */}
        <div className="card status-card" style={{ borderColor: color }}>
          <h2>Current Status</h2>
          <div className="status-indicator"
               style={{ backgroundColor: color, boxShadow: `0 0 24px ${color}90` }}>
            <div className="status-text">{label}</div>
            <div className="status-count">Active Sensors: {sensorData.activeShockCount}</div>
          </div>
        </div>

        {/* Sensor grid */}
        <div className="card">
          <h2>Sensor Status</h2>
          <div className="sensor-grid">
            {[1,2,3,4].map(n => (
              <div key={n} className={`sensor-box ${sensorData[`shock${n}`] ? 'active' : ''}`}>
                <div className="sensor-label">S{n}</div>
                <div className="sensor-status">{sensorData[`shock${n}`] ? 'ACTIVE' : 'NORMAL'}</div>
              </div>
            ))}
            <div className={`sensor-box tilt-sensor ${sensorData.tilt ? 'active' : ''}`}>
              <div className="sensor-label">TILT</div>
              <div className="sensor-status">{sensorData.tilt ? 'DETECTED' : 'NORMAL'}</div>
            </div>
          </div>
        </div>

        {/* Real-time chart */}
        <div className="card chart-card">
          <h2>Real-Time Monitoring</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9ca3af" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              <Legend />
              <Line type="monotone" dataKey="shockCount" stroke="#3b82f6" strokeWidth={2} name="Active Shocks" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="tilt"       stroke="#ef4444" strokeWidth={2} name="Tilt"          dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Statistics */}
        <div className="card stats-card">
          <h2>Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Total Readings</div>
              <div className="stat-value">{historicalData.length}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Danger Events</div>
              <div className="stat-value" style={{ color: '#ef4444' }}>{dangerReadings}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Warning Events</div>
              <div className="stat-value" style={{ color: '#fbbf24' }}>{warnReadings}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Last Update</div>
              <div className="stat-value stat-time">
                {new Date(sensorData.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>

        {/* Road visualisation */}
        <div className="card">
          <h2>Sensor Layout</h2>
          <div className="road-visualization">
            <div className="road-grid">
              <div className={`road-sensor top-left    ${sensorData.shock1 ? 'active' : ''}`}><span>S1</span></div>
              <div className={`road-sensor top-right   ${sensorData.shock2 ? 'active' : ''}`}><span>S2</span></div>
              <div className={`road-center              ${sensorData.tilt   ? 'tilted' : ''}`}><span>TILT</span></div>
              <div className={`road-sensor bottom-left  ${sensorData.shock3 ? 'active' : ''}`}><span>S3</span></div>
              <div className={`road-sensor bottom-right ${sensorData.shock4 ? 'active' : ''}`}><span>S4</span></div>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <p>Road Instability Detection System | Real-Time IoT Monitoring</p>
      </footer>
    </div>
  );
}

export default App;