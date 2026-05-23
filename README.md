# ◈ SmartQueue — Java Spring Boot + React Full Stack

> A production-ready, real-time queue management system built for your resume and GitHub.

[![Java](https://img.shields.io/badge/Java-17-orange)](https://adoptium.net)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green)](https://spring.io)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0-darkgreen)](https://mongodb.com)
[![WebSocket](https://img.shields.io/badge/WebSocket-STOMP-purple)]()

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Backend     | Java 17 + Spring Boot 3.2           |
| Database    | MongoDB + Spring Data                |
| Real-time   | WebSocket (STOMP over SockJS)        |
| Frontend    | React 18 + Vite + Tailwind CSS       |
| Auth        | PIN-based staff authentication       |
| Algorithm   | Adaptive Re-Entry (Weighted Scoring) |

---

## Project Structure

```
smartqueue-java/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/smartqueue/
│       ├── SmartQueueApplication.java
│       ├── config/
│       │   ├── DataSeeder.java          ← Auto seed sample data
│       │   ├── SecurityConfig.java      ← CORS + Security
│       │   └── WebSocketConfig.java     ← STOMP WebSocket
│       ├── controller/
│       │   ├── AuthController.java      ← Staff PIN login
│       │   └── QueueController.java     ← All REST endpoints
│       ├── dto/
│       │   └── QueueDTOs.java           ← Request/Response objects
│       ├── model/
│       │   ├── QueueEntry.java          ← Queue entry + re-entry fields
│       │   └── ServiceCounter.java      ← Service counters
│       ├── repository/
│       │   ├── QueueEntryRepository.java
│       │   └── ServiceCounterRepository.java
│       ├── service/
│       │   ├── AdaptiveReEntryAlgorithm.java  ← THE ALGORITHM
│       │   └── QueueService.java              ← Business logic
│       └── websocket/
│           └── WebSocketController.java
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx                    ← Router
│       ├── main.jsx
│       ├── index.css
│       ├── context/
│       │   └── QueueContext.jsx       ← Global state
│       ├── hooks/
│       │   └── useWebSocket.js        ← STOMP WebSocket hook
│       ├── services/
│       │   └── api.js                 ← Axios API client
│       ├── components/
│       │   ├── common/
│       │   │   ├── Header.jsx
│       │   │   └── MissedAlert.jsx    ← Auto no-show popup
│       │   ├── customer/
│       │   │   ├── JoinForm.jsx       ← Join queue form
│       │   │   ├── TokenStatus.jsx    ← Live position tracker
│       │   │   └── RejoinSection.jsx  ← Re-entry form
│       │   └── admin/
│       │       ├── QueueList.jsx      ← Live queue table
│       │       ├── CustomerDetail.jsx ← Customer actions panel
│       │       └── WalkInForm.jsx     ← Add walk-in
│       └── pages/
│           ├── CustomerPage.jsx       ← http://localhost:3000
│           ├── StaffLogin.jsx         ← http://localhost:3000/staff/login
│           └── StaffPanel.jsx         ← http://localhost:3000/staff/panel
│
└── database/
    └── seed.js
```

---

## How to Run

### Prerequisites

| Tool      | Version | Download |
|-----------|---------|----------|
| Java JDK  | 17+     | https://adoptium.net |
| Maven     | 3.8+    | https://maven.apache.org |
| Node.js   | 18+     | https://nodejs.org |
| MongoDB   | 6.0+    | https://mongodb.com/try/download/community |

---

### Step 1 — Start MongoDB

```bash
# Mac
brew services start mongodb-community

# Windows — starts automatically after install

# Linux
sudo systemctl start mongod
```

### Step 2 — Start Backend

```bash
cd smartqueue-java/backend
mvn spring-boot:run
```

Wait for:
```
SmartQueue Backend is running!
API → http://localhost:8080/api
```

### Step 3 — Start Frontend

```bash
cd smartqueue-java/frontend
npm install
npm run dev
```

Visit:
```
Customer Portal  →  http://localhost:3000
Staff Login      →  http://localhost:3000/staff/login
Staff Panel      →  http://localhost:3000/staff/panel  (PIN: 1234)
```

---

## API Reference

### Public Endpoints (customers)

| Method | Endpoint                   | Description              |
|--------|----------------------------|--------------------------|
| POST   | `/api/queue/join`          | Join the queue           |
| POST   | `/api/queue/rejoin/:token` | Re-join (Algorithm)      |
| GET    | `/api/queue/token/:token`  | Get entry by token       |
| GET    | `/api/queue/stats`         | Live statistics          |
| POST   | `/api/auth/login`          | Staff PIN login          |

### Staff-Only Endpoints

| Method | Endpoint                        | Description          |
|--------|---------------------------------|----------------------|
| GET    | `/api/queue/active`             | All active entries   |
| POST   | `/api/queue/call-next`          | Call next customer   |
| PATCH  | `/api/queue/:id/start-serving`  | Start serving        |
| PATCH  | `/api/queue/:id/complete`       | Complete service     |
| PATCH  | `/api/queue/:id/cancel`         | Cancel ticket        |
| PATCH  | `/api/queue/:id/no-show`        | Mark no-show         |
| PATCH  | `/api/queue/:id/priority`       | Update priority      |

### WebSocket (STOMP)

| Topic                    | Direction        | Description                  |
|--------------------------|------------------|------------------------------|
| `/topic/queue-updates`   | Server → All     | Full queue + stats broadcast  |
| `/topic/stats`           | Server → All     | Stats-only broadcast          |
| `/topic/queue/{token}`   | Server → Customer| Personal notifications        |
| `/app/queue-update-request` | Client → Server | Request refresh             |

---

## Key Features

### 1. Adaptive Re-Entry Algorithm
When a no-show customer rejoins:
```
score = 0.45×(1-waitCredit) + 0.40×decayFactor + 0.15×penaltyFactor
position = 1 + floor(score × queueSize)
```
- **Wait Credit (45%)** — rewards original waiting time
- **Time Decay (40%)** — rewards quick return
- **Penalty (15%)** — penalises repeat no-shows

### 2. Auto No-Show Timer
After a customer is called, if they don't arrive in **10 seconds**:
- Automatically marked `NO_SHOW`
- Real-time `MISSED` notification sent to their browser
- Full-screen popup appears with one-click rejoin

### 3. Staff PIN Protection
- `/staff/panel` requires PIN authentication
- Default PIN: `1234` (change in `application.properties`)
- All staff API routes validate `x-staff-token` header

### 4. Service Types
- 🚨 Emergency Doctor Visit → Auto-set to URGENT priority
- 🩺 Normal Doctor Visit
- 💳 Billing & Payments
- ⭐ Premium Service

---

## Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
# Staff PIN
app.staff.pin=1234

# Auto no-show timer (seconds)
app.queue.noshow-timeout-seconds=10

# Grace window for re-entry algorithm (minutes)
app.queue.grace-window-minutes=10

# Average service time per person (minutes)
app.queue.avg-service-minutes=5
```

---

## For Resume / GitHub

**Project Title:** Smart Queue Management System

**Description:**
> A full-stack real-time queue management system with automatic no-show detection, a custom Adaptive Re-Entry Algorithm using Weighted Scoring to fairly reinsert missed customers, PIN-protected staff dashboard, and live WebSocket updates. Built with Java Spring Boot, MongoDB, React 18, and STOMP WebSockets.

**Key Technical Points to Mention:**
- Implemented Weighted Scoring Algorithm with 3-factor scoring (Wait Credit, Time Decay, Penalty)
- Real-time bidirectional communication using WebSocket (STOMP protocol)
- Auto no-show detection using Spring @Scheduled with 1-second polling
- Protected staff routes using token-based authentication
- React Context API for global state management
- RESTful API design with proper HTTP status codes
