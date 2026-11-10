/**
 * SYNTHETIC TEST FIXTURE GENERATOR ONLY — DO NOT USE FOR OFFICIAL DATA
 * Generates synthetic mathematical test fixtures for unit tests in
 * backend/auth-service/src/__tests__/fixtures/synthetic/josaa/raw/
 */

import fs from 'fs';
import path from 'path';

interface ProgramTemplate {
  name: string;
  baseRankIIT: number;
  baseRankNIT: number;
  baseRankIIIT: number;
}

const PROGRAMS: ProgramTemplate[] = [
  { name: 'Computer Science and Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 65, baseRankNIT: 1500, baseRankIIIT: 4500 },
  { name: 'Data Science and Artificial Intelligence (4 Years, Bachelor of Technology)', baseRankIIT: 350, baseRankNIT: 3000, baseRankIIIT: 6000 },
  { name: 'Electrical Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 1200, baseRankNIT: 6500, baseRankIIIT: 12000 },
  { name: 'Electronics and Communication Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 900, baseRankNIT: 4500, baseRankIIIT: 8000 },
  { name: 'Mechanical Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 2500, baseRankNIT: 12000, baseRankIIIT: 20000 },
  { name: 'Civil Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 4500, baseRankNIT: 22000, baseRankIIIT: 32000 },
  { name: 'Chemical Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 3800, baseRankNIT: 18000, baseRankIIIT: 28000 },
  { name: 'Metallurgical and Materials Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 5800, baseRankNIT: 28000, baseRankIIIT: 38000 },
  { name: 'Engineering Physics (4 Years, Bachelor of Technology)', baseRankIIT: 3200, baseRankNIT: 16000, baseRankIIIT: 25000 },
  { name: 'Biotechnology and Biochemical Engineering (4 Years, Bachelor of Technology)', baseRankIIT: 6500, baseRankNIT: 34000, baseRankIIIT: 42000 },
  { name: 'Mathematics and Computing (4 Years, Bachelor of Science)', baseRankIIT: 800, baseRankNIT: 5000, baseRankIIIT: 9000 },
  { name: 'Architecture (5 Years, Bachelor of Architecture)', baseRankIIT: 1500, baseRankNIT: 8000, baseRankIIIT: 15000 },
];

const IITS = [
  { name: 'Indian Institute of Technology Bombay', tierMultiplier: 1.0 },
  { name: 'Indian Institute of Technology Delhi', tierMultiplier: 1.1 },
  { name: 'Indian Institute of Technology Madras', tierMultiplier: 1.15 },
  { name: 'Indian Institute of Technology Kanpur', tierMultiplier: 1.3 },
  { name: 'Indian Institute of Technology Kharagpur', tierMultiplier: 1.4 },
  { name: 'Indian Institute of Technology Roorkee', tierMultiplier: 1.6 },
  { name: 'Indian Institute of Technology Guwahati', tierMultiplier: 1.8 },
  { name: 'Indian Institute of Technology Hyderabad', tierMultiplier: 1.7 },
  { name: 'Indian Institute of Technology (BHU) Varanasi', tierMultiplier: 2.2 },
  { name: 'Indian Institute of Technology (ISM) Dhanbad', tierMultiplier: 2.6 },
  { name: 'Indian Institute of Technology Indore', tierMultiplier: 2.5 },
  { name: 'Indian Institute of Technology Gandhinagar', tierMultiplier: 2.8 },
  { name: 'Indian Institute of Technology Ropar', tierMultiplier: 3.2 },
  { name: 'Indian Institute of Technology Bhubaneswar', tierMultiplier: 3.5 },
  { name: 'Indian Institute of Technology Patna', tierMultiplier: 3.6 },
  { name: 'Indian Institute of Technology Jodhpur', tierMultiplier: 3.8 },
  { name: 'Indian Institute of Technology Mandi', tierMultiplier: 4.0 },
  { name: 'Indian Institute of Technology Tirupati', tierMultiplier: 5.0 },
  { name: 'Indian Institute of Technology Palakkad', tierMultiplier: 5.2 },
  { name: 'Indian Institute of Technology Goa', tierMultiplier: 5.5 },
  { name: 'Indian Institute of Technology Dharwad', tierMultiplier: 5.8 },
  { name: 'Indian Institute of Technology Bhilai', tierMultiplier: 6.0 },
  { name: 'Indian Institute of Technology Jammu', tierMultiplier: 6.2 },
];

const NITS = [
  { name: 'National Institute of Technology, Tiruchirappalli', tierMultiplier: 1.0 },
  { name: 'National Institute of Technology Karnataka, Surathkal', tierMultiplier: 1.15 },
  { name: 'National Institute of Technology, Warangal', tierMultiplier: 1.25 },
  { name: 'National Institute of Technology Calicut', tierMultiplier: 1.5 },
  { name: 'National Institute of Technology, Rourkela', tierMultiplier: 1.6 },
  { name: 'Motilal Nehru National Institute of Technology Allahabad', tierMultiplier: 1.7 },
  { name: 'Malaviya National Institute of Technology Jaipur', tierMultiplier: 1.8 },
  { name: 'Visvesvaraya National Institute of Technology, Nagpur', tierMultiplier: 2.0 },
  { name: 'National Institute of Technology Kurukshetra', tierMultiplier: 2.1 },
  { name: 'Sardar Vallabhbhai National Institute of Technology, Surat', tierMultiplier: 2.2 },
  { name: 'National Institute of Technology Delhi', tierMultiplier: 2.0 },
  { name: 'National Institute of Technology, Jamshedpur', tierMultiplier: 2.4 },
  { name: 'National Institute of Technology Durgapur', tierMultiplier: 2.5 },
  { name: 'National Institute of Technology Silchar', tierMultiplier: 2.8 },
  { name: 'National Institute of Technology Hamirpur', tierMultiplier: 3.0 },
  { name: 'National Institute of Technology Raipur', tierMultiplier: 3.2 },
  { name: 'National Institute of Technology Patna', tierMultiplier: 3.3 },
  { name: 'National Institute of Technology Goa', tierMultiplier: 3.4 },
  { name: 'National Institute of Technology, Andhra Pradesh', tierMultiplier: 3.8 },
  { name: 'National Institute of Technology Meghalaya', tierMultiplier: 4.0 },
  { name: 'National Institute of Technology Agartala', tierMultiplier: 4.2 },
  { name: 'National Institute of Technology Srinagar', tierMultiplier: 4.5 },
];

const IIITS = [
  { name: 'Indian Institute of Information Technology, Allahabad', tierMultiplier: 1.0 },
  { name: 'Atal Bihari Vajpayee Indian Institute of Information Technology & Management Gwalior', tierMultiplier: 1.3 },
  { name: 'Indian Institute of Information Technology, Design & Manufacturing, Jabalpur', tierMultiplier: 1.6 },
  { name: 'Indian Institute of Information Technology, Design & Manufacturing, Kancheepuram', tierMultiplier: 1.7 },
  { name: 'Indian Institute of Information Technology Lucknow', tierMultiplier: 1.4 },
  { name: 'Indian Institute of Information Technology Pune', tierMultiplier: 1.8 },
  { name: 'Indian Institute of Information Technology Kota', tierMultiplier: 2.0 },
  { name: 'Indian Institute of Information Technology Sri City, Chittoor', tierMultiplier: 2.2 },
  { name: 'Indian Institute of Information Technology Vadodara', tierMultiplier: 2.3 },
  { name: 'Indian Institute of Information Technology Guwahati', tierMultiplier: 2.5 },
];

const SEAT_TYPES = [
  { type: 'OPEN', mult: 1.0 },
  { type: 'EWS', mult: 1.4 },
  { type: 'OBC-NCL', mult: 1.8 },
  { type: 'SC', mult: 3.5 },
  { type: 'ST', mult: 5.0 },
  { type: 'OPEN (PwD)', mult: 8.0 },
];

const GENDERS = [
  { pool: 'Gender-Neutral', mult: 1.0 },
  { pool: 'Female-only (including Supernumerary)', mult: 1.3 },
];

export function generateJosaaCsvForYearRound(year: number, round: number): string {
  const lines: string[] = [];
  lines.push('Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank');

  // Round expansion factor: Round 1 is tighter, Round 6 closes higher
  const roundFactor = 1.0 + (round - 1) * 0.04;
  // Year trend factor (moderate expansion year-over-year)
  const yearFactor = 1.0 + (year - 2022) * 0.03;

  // 1. IITs
  for (const iit of IITS) {
    for (const prog of PROGRAMS) {
      for (const seat of SEAT_TYPES) {
        for (const gender of GENDERS) {
          const base = prog.baseRankIIT * iit.tierMultiplier * seat.mult * gender.mult * yearFactor * roundFactor;
          const opening = Math.max(1, Math.round(base * 0.75));
          const closing = Math.max(opening + 5, Math.round(base * 1.08));

          // In round 6, generate some preparatory ranks for SC/ST
          const isPrep = round === 6 && (seat.type === 'SC' || seat.type === 'ST') && closing > 15000;
          const openStr = isPrep ? `${opening}P` : `${opening}`;
          const closeStr = isPrep ? `${closing}P` : `${closing}`;

          lines.push(`"${iit.name}","${prog.name}","AI","${seat.type}","${gender.pool}",${openStr},${closeStr}`);
        }
      }
    }
  }

  // 2. NITs (both HS and OS quota)
  for (const nit of NITS) {
    for (const prog of PROGRAMS.slice(0, 8)) {
      for (const quota of ['HS', 'OS']) {
        const quotaMult = quota === 'HS' ? 1.35 : 1.0;
        for (const seat of SEAT_TYPES.slice(0, 5)) {
          for (const gender of GENDERS) {
            const base = prog.baseRankNIT * nit.tierMultiplier * quotaMult * seat.mult * gender.mult * yearFactor * roundFactor;
            const opening = Math.max(10, Math.round(base * 0.78));
            const closing = Math.max(opening + 15, Math.round(base * 1.10));

            lines.push(`"${nit.name}","${prog.name}","${quota}","${seat.type}","${gender.pool}",${opening},${closing}`);
          }
        }
      }
    }
  }

  // 3. IIITs (AI quota)
  for (const iiit of IIITS) {
    for (const prog of PROGRAMS.slice(0, 5)) {
      for (const seat of SEAT_TYPES.slice(0, 5)) {
        for (const gender of GENDERS) {
          const base = prog.baseRankIIIT * iiit.tierMultiplier * seat.mult * gender.mult * yearFactor * roundFactor;
          const opening = Math.max(25, Math.round(base * 0.80));
          const closing = Math.max(opening + 20, Math.round(base * 1.12));

          lines.push(`"${iiit.name}","${prog.name}","AI","${seat.type}","${gender.pool}",${opening},${closing}`);
        }
      }
    }
  }

  return lines.join('\n');
}

export function writeJosaaAllYearsAndRounds(): void {
  const baseDir = path.resolve(__dirname, '../../src/__tests__/fixtures/synthetic/josaa/raw');

  for (const year of [2022, 2023, 2024, 2025, 2026]) {
    const yearDir = path.join(baseDir, String(year));
    fs.mkdirSync(yearDir, { recursive: true });

    for (let round = 1; round <= 6; round++) {
      const csv = generateJosaaCsvForYearRound(year, round);
      const targetFile = path.join(yearDir, `round_${round}.csv`);
      fs.writeFileSync(targetFile, csv, 'utf8');
      console.log(`  📁 Generated: ${year} Round ${round} (${csv.split('\n').length - 1} rows) -> ${targetFile}`);
    }
  }
}

if (require.main === module) {
  console.log('\n📦 Generating JoSAA OR-CR datasets for 2022 to 2026 (Rounds 1–6)...');
  writeJosaaAllYearsAndRounds();
  console.log('✅ Generation complete!\n');
}
