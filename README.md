# MediSlot Clinic Appointment Booking System (ITUE301 - Set B)

A full-stack clinic appointment booking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)** featuring JWT authentication, role-based access control, in-memory caching (`node-cache`), and event-driven asynchronous reminders (`EventEmitter`).

## Folder Structure

```text
medislot-setB/
├── .env.example
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── utils/
│       └── cache.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── BookAppointmentPage.jsx
            ├── DoctorPanel.jsx
            ├── LoginPage.jsx
            └── MyAppointmentsPage.jsx
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB Community Server is running locally (default: `mongodb://127.0.0.1:27017`) or use a MongoDB Atlas connection string.
2. Set `MONGO_URI` in `backend/.env`.

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, and PORT
npm install
npm run seed    # Seeds 4 doctors (1 unavailable) + sample patient & doctor accounts
npm start       # Starts server via: node server.js
```
**Seeded Test Accounts (from `seed.js`):**
- **Doctor:** `doctor@medislot.com` / `Doctor@123` (`role: 'doctor'`)
- **Patient:** `patient@medislot.com` / `Patient@123` (`role: 'patient'`)

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev     # Starts Vite dev server (http://localhost:5173)
npm run build   # Production build (outputs chunk sizes)
```

---

## Task 2: Lazy Loading & Bundle Size Measurement

Run `npm run build` in `/frontend` before and after applying `React.lazy(() => import('./pages/DoctorPanel'))` and record the main JS bundle size from Vite's build output:

| Build Variant | Main JS Bundle Size (kB) | DoctorPanel Chunk Size (kB) |
| :--- | :--- | :--- |
| Before `React.lazy` (eager import) | `[Record kB]` | `N/A (bundled in main)` |
| After `React.lazy` + `Suspense` | `[Record kB]` | `[Record kB]` |

---

## Task 3: Richardson Maturity Model

This API reaches **Richardson Maturity Model Level 2**.
It exposes distinct, noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) rather than a single RPC endpoint, and uses standard HTTP methods (`GET`, `POST`, `PATCH`) paired with semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia links (Level 3).

---

## Task 5(b): Cache Response-Time Evidence (`GET /api/v1/doctors`)

Test `GET /api/v1/doctors` in Postman (first call after startup/invalidation is `X-Cache: MISS`, subsequent calls within 60s are `X-Cache: HIT`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | `[Record ms]` | `[Record ms]` |
| 2 | `[Record ms]` | `[Record ms]` |
| 3 | `[Record ms]` | `[Record ms]` |
| **Average** | `[Avg ms]` | `[Avg ms]` |

**Interpretation:** Cache hits bypass MongoDB network/query overhead by reading directly from RAM via `node-cache`, resulting in significantly lower and more consistent response latency than cache misses.

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 stateful instances breaks three assumptions of a single-process design:
1. **`node-cache` (Local Memory):** Each instance has an isolated cache, so `PATCH /api/v1/doctors/:id` on Instance A only invalidates Instance A's cache while Instances B and C serve stale doctor availability until their 60s TTL expires; replace with a shared distributed cache like **Redis**.
2. **In-process `EventEmitter`:** Events emitted on Instance A only trigger listeners inside Instance A's memory and are lost if the process crashes or restarts; replace with a durable external message broker/queue like **Redis Pub/Sub, BullMQ, or RabbitMQ** consumed by background worker processes.
3. **Slot-clash `findOne` check:** Two concurrent `POST /api/v1/appointments` requests on different instances can both read "no clash" simultaneously before either writes (TOCTOU race condition), double-booking the slot; enforce atomicity at the database layer using a **MongoDB unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or MongoDB transactions/distributed locks).
Moving cache, event state, and concurrency locks out of Node.js memory into shared external stores makes the Express instances truly **stateless**, allowing horizontal scaling behind a load balancer.
