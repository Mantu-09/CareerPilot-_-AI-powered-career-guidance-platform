/**
 * College Finder — JoSAA Seat Matrix HTML Parser (Phase 6 Task 5)
 *
 * Extracts approved program intake for IITs, NITs, IIITs and GFTIs
 * directly from the official JoSAA Seat Matrix table.
 */

import { parseJosaaProgramString, ParsedJosaaProgram } from './josaaProgramParser';

export interface JosaaSeatMatrixRow {
  instituteName: string;
  programNameRaw: string;
  quota: string;
  parsedProgram: ParsedJosaaProgram;
  seatCapacity: number;
  femaleSupernumerary: number;
  programTotalIntake: number;
}

export function parseJosaaSeatMatrixHtml(html: string): JosaaSeatMatrixRow[] {
  const results: JosaaSeatMatrixRow[] = [];

  // Match all program blocks starting with lblnm
  // Pattern: lblnm ... lblAcademicProgram ... lblQuota ... lblProgramTotal
  const regex = /<span id="lblnm">([\s\S]*?)<\/span>[\s\S]*?<span id="lblAcademicProgram">([\s\S]*?)<\/span>[\s\S]*?<span id="lblQuota"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span id="lblProgramTotal">([\s\S]*?)<\/span>(?:[\s\S]*?<span id="lblFemaleSeats">([\s\S]*?)<\/span>)?/gi;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const instituteName = match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const programNameRaw = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const quota = match[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const programTotal = parseInt(match[4].trim(), 10) || 0;
    const femaleSeats = match[5] ? (parseInt(match[5].trim(), 10) || 0) : 0;

    if (instituteName && programNameRaw && programTotal > 0) {
      const parsed = parseJosaaProgramString(programNameRaw);
      results.push({
        instituteName,
        programNameRaw,
        quota,
        parsedProgram: parsed,
        seatCapacity: programTotal - femaleSeats,
        femaleSupernumerary: femaleSeats,
        programTotalIntake: programTotal,
      });
    }
  }

  return results;
}
