// ======================================
// ROAD INSTABILITY DETECTION SYSTEM
// Arduino UNO R4 WiFi + Real-Time Dashboard
// ======================================

#include <WiFiS3.h>

// // ---------- WiFi CREDENTIALS ----------
const char* ssid = "Sneha";    // Replace with your WiFi name
const char* password = "Sneha@1412"; // Replace with your WiFi password

// const char* ssid = "Sinchana's iPhone";        // Replace with your WiFi name
// const char* password = "1234567890"; 

// const char* ssid = "Shrujana's iPhone";        // Replace with your WiFi name
// const char* password = "Shruja2005"; 

// ---------- SERVER CONFIG ----------
const char* serverIP = "10.142.168.1"; 
// const char* serverIP = "192.168.56.1"; 
// Replace with your laptop's IP
const int serverPort = 3000 ;

WiFiClient client;

// ---------- SENSOR PINS ----------
const int shock1 = 2;
const int shock2 = 3;
const int shock3 = 4;
const int shock4 = 5;
const int tiltPin = 6;

// ---------- RGB LED PINS ----------
const int redPin   = 9;
const int greenPin = 10;
const int bluePin  = 11;

// ---------- BUZZER ----------
const int buzzerPin = 8;

// ---------- VARIABLES ----------
int activeShockCount = 0;
String currentStatus = "STABLE";

void setup() {
  // Shock Sensors
  pinMode(shock1, INPUT);
  pinMode(shock2, INPUT);
  pinMode(shock3, INPUT);
  pinMode(shock4, INPUT);
  
  // Tilt Sensor
  pinMode(tiltPin, INPUT);
  
  // RGB LED
  pinMode(redPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
  pinMode(bluePin, OUTPUT);
  
  // Buzzer
  pinMode(buzzerPin, OUTPUT);
  
  // Serial Monitor
  Serial.begin(9600);
  delay(1000);
  
  // Connect to WiFi
  connectWiFi();
  
  // Initial State
  setColor(0, 255, 0);
  Serial.println("SYSTEM INITIALIZED");
}

void loop() {
  // Reset count
  activeShockCount = 0;
  
  // Read Shock Sensors
  if (digitalRead(shock1) == LOW) activeShockCount++;
  if (digitalRead(shock2) == LOW) activeShockCount++;
  if (digitalRead(shock3) == LOW) activeShockCount++;
  if (digitalRead(shock4) == LOW) activeShockCount++;
  
  // Read Tilt Sensor
  int tiltState = digitalRead(tiltPin);
  
  // Individual sensor states
  int s1 = (digitalRead(shock1) == LOW) ? 1 : 0;
  int s2 = (digitalRead(shock2) == LOW) ? 1 : 0;
  int s3 = (digitalRead(shock3) == LOW) ? 1 : 0;
  int s4 = (digitalRead(shock4) == LOW) ? 1 : 0;
  int tilt = (tiltState == LOW) ? 1 : 0;
  
  // ---------- DISPLAY SENSOR STATUS ----------
  Serial.print("Active Shock Sensors: ");
  Serial.print(activeShockCount);
  Serial.print(" | Tilt: ");
  if (tiltState == LOW)
    Serial.println("DETECTED");
  else
    Serial.println("NORMAL");
  
  // ======================================
  // CONDITION 1 : STABLE
  // ======================================
  if (activeShockCount == 0 && tiltState == HIGH) {
    currentStatus = "STABLE";
    Serial.println("STATUS: ROAD STABLE");
    setColor(0, 255, 0);
    digitalWrite(buzzerPin, LOW);
  }
  
  // ======================================
  // CONDITION 2 : WARNING
  // ======================================
  else if ((activeShockCount >= 1 && activeShockCount <= 2) && tiltState == HIGH) {
    currentStatus = "WARNING";
    Serial.println("STATUS: WARNING - LOCALIZED VIBRATION");
    setColor(255, 255, 0);
    digitalWrite(buzzerPin, LOW);
  }
  
  // ======================================
  // CONDITION 3 : HIGH STRESS
  // ======================================
  else if ((activeShockCount >= 3) && tiltState == HIGH) {
    currentStatus = "HIGH_STRESS";
    Serial.println("STATUS: HIGH STRUCTURAL STRESS");
    setColor(255, 80, 0);
    digitalWrite(buzzerPin, HIGH);
    delay(200);
    digitalWrite(buzzerPin, LOW);
  }
  
  // ======================================
  // CONDITION 4 : DANGER
  // ======================================
  if (tiltState == LOW) {
    currentStatus = "DANGER";
    Serial.println("STATUS: DANGER - CRITICAL INSTABILITY");
    setColor(255, 0, 0);
    digitalWrite(buzzerPin, HIGH);
  }
  
  // Send data to server
  sendDataToServer(s1, s2, s3, s4, tilt, activeShockCount, currentStatus);
  
  Serial.println("--------------------------------");
  delay(500);
}

// ======================================
// WiFi CONNECTION
// ======================================
void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi Connection Failed!");
  }
}

// ======================================
// SEND DATA TO SERVER
// ======================================
void sendDataToServer(int s1, int s2, int s3, int s4, int tilt, int activeCount, String status) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected!");
    return;
  }
  
  if (client.connect(serverIP, serverPort)) {
    // Build JSON data
    String jsonData = "{";
    jsonData += "\"shock1\":" + String(s1) + ",";
    jsonData += "\"shock2\":" + String(s2) + ",";
    jsonData += "\"shock3\":" + String(s3) + ",";
    jsonData += "\"shock4\":" + String(s4) + ",";
    jsonData += "\"tilt\":" + String(tilt) + ",";
    jsonData += "\"activeShockCount\":" + String(activeCount) + ",";
    jsonData += "\"status\":\"" + status + "\",";
    jsonData += "\"timestamp\":" + String(millis());
    jsonData += "}";
    
    // Send HTTP POST request
    client.println("POST /api/sensor-data HTTP/1.1");
    client.print("Host: ");
    client.println(serverIP);
    client.println("Content-Type: application/json");
    client.print("Content-Length: ");
    client.println(jsonData.length());
    client.println("Connection: close");
    client.println();
    client.println(jsonData);
    
    Serial.println("Data sent to server!");
    
    client.stop();
  } else {
    Serial.println("Connection to server failed!");
  }
}

// ======================================
// RGB LED FUNCTION
// ======================================
void setColor(int red, int green, int blue) {
  analogWrite(redPin, red);
  analogWrite(greenPin, green);
  analogWrite(bluePin, blue);
}
