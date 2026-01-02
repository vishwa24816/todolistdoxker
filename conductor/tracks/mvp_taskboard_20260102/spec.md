# Specification: MVP Real-Time Collaborative Task Board

## Overview
This track covers the end-to-end implementation of the Real-Time Collaborative Task Board MVP. The system will allow users to manage tasks on a Kanban board with instant synchronization across clients.

## User Stories
- **Auth:** As a user, I can log in to my private dashboard.
- **CRUD:** As a user, I can create, edit, move, and delete tasks.
- **Real-Time:** As a user, I see changes made by others immediately.
- **Performance:** As a user, my actions feel instantaneous (optimistic UI).

## Technical Requirements
- **Frontend:** Next.js (App Router), Zustand (State), Tailwind (UI).
- **Backend:** Fastify (API), Prisma (ORM), PostgreSQL (DB).
- **Real-Time:** WebSockets for event broadcasting.
- **Caching:** Redis for `GET /tasks` speed and session metadata.
- **Validation:** Zod/JSON Schema for strict API validation.

## Acceptance Criteria
- [ ] Users can log in and receive a JWT.
- [ ] Protected routes require a valid JWT.
- [ ] Kanban board displays 3 columns: TODO, IN_PROGRESS, DONE.
- [ ] Drag-and-drop or status change updates the DB and Redis.
- [ ] WebSocket events are emitted on every mutation.
- [ ] Clients update their local Zustand store incrementally on WebSocket events.
- [ ] 100% test coverage for all new logic.
