# 🎓 MIT Mysuru Placements Platform

A full-stack, AI-powered placement management platform built for Maharaja Institute of Technology (MIT) Mysuru. It connects students, academic administrators, and corporate recruiters into a single workflow — from resume parsing to job offers.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Express](https://img.shields.io/badge/Express-4.x-000000)
![Vite](https://img.shields.io/badge/Vite-6-646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4)

---

## Features

### Students
- **AI Resume Parsing (ATS)** — Upload a PDF resume and get an instant ATS score, missing keyword analysis, and actionable feedback powered by Google Gemini.
- **Mock Interview Bot** — Real-time AI-driven technical interviews with dynamic questions based on your resume and a final performance score.
- **Application Tracker** — Track applied jobs, interview schedules, and offer letters.
- **Mentorship & Networking** — Connect with alumni mentors and browse the alumni directory.

### Academic Administrators
- **Bulk Student Onboarding** — Upload an Excel spreadsheet to generate accounts and email credentials to students via SMTP.
- **Department & Batch Management** — Organize students by passing year and department.
- **Engagement Reports** — View analytics on student activity, placement rates, and outreach.
- **Governance & Approvals** — Review recruiter profiles before they can post jobs.

### Corporate Recruiters
- **Talent Marketplace** — Post job descriptions with CGPA and branch filters, and manage incoming applications.
- **Campus Events** — Schedule pre-placement talks and seminars broadcast to student dashboards.

### Platform-Wide
- **Real-time Messaging** — WebSocket-powered chat between users.
- **Push Notifications** — Web Push (VAPID) for instant alerts.
- **Responsive UI** — Mobile-first glassmorphism design with dark theme.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 6, Tailwind CSS 4, React Router 7, Recharts, Lucide Icons, Motion |
| Backend | Node.js, Express 4, TypeScript, WebSocket (ws) |
| Database | PostgreSQL via Supabase (production) / In-memory repositories (development) |
| AI | Google Gemini (`gemini-2.5-flash`) |
| Auth | JWT (httpOnly cookies) with Supabase fallback |
| Email | Nodemailer (Gmail SMTP) |
| File Handling | Multer (uploads), pdf-parse (resume extraction), xlsx (bulk import) |
| Security | Helmet, CORS, express-rate-limit, bcryptjs |

---

## Project Structure

```
├── server.ts                 # Entry point — boots Express + Vite
├── server/
│   ├── app/
│   │   ├── controllers/      # Route handlers (auth, profile, events, etc.)
│   │   ├── services/         # Business logic layer
│   │   ├── models/           # Repository pattern (in-memory + Postgres)
│   │   ├── middleware/       # Auth, error handling, validation
│   │   ├── routes/           # Express route definitions
│   │   ├── types/            # Domain types and Express extensions
│   │   ├── utils/            # ID generation, time helpers
│   │   └── validation/       # Request validators
│   ├── auth.ts               # JWT authentication helpers
│   ├── db.ts                 # SQLite connection (legacy)
│   ├── gemini.ts             # Google Gemini AI integration
│   ├── pg.ts                 # PostgreSQL initialization
│   └── routes.ts             # Legacy route definitions
├── src/
│   ├── App.tsx               # React app with routing
│   ├── pages/                # Page components (Dashboard, Login, etc.)
│   ├── components/           # Shared UI components
│   ├── context/              # Auth and Toast context providers
│   ├── lib/                  # API client, hooks, utilities
│   ├── services/             # Client-side Gemini service
│   └── types/                # Frontend type definitions
├── public/                   # Static assets and service worker
├── uploads/                  # User-uploaded files (resumes)
└── vite.config.ts            # Vite + Tailwind configuration
```

---

## Getting Started

### Prerequisites

- **Node.js 18+**
- **npm** (comes with Node.js)

### Installation

```bash
git clone https://github.com/your-username/MIT-Mysuru-Placements.git
cd MIT-Mysuru-Placements
npm install
```

### Environment Variables

Copy the example file and fill in your keys:

```bash
cp .env.example .env
```

Key variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key for AI features |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `SMTP_HOST` | No | SMTP server (default: `smtp.gmail.com`) |
| `SMTP_PORT` | No | SMTP port (default: `587`) |
| `SMTP_USER` | No | Email address for sending credentials |
| `SMTP_PASS` | No | Gmail App Password |
| `VAPID_PUBLIC_KEY` | No | Web Push public key |
| `VAPID_PRIVATE_KEY` | No | Web Push private key |
| `DATABASE_URL` | No | PostgreSQL connection string (uses in-memory if absent) |
| `VITE_SUPABASE_URL` | No | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase anonymous key |

The app runs fully locally without any external services — AI features and email will be disabled, but everything else works with in-memory data.

### Run Development Server

```bash
npm run dev
```

Opens at `http://localhost:3000` with hot module replacement.

### Default Credentials (Development)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@hiresphere.demo` | `demo123` |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Express + Vite HMR) |
| `npm run build` | Build React frontend for production |
| `npm start` | Start production server |
| `npm run lint` | Type-check with TypeScript |
| `npm test` | Run tests with Vitest |

---

## Deploying to Vercel

Vercel is optimized for frontend frameworks and serverless functions. Since this project has a unified Express backend, you'll need to adapt it slightly. Here's how:

### Step 1: Install the Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Create the Vercel Configuration

Create a `vercel.json` file in the project root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api" }
  ]
}
```

### Step 3: Create a Serverless API Entry Point

Vercel runs backend code as serverless functions. Create a file at `api/index.ts`:

```typescript
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createApiRouter } from "../server/app/routes/index.ts";
import { errorHandler, notFoundHandler } from "../server/app/middleware/errorHandler.ts";
import { initPostgresDb } from "../server/pg.ts";

