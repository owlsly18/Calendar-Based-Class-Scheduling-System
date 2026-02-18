# ClassSync — Calendar-Based Class Scheduling System

A production-ready MERN + TypeScript class scheduling platform with recurring schedule support, conflict detection, Redis caching, and a FullCalendar-powered dashboard.

---

## Project Structure

```
plexbit/
├── backend/          # Node.js + Express + TypeScript API
└── frontend/         # React + Vite + TypeScript SPA
```

---

## Tech Stack

| Layer    | Technologies                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| Backend  | Node.js, Express, TypeScript, MongoDB (Mongoose), Redis (ioredis), Zod, Winston                              |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, Shadcn UI, FullCalendar, React Hook Form, TanStack Query v5, Axios |

---

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or cloud)

---

## Backend Setup

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, Redis URL, and JWT secret

# Development (with hot reload)
npm run dev

# Production build
npm run build
npm start

# Seed sample data
npx ts-node src/seeds/seed.ts
```

### Backend Environment Variables (`.env`)

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/class_scheduling
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
LOG_LEVEL=info
```

---

## Frontend Setup

```bash
cd frontend
npm install

# Copy and configure environment
cp .env.example .env

# Development
npm run dev

# Production build
npm run build
npm run preview
```

### Frontend Environment Variables (`.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## API Reference

All responses follow a strict format:

**Success:**

```json
{
  "title": "Success",
  "message": "Operation successful",
  "data": {}
}
```

**Paginated:**

```json
{
  "title": "Success",
  "message": "...",
  "data": [],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 12,
    "totalPages": 5
  }
}
```

**Error:**

```json
{
  "title": "Validation Error",
  "message": "Invalid input data. Please check the errors below.",
  "errors": [{ "field": "email", "message": "Invalid email address" }]
}
```

### Instructors

| Method | Endpoint                  | Description                                    |
| ------ | ------------------------- | ---------------------------------------------- |
| GET    | `/api/v1/instructors`     | List all (supports `?page=1&limit=10&search=`) |
| GET    | `/api/v1/instructors/:id` | Get by ID                                      |
| POST   | `/api/v1/instructors`     | Create instructor                              |
| PATCH  | `/api/v1/instructors/:id` | Update instructor                              |
| DELETE | `/api/v1/instructors/:id` | Delete instructor                              |

**Create Instructor body:**

```json
{
  "name": "Dr. Jane Smith",
  "email": "jane@example.com",
  "phone": "+1 234 567 8900",
  "specialization": "Mathematics",
  "bio": "10 years of teaching experience",
  "isActive": true
}
```

### Rooms

| Method | Endpoint            | Description                                    |
| ------ | ------------------- | ---------------------------------------------- |
| GET    | `/api/v1/rooms`     | List all (supports `?page=1&limit=10&search=`) |
| GET    | `/api/v1/rooms/:id` | Get by ID                                      |
| POST   | `/api/v1/rooms`     | Create room                                    |
| PATCH  | `/api/v1/rooms/:id` | Update room                                    |
| DELETE | `/api/v1/rooms/:id` | Delete room                                    |

**Create Room body:**

```json
{
  "name": "Room A101",
  "capacity": 30,
  "location": "Building A, Floor 1",
  "facilities": ["Projector", "Whiteboard", "AC"],
  "isActive": true
}
```

### Class Schedules

| Method | Endpoint                        | Description                            |
| ------ | ------------------------------- | -------------------------------------- |
| GET    | `/api/v1/schedules`             | List all schedules (paginated)         |
| GET    | `/api/v1/schedules/occurrences` | Get generated occurrences for calendar |
| GET    | `/api/v1/schedules/:id`         | Get schedule by ID                     |
| POST   | `/api/v1/schedules`             | Create schedule                        |
| PATCH  | `/api/v1/schedules/:id`         | Update schedule                        |
| DELETE | `/api/v1/schedules/:id`         | Delete schedule (soft delete)          |

**Get Occurrences query params:**

```
GET /api/v1/schedules/occurrences?startDate=2025-01-01&endDate=2025-01-31
```

**Create Schedule body examples:**

_One-time class:_

```json
{
  "title": "Intro to Algebra",
  "instructor": "<instructorId>",
  "room": "<roomId>",
  "color": "#6366f1",
  "recurrenceRule": {
    "type": "none",
    "startDate": "2025-02-15",
    "timeSlots": [{ "startTime": "09:00", "endTime": "10:30" }]
  }
}
```

_Weekly class (Mon + Wed):_

```json
{
  "title": "Advanced Physics",
  "instructor": "<instructorId>",
  "room": "<roomId>",
  "color": "#10b981",
  "recurrenceRule": {
    "type": "weekly",
    "startDate": "2025-01-06",
    "endDate": "2025-06-30",
    "weekDays": ["monday", "wednesday"],
    "timeSlots": [{ "startTime": "14:00", "endTime": "15:30" }]
  }
}
```

