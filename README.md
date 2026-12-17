
# MediQueue AI

Smart hospital triage and appointment system. A patient describes symptoms by voice or text, AI suggests an urgency level and the right department, the patient books a slot and tracks a live queue. Doctors see the most urgent patients first. Admins see analytics.

> Portfolio project. All data is dummy data. This is not medical advice. In an emergency call 108.

## Problem statement

- Long OPD lines and no idea when your turn will come
- Patients go to the wrong department and waste time and money
- First-come-first-serve queues leave urgent patients waiting
- Registering an account in an emergency wastes critical time

## Tech stack

- Frontend: React (Vite), React Router, plain CSS, Recharts, Axios, Socket.io-client
- Backend: Node.js, Express, JWT auth, role-based access control, Helmet, CORS, express-rate-limit
- Database: MongoDB Atlas with Mongoose
- Real-time: Socket.io
- AI: Gemini API
- Voice: Web Speech API

## Current status

- [x] Phase 1: project structure, models, auth (JWT), RBAC, seed script, hospital and doctor CRUD
- [ ] Phase 2: AI triage and emergency quick access
- [ ] Phase 3: booking and real-time queue
- [ ] Phase 4: reports, analytics, deployment

## Setup

1. Create a free MongoDB Atlas cluster and copy its connection string.
2. Backend:

```
cd server
npm install
```

Create a `.env` file in `server/` (see `.env.example`) and fill `MONGO_URI` and `JWT_SECRET`. Then:

```
npm run seed
npm run dev
```

The API runs on http://localhost:5000. Health check: http://localhost:5000/api/health

3. Frontend (in a new terminal):

```
cd client
npm install
npm run dev
```

The app runs on http://localhost:5173.

## Seed logins (dummy data)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@mediqueue.test | Admin@123 |
| Doctor | doctor1@mediqueue.test to doctor18@mediqueue.test | Doctor@123 |
| Patient | patient1@mediqueue.test to patient50@mediqueue.test | Patient@123 |

## API (Phase 1)

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| GET | /api/hospitals | Public |
| GET | /api/doctors?department=&hospitalId= | Public |
| POST, PUT, DELETE | /api/admin/hospitals | Admin only |
| POST, PUT, DELETE | /api/admin/doctors | Admin only |
