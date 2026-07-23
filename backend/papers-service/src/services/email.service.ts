import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

interface ResultEmailOptions {
  to: string;
  studentName: string;
  paperTitle: string;
  paperYear: number;
  score: number;
  totalMarks: number;
  percentage: number;
  timeTaken: string;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  attemptId: string;
  pdfBuffer?: Buffer;
  sectionScores?: Record<string, any>;
}

// ── Transporter ────────────────────────────────────────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false, // STARTTLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    // tls.rejectUnauthorized removed — TLS verification is ON by default (secure)
  });
}

// ── Grade helpers ──────────────────────────────────────────────────────────────
function getGrade(pct: number) {
  if (pct >= 90) return { grade: 'A+', color: '#22c55e' };
  if (pct >= 80) return { grade: 'A',  color: '#3b82f6' };
  if (pct >= 70) return { grade: 'B',  color: '#8b5cf6' };
  if (pct >= 60) return { grade: 'C',  color: '#eab308' };
  if (pct >= 50) return { grade: 'D',  color: '#f97316' };
  return              { grade: 'F',  color: '#ef4444' };
}

function getMotivation(pct: number): string {
  if (pct >= 90) return "Outstanding! You're exam-ready! 🏆";
  if (pct >= 75) return "Great work! Keep this momentum! 💪";
  if (pct >= 60) return "Good effort! A bit more practice will get you there! 📚";
  if (pct >= 40) return "Keep going! Every attempt makes you stronger! 🌱";
  return "Don't give up! Review the solutions and try again! 💡";
}

