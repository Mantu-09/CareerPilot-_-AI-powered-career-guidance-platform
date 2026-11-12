const fs = require('fs');
const file = 'frontend/src/features/college-finder/types/collegeFinder.types.ts';
let content = fs.readFileSync(file, 'utf8');

const target = `export interface CollegeProgramItem {
  id: string;
  name: string;
  degreeLevel: string;
  stream: string;
  specialization?: string | null;
  durationYears: number | null;
  intake: number | null;
  entranceExams: string[];
}`;

const replacement = `export interface ProgramIntakeHistoryItem {
  academicYear: string;
  intake: number;
  intakePrevious?: number | null;
  status: string;
  flags?: Record<string, any>;
}

export interface CollegeProgramItem {
  id: string;
  name: string;
  canonicalName?: string | null;
  degreeLevel: string;
  stream: string;
  specialization?: string | null;
  durationYears: number | null;
  intake: number | null;
  intakeCurrent?: number | null;
  intakePrevious?: number | null;
  affiliatingBody?: string | null;
  status?: string;
  flags?: Record<string, any>;
  academicYear?: string | null;
  verifiedStatus?: string | null;
  entranceExams: string[];
  intakeHistory?: ProgramIntakeHistoryItem[] | null;
}`;

const isCRLF = content.includes('\r\n');
const norm = content.replace(/\r\n/g, '\n');
const normTarget = target.replace(/\r\n/g, '\n');
const normReplacement = replacement.replace(/\r\n/g, '\n');

if (norm.includes(normTarget)) {
  const updated = norm.replace(normTarget, normReplacement);
  fs.writeFileSync(file, isCRLF ? updated.replace(/\n/g, '\r\n') : updated);
  console.log('✓ Updated CollegeProgramItem in collegeFinder.types.ts');
} else {
  console.log('Target not found in collegeFinder.types.ts');
}
