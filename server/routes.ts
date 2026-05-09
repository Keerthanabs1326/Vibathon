import { Express, Request, Response } from "express";
import { db } from "./db.ts";
import { authenticate } from "./auth.ts";
import {
  auditResume,
  evaluateInterview,
  generateInterviewQuestion,
} from "./gemini.ts";
import multer from "multer";
import path from "path";
import fs from "fs";
import { PDFParse } from "pdf-parse";
import { repositories } from "./app/models/index.ts";
import type { StudentProfile } from "./app/types/domain.ts";
import { calculateAtsScore } from "./app/services/profileService.ts";

// Configure Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: (req: any, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, req.user.id + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only .pdf, .doc, and .docx files are allowed"));
    }
  }
});

function calculateATSScore(cgpa: number, skills: string) {
    let score = 0;
    // CGPA weight: 40%
    score += (cgpa / 10) * 40;
    
    // Skills weight: 60%
    const skillList = skills ? skills.split(",").map(s => s.trim()).filter(s => s.length > 0) : [];
    // Say 10 skills is "perfect" (60 points)
    score += Math.min(skillList.length * 6, 60);
    
    return Math.round(score);
}

function getRecruiterCompany(userId: number) {
  return db
    .prepare("SELECT * FROM companies WHERE recruiter_id = ?")
    .get(userId) as any;
}

function getOwnedJob(jobId: number, recruiterId: number) {
  return db.prepare(`
    SELECT j.*
    FROM jobs j
    JOIN companies c ON c.id = j.company_id
    WHERE j.id = ? AND c.recruiter_id = ?
  `).get(jobId, recruiterId) as any;
}

