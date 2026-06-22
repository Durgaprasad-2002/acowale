# Acowale Feedback App

A small feedback collection app with a public form and a live dashboard.

The frontend is built with Next.js and Tailwind CSS. The backend is an Express API using Prisma with PostgreSQL. New feedback is sent to the dashboard through Server-Sent Events, so the count and latest submissions update without refreshing the page.

## What It Does

- Collects feedback by category and comment
- Validates submissions before saving them
- Stores feedback in PostgreSQL through Prisma
- Shows total feedback and category distribution on the dashboard
- Supports search, category filtering, and pagination for submissions
- Streams new submissions to the dashboard in real time

## Backend Setup

The API runs on port `5001`.

1. Go to the backend folder.

```bash
cd backend
npm install
```

2. Create a PostgreSQL database named `acowale`.
3. Check `backend/.env` and update the connection string if your local Postgres user or password is different.

```env
PORT=5001
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/acowale?schema=public"
```

4. Generate Prisma Client and apply the migration.

```bash
npx prisma generate
npx prisma migrate dev
```

5. Start the API.

```bash
npm run start
```

Useful backend endpoints:

- `POST /api/feedback`
- `GET /api/feedback`
- `GET /api/feedback/analytics`
- `GET /api/feedback/stream`
- `GET /health`

## Frontend Setup

The web app runs on port `3000`.

```bash
cd frontend
npm install
npm run dev
```

Open:

- `http://localhost:3000` for the feedback form
- `http://localhost:3000/dashboard` for the dashboard