dotenv.config();

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.APP_URL || true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please try again later." },
});
app.use("/api/auth", authLimiter);

// Initialize DB on cold start
let dbInitialized = false;
app.use(async (req, res, next) => {
  if (!dbInitialized) {
    await initPostgresDb();
    dbInitialized = true;
  }
  next();
});

app.use("/api", createApiRouter());
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
```

### Step 4: Set Environment Variables on Vercel

1. Go to [vercel.com](https://vercel.com) and import your GitHub repository.
2. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY`
   - `JWT_SECRET`
   - `DATABASE_URL` (your Supabase/PostgreSQL connection string — required for production)
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `APP_URL` (set to your Vercel deployment URL, e.g., `https://your-app.vercel.app`)
   - `NODE_ENV` = `production`

### Step 5: Deploy

```bash
vercel --prod
```

Or push to your connected GitHub branch and Vercel will auto-deploy.

### Important Notes for Vercel

1. **No WebSocket support** — Vercel serverless functions don't support persistent WebSocket connections. The real-time chat feature will not work on Vercel. Consider using a service like [Ably](https://ably.com), [Pusher](https://pusher.com), or [Supabase Realtime](https://supabase.com/docs/guides/realtime) as a replacement.

2. **No file system persistence** — The `uploads/` directory won't persist between function invocations. Use cloud storage (Supabase Storage, AWS S3, or Cloudinary) for resume uploads in production.

3. **Cold starts** — Serverless functions have cold start latency. The first request after inactivity may take 1-3 seconds.

4. **Database required** — In-memory repositories reset on every function invocation. You **must** use PostgreSQL (Supabase) for Vercel deployments.

5. **Function timeout** — Vercel Hobby plan has a 10-second timeout for serverless functions. AI operations (resume parsing, mock interviews) may need the Pro plan (60s timeout) or be offloaded to edge/background functions.

---

## Alternative: Deploy to Render (Recommended)

For a simpler deployment that supports WebSockets, file uploads, and persistent connections out of the box, see [DEPLOYMENT.md](./DEPLOYMENT.md) for a complete guide using Render + Supabase.

---

## License.

This project is built for MIT Mysuru internal use.
