# 🚀 MIT Mysore Placements: Future Architecture & Scaling Guide

This document outlines the roadmap for upgrading the platform from its current highly capable state into a massive, multi-campus, enterprise-grade architecture. These are the recommended upgrades to tackle as the college expands its use of the platform over the next few years.

---

## 1. Cloud Object Storage (AWS S3 / Cloudinary)

### The Current Bottleneck
Currently, students provide a "Google Drive Link" for their resumes and certificates. This relies on the student correctly setting the sharing permissions to "Anyone with the link can view." If they forget, recruiters encounter access denied errors, leading to friction during the hiring process.

### The Enterprise Upgrade
Integrate direct file uploads using **AWS S3** (Amazon Simple Storage Service) or **Cloudinary**.
- **How it works**: The user drops their PDF into the browser. The frontend streams the file securely to an S3 bucket. The backend saves the S3 URL to PostgreSQL.
- **Why it matters**: 
  1. Absolute guarantee that recruiters can view the resumes.
  2. The platform feels vastly more professional.
  3. You can restrict file types (e.g., only allowing `< 2MB PDFs`) to ensure ATS parsers don't fail.
- **Tech Stack Needed**: `multer-s3` or `@aws-sdk/client-s3` in the Node.js backend.

---

## 2. Real-Time WebSockets (Socket.io)

### The Current Bottleneck
The platform relies on a standard HTTP Request-Response cycle. If an Admin posts an urgent "Walk-in Interview Tomorrow" notification, the student will not see it until they actively refresh the browser tab.

### The Enterprise Upgrade
Implement a persistent WebSocket connection between the React frontend and the Node.js backend.
- **How it works**: When the user logs in, a persistent TCP connection is opened. When a recruiter posts a job, the server emits a `JOB_POSTED` event to all connected clients.
- **Why it matters**: 
  1. Instant push notifications (like WhatsApp or Facebook).
  2. A badge on the bell icon instantly turns red without refreshing the page.
  3. Crucial for live interview updates or instant messaging between recruiters and candidates.
- **Tech Stack Needed**: `socket.io` for Node.js and `socket.io-client` for React.

---

## 3. In-Memory Caching (Redis)

### The Current Bottleneck
Every time the Admin clicks the "Students" tab, the backend executes a `SELECT * FROM student_profiles` query against PostgreSQL. With 800 students, this is fine. With 15,000 students across 4 years and multiple campuses, database queries will slow down, costing processing time and latency.

### The Enterprise Upgrade
Place a Redis caching layer in front of PostgreSQL.
- **How it works**: The first time an Admin requests the student list, the Node.js server fetches it from Postgres and stores a copy in Redis RAM. The next 10,000 times that API is called, Node.js serves it from Redis in `<1 millisecond` without touching the database.
- **Why it matters**: 
  1. Drastically reduces database compute costs.
  2. Makes the platform feel instantaneously fast.
- **Tech Stack Needed**: `redis` or `ioredis` package + A hosted Redis instance (e.g., Upstash or Render Redis).

---

## 4. Background Job Processing (BullMQ)

### The Current Bottleneck
During the "Bulk Upload" process, the server iterates through the Excel file and sends 500 emails sequentially using Nodemailer. If Google takes 1 second per email, the Admin's browser will be spinning and waiting for 500 seconds (8 minutes) for the API to return success. If the connection drops at minute 4, the upload fails halfway.

### The Enterprise Upgrade
Offload heavy tasks to a background queue.
- **How it works**: The Admin uploads the Excel file. The backend immediately responds `{"status": "Processing"}` and the Admin can keep using the platform. In the background, a worker process slowly sends out the 500 emails one by one safely.
- **Why it matters**: 
  1. The UI never freezes or times out during heavy operations.
  2. Built-in retry mechanisms (if an email fails, the queue tries again automatically 5 minutes later).
- **Tech Stack Needed**: `BullMQ` (which runs on top of Redis) to handle job queues.

---

## 5. Microservices Migration (Optional)

### The Current Bottleneck
Right now, everything (Auth, Resumes, Jobs, AI, Emails) runs inside a single Node.js Express monolith. If the AI Resume Parser crashes because a student uploaded a corrupted 50MB PDF, the entire placement portal goes down for everyone.

### The Enterprise Upgrade
Split the application into focused microservices.
- **How it works**: You run `AuthService`, `CoreSercice`, and `AIService` as separate deployed instances.
- **Why it matters**: 
  1. **Fault Tolerance**: If the AI Python/Node parser crashes, only the ATS feature breaks. Students can still log in and apply for jobs perfectly.
  2. **Targeted Scaling**: AI generation is CPU-heavy. You can give the `AIService` more RAM and CPU without paying to upgrade the basic `AuthService`.
- **Tech Stack Needed**: Docker, Kubernetes, or just separate Render Web Services communicating over internal HTTP/gRPC.
