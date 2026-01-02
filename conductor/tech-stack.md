# Technology Stack

## Frontend
- **Framework:** Next.js (App Router) for a robust, React-based web application structure.
- **Library:** React for building the user interface.
- **Language:** TypeScript (strict mode) for type-safety and better developer experience.
- **State Management:** Zustand for lightweight, scalable, and reactive state management (Auth and Task stores).
- **Styling:** Tailwind CSS for rapid UI development and utility-first styling.
- **Real-Time Communication:** WebSockets (Socket.io or native) for instant data synchronization.

## Backend
- **Framework:** Fastify for a high-performance, low-overhead Node.js web framework.
- **Language:** TypeScript for end-to-end type safety.
- **ORM:** Prisma for type-safe database access and migrations.
- **Database:** PostgreSQL as the primary relational database for persistent task storage.
- **Caching:** Redis for caching `GET /tasks` results and storing simple session metadata.
- **Real-Time Communication:** WebSockets integrated with Fastify for event-driven updates.

## Infrastructure
- **Containerization:** Docker for local development of PostgreSQL and Redis to ensure environment consistency.
- **Environment:** Node.js (LTS version).
