# 🎓 MIT Mysuru Placements Platform

An enterprise-grade, AI-driven placement management ecosystem designed exclusively for the Maharaja Institute of Technology (MIT) Mysuru. This platform seamlessly connects students, academic administrators, and corporate recruiters into a single, highly optimized workflow.

![Responsive Design](https://img.shields.io/badge/Design-Responsive_Mobile_First-blue)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue)
![Architecture](https://img.shields.io/badge/Architecture-Dual--Mode_Auth-blue)

---

## ✨ Core Features

### 👨‍🎓 For Students
*   **AI Resume Parsing (ATS):** Powered by Google Gemini. Upload a PDF resume and receive an instant ATS score, missing keyword analysis, and actionable feedback based on target roles.
*   **Mock Interview Bot:** Engage in real-time, AI-driven technical interviews. The bot asks dynamic questions based on your resume and provides a performance score.
*   **Application Tracker:** A centralized Kanban board to track applied jobs, interview schedules, and offer letters.

### 🏛️ For Academic Administrators
*   **Bulk Onboarding:** Upload a single Excel spreadsheet to instantly generate and email secure credentials to thousands of students via Nodemailer.
*   **Governance & Approvals:** Review and approve corporate recruiter profiles before they can post jobs to the marketplace.
*   **Batch Management:** Organize students logically by passing year (e.g., 2023-2027) and department (e.g., CSE, ECE).

### 🏢 For Corporate Recruiters
*   **Talent Marketplace:** Post job descriptions, set minimum CGPA requirements, and filter incoming student applications based on their verified profiles.
*   **Campus Events:** Schedule and broadcast pre-placement talks and technical seminars directly to student dashboards.

---

## 🛠️ Technology Stack

This application is built for maximum speed and security using a modern decoupled architecture.

*   **Frontend UI:** React 18, Vite, Tailwind CSS (Glassmorphism design language), Lucide Icons.
*   **Backend API:** Node.js, Express, TypeScript.
*   **Database & Auth:** Supabase (PostgreSQL) + Custom Express JWT Fallback (Dual-Mode Architecture).
*   **AI Engine:** Google Gemini (`gemini-2.5-flash`).

---

## 🚀 Getting Started (Local Development)

### 1. Prerequisites
Ensure you have **Node.js 18+** installed on your machine.

### 2. Clone and Install
```bash
git clone https://github.com/shreyassamz15/MIT-Mysuru-Placements.git
cd MIT-Mysuru-Placements
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and add the necessary development keys. The system is designed to gracefully fallback if some keys are missing, but for full functionality, ensure the following are populated:

```env
# AI Integration
GEMINI_API_KEY=your_google_gemini_key

# Supabase Dual-Mode Auth (Optional for Dev, Required for Prod)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
DATABASE_URL=your_supabase_connection_string

# Email Services (For Bulk Uploads)
SMTP_USER=your_official_email@gmail.com
SMTP_PASS=your_16_char_app_password
```

### 4. Run the Application
```bash
npm run dev
```
The React frontend and Express API will concurrently boot up. Visit `http://localhost:3000` to view the platform.

### Default Admin Credentials (Development)
If running entirely locally via in-memory mock repositories:
*   **Email:** `admin@hiresphere.demo`
*   **Password:** `demo123`

---

## 🌍 Production Deployment

This application has been strictly engineered to run as a **Unified Service on Render**, eliminating CORS issues and maximizing security. 

For a complete step-by-step master guide on provisioning the production Supabase database, acquiring Google API keys, and securely deploying the server, please read the [DEPLOYMENT.md](./DEPLOYMENT.md) guide included in this repository.
