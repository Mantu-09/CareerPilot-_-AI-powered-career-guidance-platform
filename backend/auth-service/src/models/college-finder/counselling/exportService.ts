/**
 * College Finder — Counselling Export Service (Phase 5 Task 5 & 6)
 *
 * Implements:
 *   1. Plain CSV export of counselling choice sheet (portal-ready format).
 *   2. Printable HTML / PDF worksheet.
 *   3. RFC 5545 iCalendar (.ics) calendar export for counselling events.
 */

export interface ExportChoiceItem {
  position: number;
  instituteCode?: string | null;
  collegeName: string;
  programName: string;
  programCode?: string | null;
  quota: string;
  seatType: string;
  genderPool: string;
  rankBasis?: string | null;
  probabilityBand: string;
  admissionProbability: number;
  marginalProbability: number;
  isPinned?: boolean;
  userNotes?: string | null;
}

export interface ChoiceListMeta {
  title: string;
  counsellingAuthority: string;
  examCode: string;
  year: number;
  totalChoices: number;
  generatedAt?: string;
}

export interface CalendarEvent {
  id: string;
  examCode: string;
  year: number;
  round: number | null;
  eventType: string;
  startsAt: Date | string | null;
  endsAt: Date | string | null;
  url?: string | null;
}

/**
 * Generates plain CSV for counselling choice list.
 */
export function generateChoiceListCsv(meta: ChoiceListMeta, items: ExportChoiceItem[]): string {
  const headers = [
    'Choice No',
    'Institute Code',
    'Institute Name',
    'Program Name',
    'Quota',
    'Seat Type',
    'Gender Pool',
    'Rank Basis',
    'Probability Band',
    'Admission Chance (%)',
    'Marginal Chance (%)',
    'Pinned',
    'Notes',
  ];

  const rows = items.map(item => {
    const chancePct = (item.admissionProbability * 100).toFixed(1);
    const marginalPct = (item.marginalProbability * 100).toFixed(1);

    const values = [
      item.position,
      item.instituteCode || '',
      escapeCsv(item.collegeName),
      escapeCsv(item.programName),
      item.quota,
      item.seatType,
      item.genderPool,
      item.rankBasis || 'common_rank',
      item.probabilityBand,
      chancePct,
      marginalPct,
      item.isPinned ? 'YES' : 'NO',
      escapeCsv(item.userNotes || ''),
    ];

    return values.join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}

function escapeCsv(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

/**
 * Generates clean printable HTML worksheet for candidate offline verification.
 */
export function generatePrintableWorksheetHtml(meta: ChoiceListMeta, items: ExportChoiceItem[]): string {
  const dateStr = meta.generatedAt || new Date().toLocaleDateString('en-IN', { dateStyle: 'long' });

  const rowsHtml = items
    .map(
      item => `
    <tr>
      <td style="text-align: center; font-weight: bold;">${item.position}</td>
      <td style="font-family: monospace;">${item.instituteCode || '-'}</td>
      <td><strong>${escapeHtml(item.collegeName)}</strong></td>
      <td>${escapeHtml(item.programName)}</td>
      <td>${item.quota}</td>
      <td>${item.seatType}</td>
      <td>${item.genderPool}</td>
      <td style="text-align: center;">
        <span class="badge ${item.probabilityBand}">${item.probabilityBand.replace('_', ' ')}</span>
      </td>
      <td style="text-align: center; width: 40px;">[ &nbsp; ]</td>
    </tr>
  `,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(meta.title)} — Official Counselling Worksheet</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 20px; color: #1e293b; font-size: 13px; line-height: 1.4; }
    h1 { margin: 0 0 4px 0; font-size: 20px; }
    .meta { color: #64748b; margin-bottom: 16px; font-size: 12px; }
    .warning { background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 10px 14px; margin-bottom: 16px; color: #991b1b; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { background: #f1f5f9; padding: 8px 10px; text-align: left; border: 1px solid #cbd5e1; font-weight: 600; font-size: 12px; }
    td { padding: 6px 10px; border: 1px solid #e2e8f0; vertical-align: top; }
    tr:nth-child(even) { background: #f8fafc; }
    .badge { padding: 2px 6px; border-radius: 4px; font-size: 11px; text-transform: capitalize; }
    .badge.very_likely, .badge.likely { background: #dcfce7; color: #166534; }
    .badge.borderline { background: #fef9c3; color: #854d0e; }
    .badge.unlikely, .badge.long_shot { background: #fee2e2; color: #991b1b; }
    @media print {
      body { margin: 0; font-size: 11px; }
      .warning { border: 1px solid #000; }
      th { background: #eee !important; color: #000; }
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(meta.title)}</h1>
  <div class="meta">
    Authority: <strong>${escapeHtml(meta.counsellingAuthority)}</strong> &nbsp;|&nbsp;
    Exam: <strong>${escapeHtml(meta.examCode)}</strong> &nbsp;|&nbsp;
    Year: <strong>${meta.year}</strong> &nbsp;|&nbsp;
    Total Choices: <strong>${items.length}</strong> &nbsp;|&nbsp;
    Generated: <strong>${dateStr}</strong>
  </div>

  <div class="warning">
    <strong>OFFICIAL COUNSELLING INSTRUCTION:</strong> This document is a draft worksheet prepared on CareerPilot College Finder.
    Verify each institute and program code verbatim on the official portal (${escapeHtml(meta.counsellingAuthority)}) before locking your choices.
    Past cutoffs do not guarantee future admissions.
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 45px; text-align: center;">No.</th>
        <th style="width: 80px;">Inst Code</th>
        <th>Institute Name</th>
        <th>Academic Program</th>
        <th style="width: 50px;">Quota</th>
        <th style="width: 60px;">Seat Type</th>
        <th style="width: 70px;">Gender</th>
        <th style="width: 85px; text-align: center;">Chance</th>
        <th style="width: 45px; text-align: center;">Done</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Generates RFC 5545 standard iCalendar (.ics) format string.
 */
export function generateCounsellingEventsIcs(events: CalendarEvent[]): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CareerPilot//College Finder Counselling Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Counselling Schedule (CareerPilot)',
    'X-WR-TIMEZONE:Asia/Kolkata',
  ];

  const nowStamp = formatIcsDate(new Date());

  for (const ev of events) {
    if (!ev.startsAt) continue; // Skip TBA events in ICS calendar

    const startDate = new Date(ev.startsAt);
    const endDate = ev.endsAt ? new Date(ev.endsAt) : new Date(startDate.getTime() + 2 * 3600 * 1000);

    const roundText = ev.round != null ? `Round ${ev.round}` : 'General';
    const summary = `[${ev.examCode}] ${roundText} ${capitalize(ev.eventType.replace('_', ' '))}`;
    const description = `Official counselling event for ${ev.examCode} (${roundText}): ${ev.eventType.replace('_', ' ')}. More details: ${ev.url || 'Official Portal'}`;

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:cf-event-${ev.id}@careerpilot.org`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART:${formatIcsDate(startDate)}`);
    lines.push(`DTEND:${formatIcsDate(endDate)}`);
    lines.push(`SUMMARY:${summary}`);
    lines.push(`DESCRIPTION:${description}`);
    if (ev.url) lines.push(`URL:${ev.url}`);

    // Alarm reminder 1 day before
    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-P1D');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:Reminder: ${summary} starts tomorrow`);
    lines.push('END:VALARM');

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function formatIcsDate(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
