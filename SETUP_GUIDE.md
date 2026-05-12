# 🛣️ Road Instability Detection System - Complete Setup Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Backend Setup](#backend-setup)
4. [Frontend Dashboard Setup](#frontend-dashboard-setup)
5. [Arduino Setup](#arduino-setup)
6. [Running the System](#running-the-system)
7. [Troubleshooting](#troubleshooting)

---

## 📦 Prerequisites

### Software Requirements:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **Arduino IDE** (v2.0+) - [Download](https://www.arduino.cc/en/software)
- **Git** (optional)

### Hardware Requirements:
- Arduino UNO R4 WiFi
- 4x Shock Sensors (SW-420)
- 1x Tilt Sensor (SW-520D)
- 1x RGB LED (Common Cathode)
- 1x Buzzer
- Resistors (220Ω for LED)
- Breadboard & Jumper Wires

---

## 📁 Project Structure

```
road-instability-detection/
│
├── arduino_wifi_code.ino          # Arduino code with WiFi
├── backend/
│   ├── server.js                  # Node.js server
│   └── package.json               # Backend dependencies
│
└── dashboard/
    ├── public/
    │   └── index.html             # HTML template
    ├── src/
    │   ├── App.js                 # Main React component
    │   ├── App.css                # Dashboard styles
    │   ├── index.js               # React entry point
    │   └── index.css              # Global styles
    └── package.json               # Frontend dependencies
```

---

## 🔧 Backend Setup

### Step 1: Navigate to Backend Folder
```bash
cd backend
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- `express` - Web server framework
- `socket.io` - Real-time communication
- `cors` - Cross-Origin Resource Sharing

### Step 3: Start the Server
```bash
npm start
```

**Expected Output:**
```
=================================
🚀 Server Running!
=================================
Local:   http://localhost:3000
Network: http://192.168.1.100:3000
=================================

📌 Update Arduino code with:
   serverIP = "192.168.1.100"
   serverPort = 3000
=================================
```

**⚠️ IMPORTANT:** Note the Network IP address (e.g., `192.168.1.100`) - you'll need it for Arduino!

---

## 🎨 Frontend Dashboard Setup

### Step 1: Navigate to Dashboard Folder
```bash
cd dashboard
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- `react` & `react-dom` - UI library
- `socket.io-client` - Real-time client
- `recharts` - Data visualization

### Step 3: Configure Server URL (if needed)

Open `dashboard/src/App.js` and update line 6:

```javascript
const SERVER_URL = 'http://192.168.1.100:3000'; // Use your server's IP
```

### Step 4: Start the Dashboard
```bash
npm start
```

The dashboard will open automatically at `http://localhost:3000` (or `http://localhost:3001` if 3000 is busy)

---

## 🔌 Arduino Setup

### Step 1: Open Arduino IDE
- Open `arduino_wifi_code.ino` in Arduino IDE

### Step 2: Install Required Libraries

Go to **Tools → Manage Libraries** and install:
- `WiFiS3` (should be pre-installed for UNO R4 WiFi)

### Step 3: Configure WiFi Credentials

Update these lines in the Arduino code:

```cpp
const char* ssid = "YOUR_WIFI_SSID";        // Your WiFi name
const char* password = "YOUR_WIFI_PASSWORD"; // Your WiFi password
```

### Step 4: Configure Server IP

Update this line with the IP address from your Node.js server:

```cpp
const char* serverIP = "192.168.1.100";  // Your laptop's IP
const int serverPort = 3000;
```

### Step 5: Upload to Arduino
1. Select **Board**: Arduino UNO R4 WiFi
2. Select correct **Port**
3. Click **Upload** ✅

---

## 🚀 Running the System

### Complete Startup Sequence:

1. **Start Backend Server** (Terminal 1)
   ```bash
   cd backend
   npm start
   ```
   Wait for: "🚀 Server Running!"

2. **Start Dashboard** (Terminal 2)
   ```bash
   cd dashboard
   npm start
   ```
   Wait for browser to open

3. **Upload Arduino Code**
   - Open Serial Monitor (9600 baud)
   - Should see: "WiFi Connected!" and "Data sent to server!"

4. **Verify Dashboard**
   - Dashboard should show "Connected" status
   - Sensor data should update every 500ms

---

## 🔍 How to Find Your Computer's IP Address

### Windows:
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter

### Mac/Linux:
```bash
ifconfig
```
Look for "inet" under your active network (usually `en0` or `wlan0`)

### Alternative (All OS):
1. Backend server prints it when starting
2. Look for the "Network:" line in terminal output

---

## 🎯 Testing the System

### Test 1: Stable Road
- **Action**: Leave all sensors inactive
- **Expected**: 
  - Status: "Road Stable" (Green)
  - No buzzer sound
  - Chart shows 0 active shocks

### Test 2: Warning State
- **Action**: Trigger 1-2 shock sensors
- **Expected**: 
  - Status: "Warning - Localized Vibration" (Yellow)
  - No buzzer sound
  - Chart shows 1-2 active shocks

### Test 3: High Stress
- **Action**: Trigger 3-4 shock sensors
- **Expected**: 
  - Status: "High Structural Stress" (Orange)
  - Slow buzzer beeps
  - Chart shows 3+ active shocks

### Test 4: Danger State
- **Action**: Trigger tilt sensor
- **Expected**: 
  - Status: "DANGER - Critical Instability" (Red)
  - Continuous buzzer
  - Dashboard shows tilt detection

---

## 🐛 Troubleshooting

### Problem: Arduino won't connect to WiFi

**Solutions:**
1. Check WiFi credentials (SSID and password)
2. Ensure 2.4GHz WiFi (UNO R4 doesn't support 5GHz)
3. Check WiFi signal strength
4. Restart Arduino

### Problem: Dashboard shows "Disconnected"

**Solutions:**
1. Verify backend server is running
2. Check SERVER_URL in `App.js` matches your server IP
3. Check firewall settings (allow port 3000)
4. Try using `localhost:3000` if both are on same machine

### Problem: Arduino connects but no data on dashboard

**Solutions:**
1. Check server IP in Arduino code matches backend IP
2. Verify port 3000 is not blocked by firewall
3. Check Serial Monitor for error messages
4. Restart both server and Arduino

### Problem: npm install fails

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Problem: Port 3000 already in use

**Solutions:**
```bash
# Find and kill process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

---

## 📊 Dashboard Features

### Real-Time Monitoring
- ✅ Live sensor status updates (500ms refresh)
- ✅ Color-coded status indicators
- ✅ Real-time charts showing vibration patterns
- ✅ Historical data tracking (last 100 readings)

### Visual Elements
- 🟢 **Green**: Road Stable
- 🟡 **Yellow**: Warning - Minor vibrations
- 🟠 **Orange**: High Stress - Multiple sensors active
- 🔴 **Red**: DANGER - Tilt detected

### Statistics Panel
- Total readings count
- Current shock sensor count
- Tilt status indicator
- Last update timestamp

### Sensor Layout View
- Visual representation of sensor placement
- Real-time activation highlighting
- Tilt sensor status

---

## 🔐 Security Notes

⚠️ **For Production:**
- Use environment variables for WiFi credentials
- Implement authentication for dashboard
- Use HTTPS for secure communication
- Add rate limiting to prevent abuse
- Implement proper error logging

---

## 🌐 Network Configuration

### Local Network Setup (Recommended for Demo):
```
Arduino (192.168.1.50)
    ↓ WiFi
Backend Server (192.168.1.100:3000)
    ↓ WebSocket
Dashboard (localhost:3001)
```

### Cloud Setup (For Production):
- Deploy backend to Heroku/AWS/DigitalOcean
- Use HTTPS and secure WebSocket (WSS)
- Configure CORS properly
- Use environment variables

---

## 📱 Future Enhancements

1. **Mobile App** - React Native version
2. **SMS Alerts** - Twilio integration
3. **Email Notifications** - NodeMailer
4. **GPS Integration** - Location tracking
5. **AI/ML Predictions** - Pattern recognition
6. **Cloud Storage** - Firebase/MongoDB
7. **Multi-Device Support** - Multiple Arduino units
8. **Historical Analytics** - Long-term trend analysis

---

## 📞 Support

If you encounter issues:
1. Check Serial Monitor for Arduino errors
2. Check browser console for dashboard errors
3. Check terminal for server errors
4. Verify all IP addresses and ports match
5. Ensure all devices are on the same network

---

## ✅ Quick Start Checklist

- [ ] Node.js installed
- [ ] Arduino IDE installed
- [ ] Backend dependencies installed (`npm install` in backend/)
- [ ] Frontend dependencies installed (`npm install` in dashboard/)
- [ ] WiFi credentials updated in Arduino code
- [ ] Server IP updated in Arduino code
- [ ] Backend server running
- [ ] Dashboard running
- [ ] Arduino code uploaded
- [ ] Arduino connected to WiFi
- [ ] Dashboard shows "Connected"
- [ ] Sensor data updating on dashboard

---

**🎉 You're all set! Your real-time road instability detection system is now operational!**