function parseBranches(branches: string | null | undefined) {
  if (!branches) return [];

  try {
    const parsed = JSON.parse(branches);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setupRoutes(app: Express) {
  app.post("/api/ai/interview/question", authenticate, async (req: Request, res: Response) => {
    try {
      const question = await generateInterviewQuestion(req.body);
      res.json({ question });
    } catch (error) {
      console.error("Interview question route error:", error);
      res.status(500).json({ message: "Failed to generate interview question" });
    }
  });

  app.post("/api/ai/interview/evaluate", authenticate, async (req: Request, res: Response) => {
    try {
      const evaluation = await evaluateInterview(req.body.history || []);
      res.json(evaluation);
    } catch (error) {
      console.error("Interview evaluation route error:", error);
      res.status(500).json({ message: "Failed to evaluate interview" });
    }
  });

  app.post("/api/ai/profile/audit", authenticate, async (req: Request, res: Response) => {
    try {
      const tips = await auditResume(req.body);
      res.json({ tips });
    } catch (error) {
      console.error("Resume audit route error:", error);
      res.status(500).json({ message: "Failed to audit profile" });
    }
  });

  // --- Companies ---
  app.get("/api/companies", authenticate, (req: any, res: Response) => {
    const companies = db.prepare("SELECT * FROM companies").all();
    res.json(companies);
  });

  app.get("/api/companies/mine", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const company = getRecruiterCompany(req.user.id);
    res.json(company || null);
  });

  app.post("/api/companies", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Company name is required" });
    }

    if (req.user.role === "recruiter") {
      const existingCompany = getRecruiterCompany(req.user.id);
      if (existingCompany) {
        return res.status(400).json({ message: "Recruiter company profile already exists" });
      }
    }

    const result = db.prepare(
      "INSERT INTO companies (name, description, recruiter_id) VALUES (?, ?, ?)"
    ).run(name, description, req.user.id);
    res.status(201).json({ id: result.lastInsertRowid, name, description });
  });

  // --- Jobs ---
  app.get("/api/jobs", authenticate, (req: any, res: Response) => {
    const jobs = db.prepare(`
      SELECT j.*, c.name as company_name 
      FROM jobs j 
      JOIN companies c ON j.company_id = c.id
      ORDER BY j.created_at DESC
    `).all();
    res.json(jobs);
  });

  app.get("/api/jobs/:id", authenticate, (req: any, res: Response) => {
    const job = db.prepare(`
      SELECT j.*, c.name as company_name 
      FROM jobs j 
      JOIN companies c ON j.company_id = c.id
      WHERE j.id = ?
    `).get(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  });

  app.get("/api/jobs/mine", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.user.role === "admin") {
      const jobs = db.prepare(`
        SELECT j.*, c.name as company_name
        FROM jobs j
        JOIN companies c ON j.company_id = c.id
        ORDER BY j.created_at DESC
      `).all();
      return res.json(jobs);
    }

    const company = getRecruiterCompany(req.user.id);
    if (!company) {
      return res.json([]);
    }

    const jobs = db.prepare(`
      SELECT j.*, c.name as company_name
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.company_id = ?
      ORDER BY j.created_at DESC
    `).all(company.id);
    res.json(jobs);
  });

  app.post("/api/jobs", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { company_id, title, description, cgpa_cutoff, branches, skills_required } = req.body;

    if (!company_id || !title) {
      return res.status(400).json({ message: "Company and title are required" });
    }

    if (req.user.role === "recruiter") {
      const company = getRecruiterCompany(req.user.id);
      if (!company || company.id !== Number(company_id)) {
        return res.status(403).json({ message: "You can only post jobs for your own company" });
      }
    }

    const result = db.prepare(`
      INSERT INTO jobs (company_id, title, description, cgpa_cutoff, branches, skills_required)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(company_id, title, description, cgpa_cutoff, branches, skills_required);
    res.status(201).json({ id: result.lastInsertRowid });
  });

  // --- Profile ---
  app.get("/api/profile", authenticate, (req: any, res: Response) => {
    if (req.user.role === "student") {
      const student = db.prepare(`
        SELECT u.name, u.email, s.* 
        FROM users u 
        JOIN students s ON u.id = s.user_id 
        WHERE u.id = ?
      `).get(req.user.id);
      res.json(student);
    } else {
      const user = db.prepare("SELECT name, email, role FROM users WHERE id = ?").get(req.user.id);
      res.json(user);
    }
  });

  app.put("/api/profile", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can update profile" });
    const { branch, cgpa, skills, resume_url } = req.body;
    const ats_score = calculateATSScore(parseFloat(cgpa) || 0, skills || "");
    
    db.prepare(`
      UPDATE students 
      SET branch = ?, cgpa = ?, skills = ?, resume_url = ?, ats_score = ? 
      WHERE user_id = ?
    `).run(branch, cgpa, skills, resume_url, ats_score, req.user.id);
    res.json({ message: "Profile updated", ats_score });
  });

  // Resume Upload with AI Analysis
  app.post("/api/profile/resume", authenticate, upload.single("resume"), async (req: any, res: Response) => {
    if (req.user.role !== "student") return res.status(403).json({ message: "Forbidden" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const resume_url = `/uploads/${req.file.filename}`;
    const resumeFileName = req.file.originalname;

    try {
      // Extract text from PDF
      const dataBuffer = fs.readFileSync(req.file.path);
      const parser = new PDFParse({ data: dataBuffer });
      const data = await parser.getText();
      await parser.destroy();
      const resumeText = data.text.trim();

      // Fetch existing profile
      const student = db.prepare("SELECT cgpa, skills FROM students WHERE user_id = ?").get(req.user.id) as any;
      const cgpa = parseFloat(student?.cgpa) || 0;
      const skillsStr = student?.skills || "";
      const skillList = skillsStr.split(",").map(s => s.trim()).filter(Boolean);

      // Update in-memory repo
      const existingProfile = await repositories.studentProfiles.findByUserId(req.user.id) || {
        userId: req.user.id,
        branch: "",
        cgpa,
        skills: skillList,
        resumeText: "",
        resumeFileName: "",
        targetRole: "",
        graduationYear: new Date().getFullYear(),
        atsScore: 0,
      } as StudentProfile;
      
      const updatedProfile: StudentProfile = {
        ...existingProfile,
        resumeText,
        resumeFileName,
        skills: [...skillList, ...extractSkillsFromText(resumeText)],  // Extract additional skills
        atsScore: calculateAtsScore({
          cgpa,
          skills: skillList,
          resumeText,  // Now uses content!
        }),
      };
      await repositories.studentProfiles.upsert(updatedProfile);

      // Update SQLite
      const ats_score = updatedProfile.atsScore;
      db.prepare(`
        UPDATE students 
        SET resume_url = ?, resume_text = ?, resume_filename = ?, ats_score = ?, skills = ? 
        WHERE user_id = ?
      `).run(resume_url, resumeText, resumeFileName, ats_score, updatedProfile.skills.join(","), req.user.id);

      res.json({ 
        resume_url, 
        resumeFileName,
        resumeTextPreview: resumeText.substring(0, 200) + "...",
        ats_score, 
        message: "Resume uploaded and analyzed successfully" 
      });
    } catch (error) {
      console.error("PDF extraction error:", error);
      res.status(500).json({ message: "Failed to extract resume text" });
    }
  });

  // Helper function (add after calculateATSScore)
  function extractSkillsFromText(text: string): string[] {
    const lowered = text.toLowerCase();
    const skillDict = ["react", "typescript", "javascript", "node.js", "sql", "python", "aws", "docker", "fastapi"];
    return skillDict.filter(skill => lowered.includes(skill));
  }

  // --- Applications ---
  app.post("/api/applications/apply", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can apply" });
    
    const { job_id } = req.body;
    
    // Check eligibility
    const student: any = db.prepare("SELECT id, cgpa, branch FROM students WHERE user_id = ?").get(req.user.id);
    const job: any = db.prepare("SELECT cgpa_cutoff, branches FROM jobs WHERE id = ?").get(job_id);

    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!student) return res.status(400).json({ message: "Student profile not found" });
    if (student.cgpa === null || student.cgpa === undefined || !student.branch) {
      return res.status(400).json({ message: "Complete your profile with branch and CGPA before applying" });
    }
    
    if (student.cgpa < job.cgpa_cutoff) {
      return res.status(400).json({ message: "You do not meet the CGPA criteria" });
    }

    const allowedBranches = parseBranches(job.branches);
    if (allowedBranches.length > 0 && !allowedBranches.includes(student.branch)) {
      return res.status(400).json({ message: `Only students from ${allowedBranches.join(", ")} are eligible.` });
    }

    try {
      db.prepare("INSERT INTO applications (student_id, job_id) VALUES (?, ?)")
        .run(student.id, job_id);
      res.status(201).json({ message: "Applied successfully" });
    } catch (error: any) {
      res.status(400).json({ message: "You have already applied for this job" });
    }
  });

  app.get("/api/applications/student", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "student") return res.status(403).json({ message: "Forbidden" });
    const student: any = db.prepare("SELECT id FROM students WHERE user_id = ?").get(req.user.id);
    const applications = db.prepare(`
      SELECT a.*, j.title, c.name as company_name
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      WHERE a.student_id = ?
    `).all(student.id);
    res.json(applications);
  });

  app.get("/api/applications/job/:jobId", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });

    if (req.user.role === "recruiter") {
      const ownedJob = getOwnedJob(Number(req.params.jobId), req.user.id);
      if (!ownedJob) {
        return res.status(403).json({ message: "You can only view applications for your own jobs" });
      }
    }

    const applications = db.prepare(`
      SELECT a.*, u.name as student_name, s.branch, s.cgpa, s.skills, s.resume_url, s.ats_score
      FROM applications a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE a.job_id = ?
    `).all(req.params.jobId);
    res.json(applications);
  });

  app.put("/api/applications/status", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    const { id, status } = req.body;

    if (req.user.role === "recruiter") {
      const application = db.prepare(`
        SELECT a.id
        FROM applications a
        JOIN jobs j ON j.id = a.job_id
        JOIN companies c ON c.id = j.company_id
        WHERE a.id = ? AND c.recruiter_id = ?
      `).get(id, req.user.id);

      if (!application) {
        return res.status(403).json({ message: "You can only update applications for your own jobs" });
      }
    }

    db.prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, id);
    res.json({ message: "Status updated" });
  });

  // Admin: All users
  app.get("/api/admin/stats", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    const studentsCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").get();
    const companiesCount = db.prepare("SELECT COUNT(*) as count FROM companies").get();
    const jobsCount = db.prepare("SELECT COUNT(*) as count FROM jobs").get();
    const applicationsCount = db.prepare("SELECT COUNT(*) as count FROM applications").get();
    res.json({ studentsCount, companiesCount, jobsCount, applicationsCount });
  });

  // --- Events ---
  app.get("/api/events", authenticate, (req: any, res: Response) => {
    const events = db.prepare(`
      SELECT e.*, c.name as company_name 
      FROM events e 
      JOIN companies c ON e.company_id = c.id
      ORDER BY e.date ASC
    `).all();
    res.json(events);
  });

  app.post("/api/events", authenticate, (req: any, res: Response) => {
    if (req.user.role !== "recruiter" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { company_id, title, description, date, type, link } = req.body;

    if (req.user.role === "recruiter") {
      const company = getRecruiterCompany(req.user.id);
      if (!company || company.id !== Number(company_id)) {
        return res.status(403).json({ message: "You can only schedule events for your own company" });
      }
    }

    const result = db.prepare(`
      INSERT INTO events (company_id, title, description, date, type, link)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(company_id, title, description, date, type, link);
    res.status(201).json({ id: result.lastInsertRowid });
  });
}
