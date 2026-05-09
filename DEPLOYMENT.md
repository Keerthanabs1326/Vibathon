# 🚀 Comprehensive Production Deployment Guide: MIT Mysore Placements

Because this platform is exclusively restricted to the students of MIT College (localized geography), the absolute best deployment strategy is a **Unified Deployment on Render**. 

This means both the React frontend and Node.js backend will be hosted on a single, powerful server. This eliminates CORS errors, simplifies management to a single dashboard, and is incredibly robust.

We will use **Supabase** for the Database and Authentication.

---

## Phase 1: Supabase Setup (Database & Authentication)

Supabase handles both your PostgreSQL database and secure user logins.

### 1.1 Create the Supabase Project
1. Go to [Supabase.com](https://supabase.com/) and click **Start your project**.
2. Sign in with GitHub.
3. Click **New Project** and select your organization.
   - **Name**: `mit-placements`
   - **Database Password**: Generate a secure password and save it!
   - **Region**: Choose the closest region (e.g., `Mumbai` or `Singapore`).
4. Click **Create new project**. It will take a few minutes to provision the database.

### 1.2 Gather Your Supabase Keys
Once the dashboard loads, you need to collect 4 critical keys:
1. Go to **Project Settings** (the gear icon) > **API**.
2. Under "Project URL", copy the URL. This is your `VITE_SUPABASE_URL`.
3. Under "Project API keys", copy the `anon` `public` key. This is your `VITE_SUPABASE_ANON_KEY`.
4. Under "Project API keys", copy the `service_role` `secret` key. This is your `SUPABASE_SERVICE_ROLE_KEY` (KEEP THIS SECRET).
5. In the same Settings menu, click **Database** on the left.
6. Scroll down to **Connection string** > **URI**. Make sure "Use connection pooling" is checked. Copy the string. Replace `[YOUR-PASSWORD]` with the database password you created earlier. This is your `DATABASE_URL`.

---

## Phase 2: External Services Configuration

### 2.1 Email Configuration (Gmail SMTP)
1. Log into your official college Google Account (e.g., `placements@mitmysore.in`).
2. Go to [myaccount.google.com](https://myaccount.google.com/).
3. Under **Security**, enable **2-Step Verification**.
4. Search for **App Passwords** and create one named `MIT Placements Portal`.
5. Copy the 16-character password. This is your `SMTP_PASS`. Your email is your `SMTP_USER`.

### 2.2 AI Configuration (Google Gemini)
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API Key** > **Create API Key**.
3. Copy the key. This is your `GEMINI_API_KEY`.

---

## Phase 3: Unified Deployment (Render)

Render will host the entire platform. When deployed, the Node.js server will automatically compile the React frontend and serve both the UI and the APIs together.

### 3.1 Create a Render Web Service
1. Go to [Render.com](https://render.com/) and sign in.
2. Click **New +** > **Web Service** and connect your GitHub repository.
3. Configure the service:
   - **Name**: `mit-placements-portal`
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npx tsx server.ts`

### 3.2 Configure Environment Variables
Add these strictly in the "Environment Variables" section on Render:

| Key | Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | *[Your Supabase Connection String]* | Connects the backend to the DB. |
| `VITE_SUPABASE_URL` | *[Your Supabase Project URL]* | Points to the Supabase instance. |
| `VITE_SUPABASE_ANON_KEY` | *[Your Supabase Anon Key]* | Secure public key for the frontend. |
| `SUPABASE_SERVICE_ROLE_KEY`| *[Your Supabase Service Role Key]*| Allows the server to create users during bulk upload. |
| `GEMINI_API_KEY` | *[Your Gemini API key]* | Powers ATS & Mock Interviews. |
| `SMTP_USER` | *[Your official Gmail address]* | Sender address for Bulk Upload emails. |
| `SMTP_PASS` | *[Your 16-character App Password]* | Authenticates the email sender. |
| `NODE_ENV` | `production` | Optimizes Node.js for speed. |

4. Click **Create Web Service**. Wait for the green "Live" badge. 
5. Copy the deployed URL (e.g., `https://mit-placements-portal.onrender.com`).

### 3.3 Finalize Supabase Auth
1. Go back to your Supabase Dashboard > **Authentication** > **URL Configuration**.
2. Set your **Site URL** to the live Render URL you just copied (e.g., `https://mit-placements-portal.onrender.com`).

---

## Phase 4: Post-Deployment Admin Bootstrapping

Because this is a brand-new database, you must manually create the first Admin account.

### 4.1 Register the First Account
1. Open your live Render URL.
2. Go to the Sign Up page and register:
   - **Name**: `Super Admin`
   - **Email**: `admin@mitmysore.in`
   - **Password**: `YourSecurePassword123`
   - **Role**: `Student` (the system defaults to this).

### 4.2 Promote to Admin via Supabase
1. Go to your [Supabase Dashboard](https://supabase.com/).
2. Select your project and click on **SQL Editor** on the left.
3. Run the following command to securely override your role:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'admin@mitmysore.in';
   ```
4. Click **Run**. You should see "Success".

### 4.3 Final Verification
1. Go back to your Render URL, log out, and log back in.
2. You will immediately be routed to the **Admin Dashboard**.
3. **Departments**: Create `CSE` and `ECE`.
4. **Batches**: Create a `2023-2027` batch for `CSE`.
5. **Bulk Upload**: Create a tiny Excel file with your personal email, upload it to the new batch, and verify that you receive the beautiful HTML credentials email in your actual inbox!

---
*End of Guide. Your unified platform is now fully live and ready to onboard the MIT Mysore student body.*