// ── HTML Template ──────────────────────────────────────────────────────────────
function buildHtml(opts: ResultEmailOptions): string {
  const { grade, color: gradeColor } = getGrade(opts.percentage);
  const motivation = getMotivation(opts.percentage);
  const resultUrl = `https://careerpilot.software/papers/exam/${opts.attemptId}/result`;
  const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const sectionRows = opts.sectionScores && Object.keys(opts.sectionScores).length > 1
    ? Object.entries(opts.sectionScores).map(([sec, d]: [string, any]) => `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:8px 12px;font-size:13px;color:#374151;">${sec}</td>
          <td style="padding:8px 12px;font-size:13px;color:#22c55e;text-align:center;">${d.correct}</td>
          <td style="padding:8px 12px;font-size:13px;color:#ef4444;text-align:center;">${d.wrong}</td>
          <td style="padding:8px 12px;font-size:13px;color:#94a3b8;text-align:center;">${d.unattempted}</td>
          <td style="padding:8px 12px;font-size:13px;font-weight:600;color:#1e293b;text-align:center;">${Math.round(d.score * 10) / 10}</td>
        </tr>`).join('')
    : '';

  const sectionTable = sectionRows ? `
    <div style="margin:24px 0;">
      <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Section Breakdown</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#1e293b;">
            <th style="padding:10px 12px;font-size:12px;color:#94a3b8;text-align:left;">Section</th>
            <th style="padding:10px 12px;font-size:12px;color:#94a3b8;text-align:center;">Correct</th>
            <th style="padding:10px 12px;font-size:12px;color:#94a3b8;text-align:center;">Wrong</th>
            <th style="padding:10px 12px;font-size:12px;color:#94a3b8;text-align:center;">Skipped</th>
            <th style="padding:10px 12px;font-size:12px;color:#94a3b8;text-align:center;">Score</th>
          </tr>
        </thead>
        <tbody>${sectionRows}</tbody>
      </table>
    </div>` : '';

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:24px 16px;">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);border-radius:16px 16px 0 0;padding:36px 32px;text-align:center;">
      <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:-0.5px;">CareerPilot</h1>
      <p style="margin:6px 0 0;font-size:14px;color:rgba(255,255,255,0.8);">AI-Powered Career Guidance</p>
    </div>

    <!-- Body -->
    <div style="background:#ffffff;padding:32px;border-radius:0 0 16px 16px;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

      <!-- Greeting -->
      <p style="margin:0 0 4px;font-size:22px;font-weight:700;color:#1e293b;">Hi ${opts.studentName || 'there'}! 🎯</p>
      <p style="margin:0 0 24px;font-size:15px;color:#64748b;">Here's your result for <strong>${opts.paperTitle}</strong> (${opts.paperYear}).</p>

      <!-- Score Card -->
      <div style="background:#1e293b;border-radius:12px;padding:28px;text-align:center;margin-bottom:20px;">
        <div style="display:inline-block;background:${gradeColor};color:#fff;width:52px;height:52px;border-radius:50%;line-height:52px;font-size:22px;font-weight:800;margin-bottom:12px;">${grade}</div>
        <div style="font-size:48px;font-weight:800;color:#fff;line-height:1;">${opts.score}<span style="font-size:22px;color:#94a3b8;font-weight:400;">/${opts.totalMarks}</span></div>
        <div style="font-size:28px;font-weight:700;color:${gradeColor};margin-top:4px;">${opts.percentage}%</div>
        <div style="font-size:13px;color:#94a3b8;margin-top:8px;">Attempted on ${dateStr}</div>
      </div>

      <!-- Stats Row -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
        <tr>
          <td style="width:25%;padding:4px;">
            <div style="background:#f0fdf4;border-radius:10px;padding:14px 8px;text-align:center;">
              <div style="font-size:22px;font-weight:700;color:#22c55e;">${opts.correctCount}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">✅ Correct</div>
            </div>
          </td>
          <td style="width:25%;padding:4px;">
            <div style="background:#fef2f2;border-radius:10px;padding:14px 8px;text-align:center;">
              <div style="font-size:22px;font-weight:700;color:#ef4444;">${opts.wrongCount}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">❌ Wrong</div>
            </div>
          </td>
          <td style="width:25%;padding:4px;">
            <div style="background:#f8fafc;border-radius:10px;padding:14px 8px;text-align:center;">
              <div style="font-size:22px;font-weight:700;color:#94a3b8;">${opts.unattemptedCount}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">⏭ Skipped</div>
            </div>
          </td>
          <td style="width:25%;padding:4px;">
            <div style="background:#eff6ff;border-radius:10px;padding:14px 8px;text-align:center;">
              <div style="font-size:14px;font-weight:700;color:#3b82f6;">${opts.timeTaken}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">⏱ Time</div>
            </div>
          </td>
        </tr>
      </table>

      ${sectionTable}

      <!-- Motivation -->
      <div style="background:#eff6ff;border-left:4px solid #667eea;border-radius:0 8px 8px 0;padding:14px 16px;margin-bottom:24px;">
        <p style="margin:0;font-size:15px;font-weight:600;color:#1d4ed8;">${motivation}</p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin-bottom:24px;">
        <a href="${resultUrl}" style="display:inline-block;background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 32px;border-radius:10px;">
          View Full Result &amp; Solutions →
        </a>
      </div>

      <p style="margin:0;font-size:13px;color:#94a3b8;text-align:center;">
        Your result card PDF is attached to this email.
      </p>
    </div>

    <!-- Footer -->
    <p style="text-align:center;font-size:12px;color:#94a3b8;margin:16px 0 0;">
      You're receiving this because you practiced on <a href="https://careerpilot.software" style="color:#667eea;">CareerPilot.software</a><br>
      &copy; ${new Date().getFullYear()} CareerPilot. All rights reserved.
    </p>
  </div>
</body>
</html>`;
}

// ── Public API ─────────────────────────────────────────────────────────────────
export async function sendResultEmail(opts: ResultEmailOptions): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    logger.warn('[email] EMAIL_USER or EMAIL_PASSWORD not set — skipping result email');
    return false;
  }

  try {
    const transporter = createTransporter();
    const safeTitle = opts.paperTitle.replace(/[^a-zA-Z0-9 ]/g, '').substring(0, 40).trim();
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `Result_${safeTitle}_${dateStr}.pdf`;

    const attachments: any[] = [];
    if (opts.pdfBuffer) {
      attachments.push({ filename, content: opts.pdfBuffer, contentType: 'application/pdf' });
    }

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `CareerPilot <${process.env.EMAIL_USER}>`,
      to: opts.to,
      subject: `Your Result: ${opts.paperTitle} — ${opts.percentage}% (${opts.score}/${opts.totalMarks})`,
      html: buildHtml(opts),
      attachments,
    });

    logger.info(`[email] Result email sent to ${opts.to} for attempt ${opts.attemptId}`);
    return true;
  } catch (err: any) {
    logger.error('[email] Failed to send result email:', err.message);
    return false;
  }
}
