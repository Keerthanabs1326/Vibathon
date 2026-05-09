import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
    console.log("Email: Ethereal test mode active.");
  }
  return transporter;
}

const FROM = process.env.SMTP_USER || '"Alumni Network" <noreply@alumni.edu>';

export const emailService = {
  async sendWelcomeEmail(email: string, name: string, role: "student" | "alumni" | "admin") {
    const t = await getTransporter();
    const roleLabel = role === "alumni" ? "Alumni" : role === "admin" ? "Admin" : "Student";
    const info = await t.sendMail({
      from: FROM,
      to: email,
      subject: `Welcome to the Alumni Network — ${roleLabel} Account`,
      html: `<p>Hi <strong>${name}</strong>,</p>
<p>Your <strong>${roleLabel}</strong> account on the Smart Alumni Networking Platform has been created.</p>
${role === "alumni" ? "<p>Please complete your alumni profile so students can discover and connect with you.</p>" : ""}
${role === "student" ? "<p>Browse alumni profiles, request mentorship, and explore opportunities posted by our alumni network.</p>" : ""}
<p>Best,<br>Alumni Relations Team</p>`,
    });
    if (!process.env.SMTP_USER) {
      console.log("Welcome email preview:", nodemailer.getTestMessageUrl(info));
    }
  },

  async sendMentorshipRequestEmail(
    alumniEmail: string,
    alumniName: string,
    studentName: string,
    message: string,
  ) {
    const t = await getTransporter();
    const info = await t.sendMail({
      from: FROM,
      to: alumniEmail,
      subject: `Mentorship Request from ${studentName}`,
      html: `<p>Hi <strong>${alumniName}</strong>,</p>
<p><strong>${studentName}</strong> has sent you a mentorship request:</p>
<blockquote>${message}</blockquote>
<p>Log in to the platform to accept or decline.</p>
<p>Best,<br>Alumni Relations Team</p>`,
    });
    if (!process.env.SMTP_USER) {
      console.log("Mentorship request email preview:", nodemailer.getTestMessageUrl(info));
    }
  },

  async sendMentorshipResponseEmail(
    studentEmail: string,
    studentName: string,
    alumniName: string,
    accepted: boolean,
  ) {
    const t = await getTransporter();
    const info = await t.sendMail({
      from: FROM,
      to: studentEmail,
      subject: `Mentorship Request ${accepted ? "Accepted" : "Declined"} by ${alumniName}`,
      html: `<p>Hi <strong>${studentName}</strong>,</p>
<p><strong>${alumniName}</strong> has <strong>${accepted ? "accepted" : "declined"}</strong> your mentorship request.</p>
${accepted ? "<p>You can now coordinate a session through the platform.</p>" : ""}
<p>Best,<br>Alumni Relations Team</p>`,
    });
    if (!process.env.SMTP_USER) {
      console.log("Mentorship response email preview:", nodemailer.getTestMessageUrl(info));
    }
  },

  async sendTargetedOutreach(
    emails: string[],
    subject: string,
    htmlBody: string,
  ) {
    const t = await getTransporter();
    for (const email of emails) {
      const info = await t.sendMail({ from: FROM, to: email, subject, html: htmlBody });
      if (!process.env.SMTP_USER) {
        console.log(`Outreach email to ${email}:`, nodemailer.getTestMessageUrl(info));
      }
    }
  },
};
