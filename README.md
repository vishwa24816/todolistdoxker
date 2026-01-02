# Real-Time Collaborative Task Board

A production-style task management system with real-time updates, caching, and a robust frontend architecture. This project was developed as a full-stack mini-project evaluation.

## 🚀 Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript (Strict), Zustand, Tailwind CSS, WebSockets (@fastify/websocket).
- **Backend:** Fastify, TypeScript, Prisma ORM, PostgreSQL, Redis.
- **Infrastructure:** Docker (PostgreSQL & Redis).

## 🛠️ Setup & Running

### 1. Prerequisites
- Node.js (v18+)
- Docker Desktop
- npm

### 2. Infrastructure
Start the database and cache using Docker Compose:
```bash
docker-compose up -d
```

### 3. Environment Configuration
Create a `.env` file in the root (or copy from `.env.example`):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/taskboard?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key"
NODE_ENV="development"
PORT=8080
```
*Note: Ensure the same `.env` is available in the `backend/` directory.*

### 4. Database Setup
Run the Prisma migrations to set up your schema:
```bash
# From the root directory
echo y | .\backend\node_modules\.bin\prisma migrate dev --schema=backend/prisma/schema.prisma
```

### 5. Start the Application
Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```

The app will be available at [http://127.0.0.1:3000](http://127.0.0.1:3000).

---

## ✅ Deliverables Met

### 1. Authentication (Minimal but Real)
- [x] JWT-based authentication.
- [x] Secure `POST /auth/login` and `POST /auth/signup` endpoints.
- [x] Protected frontend routes with automatic redirection for unauthenticated users.
- [x] Auth state managed globally via Zustand.

### 2. Kanban Board (Core Feature)
- [x] 3-column layout (To Do, In Progress, Done).
- [x] **Drag & Drop:** Robust implementation using `@dnd-kit` with dedicated drag handles.
- [x] **Optimistic UI:** Tasks move instantly; changes are persisted in the background.
- [x] Task IDs (UUID) and Correlation IDs shown on every card.

### 3. Real-Time Sync (Very Important)
- [x] WebSocket integration using `@fastify/websocket`.
- [x] Incremental updates: Zustand store updates based on individual events (`TASK_CREATED`, etc.).
- [x] No full page or list refetches on events.

### 4. Redis Usage
- [x] **Caching:** `GET /tasks` is cached with query-aware keys.
- [x] **Invalidation:** Cache is cleared on task mutation (create/update/delete).
- [x] **Resilience:** Non-blocking Redis operations with DB fallbacks ensure the app stays up if Redis is down.
- [x] **Session Metadata:** Stores "Last Seen" user data in Redis upon login.

### 5. Offline & Failure Handling
- [x] **Offline Detection:** Visual warning when the connection is lost.
- [x] **Action Queuing:** Create, Update, and Delete actions are queued locally while offline.
- [x] **Auto-Sync:** Actions automatically synchronize with the server when the connection is restored.

### 6. Backend API Requirements
- [x] Full CRUD operations for tasks.
- [x] Advanced querying: Pagination, Filtering (status/priority), and Sorting.
- [x] Input validation using `Zod`.
- [x] Centralized error handling for consistent JSON responses.

### 7. TypeScript Rules (Strict)
- [x] Zero usage of `any` in production code.
- [x] No `@ts-ignore` used.
- [x] Shared types leveraged between frontend and backend.

### 8. Bonus Features (Included)
- [x] **Dark Mode:** Seamless light/dark toggle with Tailwind 4 support.
- [x] **Correlation IDs:** Users can add custom reference IDs to tasks.
- [x] **Graceful Shutdown:** Server cleans up Prisma and Redis connections on exit.

---

## 🏗️ Architecture Explanation
The system uses a **Monorepo-lite** structure:
- `/shared`: Common TypeScript interfaces.
- `/backend`: Fastify server handling logic and state.
- `/frontend`: Next.js application with Zustand for high-performance state management.

Data flows through a **Single Source of Truth** (PostgreSQL), while Redis provides a performance layer for high-frequency reads. WebSockets ensure that all connected clients stay in sync without manual refreshes.