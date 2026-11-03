/**
 * College Finder — AICTE Importer Helpers
 *
 * Core parsing, column mapping, and classification functions for AICTE datasets.
 */

import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import { CfDegreeLevel } from './constants';

export interface AicteColumnMap {
  aicteId: string[];
  name: string[];
  state: string[];
  district: string[];
  city?: string[];
  program?: string[];
  degreeLevel?: string[];
  specialization?: string[];
  intake?: string[];
}

export function parseCsv(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let curr = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        curr += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        curr += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(curr.trim());
        curr = '';
      } else if (char === '\n' || (char === '\r' && next === '\n')) {
        row.push(curr.trim());
        if (row.some((c) => c.length > 0)) lines.push(row);
        row = [];
        curr = '';
        if (char === '\r') i++;
      } else {
        curr += char;
      }
    }
  }
  if (curr || row.length > 0) {
    row.push(curr.trim());
    if (row.some((c) => c.length > 0)) lines.push(row);
  }
  return lines;
}

export function loadAicteColumnMap(): AicteColumnMap {
  const configPath = path.resolve('config/aicte-column-map.json');
  if (fs.existsSync(configPath)) {
    try {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch {
      // fallback to defaults below
    }
  }
  return {
    aicteId: ['aicte id', 'permanent institute id', 'current application number', 'institution id', 'institute id'],
    name: ['name of the institution', 'institution name', 'institute name', 'college name', 'name'],
    state: ['state', 'state/ut', 'state name'],
    district: ['district', 'district name'],
    city: ['city', 'town', 'location'],
    program: ['programme', 'program', 'course', 'program name', 'course name'],
    degreeLevel: ['level', 'course level', 'degree level', 'program level'],
    specialization: ['specialization', 'course', 'discipline', 'branch', 'department'],
    intake: ['approved intake', 'intake', 'sanctioned intake', 'approved intake for the year', 'intake capacity'],
  };
}

export function findAicteHeaderIndex(
  rows: string[][],
  colMap: AicteColumnMap,
): {
  headerRowIndex: number;
  colIndices: {
    aicteId: number;
    name: number;
    state: number;
    district: number;
    city: number;
    program: number;
    degreeLevel: number;
    specialization: number;
    intake: number;
  };
} {
  for (let r = 0; r < Math.min(15, rows.length); r++) {
    const row = rows[r].map((c) => (c || '').toLowerCase().trim());
    let idIdx = -1;
    let nameIdx = -1;
    let stateIdx = -1;
    let distIdx = -1;
    let cityIdx = -1;
    let progIdx = -1;
    let lvlIdx = -1;
    let specIdx = -1;
    let intakeIdx = -1;

    for (let c = 0; c < row.length; c++) {
      const val = row[c];
      if (idIdx === -1 && colMap.aicteId.some((pat) => val === pat || val.includes(pat))) idIdx = c;
      if (nameIdx === -1 && colMap.name.some((pat) => val === pat || val.includes(pat))) nameIdx = c;
      if (stateIdx === -1 && colMap.state.some((pat) => val === pat || val.includes(pat))) stateIdx = c;
      if (distIdx === -1 && colMap.district.some((pat) => val === pat || val.includes(pat))) distIdx = c;
      if (cityIdx === -1 && colMap.city?.some((pat) => val === pat || val.includes(pat))) cityIdx = c;
      if (progIdx === -1 && colMap.program?.some((pat) => val === pat || val.includes(pat))) progIdx = c;
      if (lvlIdx === -1 && colMap.degreeLevel?.some((pat) => val === pat || val.includes(pat))) lvlIdx = c;
      if (specIdx === -1 && colMap.specialization?.some((pat) => val === pat || val.includes(pat))) specIdx = c;
      if (intakeIdx === -1 && colMap.intake?.some((pat) => val === pat || val.includes(pat))) intakeIdx = c;
    }

    if (nameIdx !== -1 && (stateIdx !== -1 || idIdx !== -1)) {
      return {
        headerRowIndex: r,
        colIndices: {
          aicteId: idIdx,
          name: nameIdx,
          state: stateIdx,
          district: distIdx,
          city: cityIdx,
          program: progIdx,
          degreeLevel: lvlIdx,
          specialization: specIdx,
          intake: intakeIdx,
        },
      };
    }
  }

  throw new Error('Could not identify AICTE header row within the first 15 rows.');
}

export function mapDegreeLevel(raw: string): CfDegreeLevel {
  const s = (raw || '').toLowerCase().trim();
  if (s.includes('diploma') || s.includes('polytechnic')) return 'diploma';
  if (
    s.includes('post graduate') ||
    s.includes('pg') ||
    s.includes('master') ||
    s.includes('m.tech') ||
    s.includes('m.e') ||
    s.includes('mba') ||
    s.includes('mca') ||
    s.includes('m.pharm') ||
    s.includes('m.arch')
  ) {
    return 'pg';
  }
  if (s.includes('phd') || s.includes('ph.d') || s.includes('doctorate') || s.includes('fellow')) {
    return 'phd';
  }
  return 'ug';
}

export function mapStream(raw: string): string | null {
  const s = (raw || '').toLowerCase().trim();
  if (s.includes('hotel') || s.includes('catering') || s.includes('travel') || s.includes('hospitality')) {
    return 'other';
  }
  if (s.includes('pharmacy') || s.includes('pharm')) {
    return 'pharmacy';
  }
  if (s.includes('management') || s.includes('mba') || s.includes('business')) {
    return 'management';
  }
  if (
    s.includes('computer') ||
    s.includes('mca') ||
    s.includes('engineer') ||
    s.includes('technol') ||
    s.includes('applied arts and crafts') ||
    s.includes('architecture') ||
    s.includes('design') ||
    s.includes('planning')
  ) {
    return 'engineering';
  }
  return null;
}

export function parseApprovalYear(academicYearStr: string): number {
  const match = (academicYearStr || '').match(/(\d{4})/);
  if (match) {
    return parseInt(match[1], 10);
  }
  return new Date().getFullYear();
}

export async function readInputRows(filePath: string): Promise<string[][]> {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.xlsx' || ext === '.xls') {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) return [];

    const rows: string[][] = [];
    worksheet.eachRow((row) => {
      const values = Array.isArray(row.values) ? row.values.slice(1) : [];
      rows.push(
        values.map((v) => {
          if (v === null || v === undefined) return '';
          if (typeof v === 'object' && 'text' in v) return String((v as any).text).trim();
          return String(v).trim();
        }),
      );
    });
    return rows;
  }

  const rawCsv = fs.readFileSync(filePath, 'utf8');
  return parseCsv(rawCsv);
}
