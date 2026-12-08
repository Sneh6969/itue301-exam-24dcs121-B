# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301: Advanced Web Development Frameworks (Open-Book Practical Examination — Set B)  
**Student Roll No:** 24DCS121 | **Batch:** B  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## Project Structure

```text
├── backend/       # Express.js REST API, Mongoose schemas, middleware, caching & EventEmitter
├── frontend/      # React (Vite) SPA with routing, AuthContext, AppointmentCard & lazy DoctorPanel
├── .env.example   # Sample environment variables for backend and frontend
└── README.md      # Setup steps, Richardson level, bundle/cache measurements & scaling analysis
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Create a MongoDB Atlas cluster (or run MongoDB locally) and allow network access (`0.0.0.0/0` or your current IP).
2. Copy `backend/.env.example` to `backend/.env` and fill in your values:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority
   JWT_SECRET=your_strong_secret_key
   ```
3. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

### 2. Backend Setup & Run
```bash
cd backend
npm install
node seed.js       # Seeds 4 doctors (1 unavailable) + demo patient & doctor accounts
npm start          # Or: node server.js (starts API on http://localhost:5000)
```
**Seeded Demo Accounts:**
- **Patient:** `patient@medislot.com` / `Patient@123`
- **Doctor:** `doctor@medislot.com` / `Doctor@123`

### 3. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev        # Starts Vite dev server on http://localhost:5173
npm run build      # Builds production bundle into frontend/dist
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user, return 1h JWT `{ id, role }` |
| `GET` | `/api/v1/doctors` | Public | List doctors with 60s `node-cache` (`X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate, prevent slot clashes (409), compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first, populated) |
| `GET` | `/api/v1/appointments` | Doctor | List clinic appointments for Doctor Panel |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel `booked` appointment (403 if not owner, 400 if not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Forward-only transition (`booked → checked-in → in-consultation → completed`) |

---

## Richardson Maturity Model (Task 3)

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
The API models domain resources using plural, noun-based URIs (`/api/v1/doctors`, `/api/v1/appointments`) and applies semantically appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links in JSON payloads, so it sits at Level 2 rather than Level 3.

---

## Lazy Loading Bundle-Size Comparison (Task 2)

Measured from `npm run build` (`vite v5.4.21`) before and after splitting `DoctorPanel` with `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Lazy Chunk (`DoctorPanel-*.js`) |
| :--- | :--- | :--- | :--- |
| **Before Lazy Loading** (static import) | `188.94 kB` | `60.00 kB` | None (`0 kB` — bundled in main) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `186.09 kB` | `59.78 kB` | `4.05 kB` (gzip: `1.68 kB`) |

---

## In-Memory Caching Response-Time Evidence (Task 5b)

Measured for `GET /api/v1/doctors` across 3 cache-miss cycles (after cold start and `PATCH /api/v1/doctors/:id` invalidations) and 3 subsequent cache-hit requests:

| Run | `X-Cache: MISS` (Client / Server) | `X-Cache: HIT` (Client / Server) |
| :--- | :--- | :--- |
| Run 1 | `53.58 ms` (`48.27 ms`) | `14.05 ms` (`0.58 ms`) |
| Run 2 | `116.53 ms` (`101.56 ms`) | `7.72 ms` (`0.48 ms`) |
| Run 3 | `85.41 ms` (`84.39 ms`) | `9.50 ms` (`0.36 ms`) |
| **Average** | **`85.18 ms`** (**`78.07 ms`** server) | **`10.42 ms`** (**`0.47 ms`** server) |

**Interpretation:** Serving the doctor list from `node-cache` eliminates the MongoDB Atlas network round-trip and query execution, cutting average end-to-end response time by ~88% (and server processing time from `78.07 ms` down to `0.47 ms`).

---

## Event-Driven Non-Blocking Log Evidence (Task 5c)

`POST /api/v1/appointments` responds `201` immediately after persisting to MongoDB while `reminderListener.js` completes its simulated 2-second SMS delay asynchronously in the background:

```text
[REMINDER] start 2026-12-08T09:01:52.359Z | Appointment: MS512175191 | Doctor: Dr. Aarav Mehta | Slot: 2026-12-09 10:00
[POST] [/api/v1/appointments] [201] [426.72 ms]
[REMINDER] done 2026-12-08T09:01:54.374Z | SMS reminder sent for MS512175191
```

---

## Scaling Analysis — 3 Instances Behind a Load Balancer (Task 5d)

Running 3 Express instances behind a load balancer breaks our single-process state assumptions: (1) **`node-cache`** lives in each instance's private memory, so `PATCH /doctors/:id` on Instance A only invalidates Instance A's cache while Instances B and C continue serving stale doctor availability—replace it with a shared **Redis** cache; (2) an in-process **`EventEmitter`** cannot survive an instance crash and offers no cross-process retry or backpressure—replace it with a durable **message queue / broker** (e.g., RabbitMQ, BullMQ on Redis, or SQS); (3) the **`findOne` + `create`** slot-clash check has a race condition when two patients hit different instances simultaneously (both read "free" before either writes)—enforce atomicity at the shared database layer using a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'` (or a distributed lock/transaction). True **stateless service design** requires keeping all shared cache, queue, and concurrency state external to the Node.js application process so any instance can handle any request identically.