_Daily class with multiple slots:_

```json
{
  "title": "Morning Yoga",
  "color": "#f59e0b",
  "recurrenceRule": {
    "type": "daily",
    "interval": 1,
    "startDate": "2025-01-01",
    "endDate": "2025-03-31",
    "timeSlots": [
      { "startTime": "06:00", "endTime": "07:00" },
      { "startTime": "08:00", "endTime": "09:00" }
    ]
  }
}
```

_Monthly class (1st and 15th):_

```json
{
  "title": "Monthly Review",
  "color": "#8b5cf6",
  "recurrenceRule": {
    "type": "monthly",
    "startDate": "2025-01-01",
    "endDate": "2025-12-31",
    "monthDays": [1, 15],
    "timeSlots": [{ "startTime": "10:00", "endTime": "11:00" }]
  }
}
```

---

## Scheduling Logic

### Recurrence Types

| Type      | Description                       | Required Fields                       |
| --------- | --------------------------------- | ------------------------------------- |
| `none`    | Single one-time occurrence        | `startDate`, `timeSlots`              |
| `daily`   | Repeats every N days              | `startDate`, `interval`, `timeSlots`  |
| `weekly`  | Repeats on specific weekdays      | `startDate`, `weekDays`, `timeSlots`  |
| `monthly` | Repeats on specific days of month | `startDate`, `monthDays`, `timeSlots` |
| `custom`  | Any combination of weekdays       | `startDate`, `weekDays`, `timeSlots`  |

### Occurrence Generation

Occurrences are **never stored in the database**. They are generated dynamically by `generateOccurrences()` in `backend/src/utils/recurrence.util.ts` on every calendar query.

The function iterates day-by-day over the requested date range and:

1. For `none`: generates exactly one occurrence on `startDate`
2. For `daily`: generates an occurrence every `interval` days
3. For `weekly` / `custom`: generates occurrences on matching weekdays
4. For `monthly`: generates occurrences on matching days of month

Each `TimeSlot` in a rule generates a **separate occurrence** for that day, allowing multi-session days.

### Conflict Detection

When creating or updating a schedule, the API checks for conflicts:

1. Generates all occurrences for the new/updated schedule
2. Queries the DB for all active schedules sharing the same instructor OR room
3. Generates their occurrences for the overlapping date range
4. Checks each pair for time overlap: `newStart < existEnd && newEnd > existStart`

If any conflict is found, a `409 Conflict` error is returned with the details.

---

## Redis Caching

### Strategy

- **On Read (GET)**: Check Redis first → if hit, return cached data → if miss, query MongoDB → store result in Redis
- **On Write (POST/PATCH/DELETE)**: Invalidate all related cache keys using pattern matching

### Cache Keys

```
instructors:list:{page}:{limit}:{search}   → paginated instructor lists
instructors:id:{id}                         → individual instructor
rooms:list:{page}:{limit}:{search}          → paginated room lists
rooms:id:{id}                               → individual room
schedules:list:{page}:{limit}:{search}      → paginated schedule lists
schedules:id:{id}                           → individual schedule
occurrences:{startDate}:{endDate}           → generated occurrences for calendar
```

### TTLs

| Entity      | TTL        |
| ----------- | ---------- |
| Schedules   | 5 minutes  |
| Instructors | 10 minutes |
| Rooms       | 10 minutes |

### Invalidation

Pattern-based deletion (`KEYS pattern` + `DEL`) ensures all paginated variants are cleared when a resource changes. For example, creating a new instructor deletes all keys matching `instructors:*`.

---

## Architecture Overview

```
backend/src/
├── config/          # DB, Redis, Logger setup
├── models/          # Mongoose schemas
├── validators/      # Zod validation schemas
├── middlewares/     # validate, auth, error handlers
├── utils/           # response, cache, recurrence helpers
├── services/        # Business logic layer
├── controllers/     # Request/response handlers
├── routes/          # Express routers
├── seeds/           # Sample data seeder
├── app.ts           # Express application setup
└── server.ts        # Server entry point

frontend/src/
├── api/             # Axios API wrappers
├── components/      # Reusable UI components
│   ├── layout/      # Sidebar, Header, Layout
│   ├── modals/      # Form and confirm dialogs
│   └── ui/          # Shadcn-style primitives
├── lib/             # Utilities and Zod schemas
├── pages/           # Dashboard, Instructors, Rooms, Schedules
├── types/           # TypeScript interfaces
├── App.tsx          # Router configuration
└── main.tsx         # App entry point
```

---

## Health Check

```
GET /health
→ 200 { "status": "ok", "timestamp": "...", "environment": "development" }
```
