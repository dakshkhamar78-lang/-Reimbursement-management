# Reimbursement Management System (Prisma + PostgreSQL)

Parallel full-stack implementation using:

- Frontend: React + Vite + TailwindCSS (v4)
- Backend: Node.js + Express
- Database: PostgreSQL + Prisma ORM
- Auth: JWT

## Project Structure

- `backend/` - Express API + Prisma schema + seed
- `frontend/` - React UI with routed modules and API integration

## 1) Backend Setup

From [`rms-prisma/backend`](rms-prisma/backend):

1. Copy env template:
   - Copy [`backend/.env.example`](rms-prisma/backend/.env.example) to `backend/.env`
2. Update PostgreSQL URL and JWT secret.
3. Install deps (already installed if you followed generation steps).
4. Run migration:
   - `npm run prisma:migrate`
5. Generate Prisma client:
   - `npm run prisma:generate`
6. Seed sample data:
   - `npm run prisma:seed`
7. Start backend:
   - `npm run dev`

Default backend URL: `http://localhost:5001`

## 2) Frontend Setup

From [`rms-prisma/frontend`](rms-prisma/frontend):

1. Copy env template:
   - Copy [`frontend/.env.example`](rms-prisma/frontend/.env.example) to `frontend/.env`
2. Ensure `VITE_API_BASE_URL` points to backend (`http://localhost:5001/api`).
3. Start frontend:
   - `npm run dev`

Default frontend URL: `http://localhost:5173`

## Seeded Test Accounts

After running seed script [`backend/prisma/seed.js`](rms-prisma/backend/prisma/seed.js):

- `admin@acme.com / Password@123`
- `manager@acme.com / Password@123`
- `finance@acme.com / Password@123`
- `employee@acme.com / Password@123`

## Implemented API Modules

- Auth: [`/api/auth`](rms-prisma/backend/src/routes/auth.js)
- Users: [`/api/users`](rms-prisma/backend/src/routes/users.js)
- Expenses: [`/api/expenses`](rms-prisma/backend/src/routes/expenses.js)
- Approvals: [`/api/approvals`](rms-prisma/backend/src/routes/approvals.js)
- Workflows/Rules: [`/api/workflows`](rms-prisma/backend/src/routes/workflows.js)
- Analytics: [`/api/analytics`](rms-prisma/backend/src/routes/analytics.js)

## Notes

- Approval comments are mandatory for approve/reject endpoints.
- Rule engine supports percentage/specific/hybrid evaluation.
- Expense records store original + converted company currency values.
- Receipt upload endpoint stores metadata and basic OCR placeholder fields.

