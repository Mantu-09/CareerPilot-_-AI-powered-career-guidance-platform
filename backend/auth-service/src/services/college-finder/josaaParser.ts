/**
 * College Finder — JoSAA Opening & Closing Rank (OR-CR) File Parser
 * Phase 2 Task 2: Parses JoSAA official files (HTML table and CSV),
 * handles preparatory ranks ('P' suffix), assigns rank_kind, and standardizes records.
 */

export interface JosaaNormalizedRow {
  institute_name_raw: string;
  program_raw: string;
  quota: string;
  seat_type: string;
  gender_pool: string;
  opening_rank: number;
  closing_rank: number;
  is_preparatory: boolean;
  year: number;
  round: string;
  rank_kind: 'JEE-Advanced' | 'JEE-Main-CRL';
  rank_basis: 'common_rank' | 'category_rank' | null;
}

export interface ParseOptions {
  defaultYear?: number;
  defaultRound?: string | number;
}

/**
 * Checks whether an institute is an IIT (JEE-Advanced) or NIT/IIIT/GFTI (JEE-Main).
 */
export function determineRankKind(instituteName: string): 'JEE-Advanced' | 'JEE-Main-CRL' {
  const norm = (instituteName || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (
    norm.includes('indian institute of technology') ||
    /\biit\b/i.test(norm)
  ) {
    return 'JEE-Advanced';
  }
  return 'JEE-Main-CRL';
}

/**
 * Determines whether a seat category belongs to Common Rank List (CRL) or Category Rank.
 * Based strictly on official JoSAA footnote:
 * "Opening/Closing Ranks for Open Seats represent CRL. Opening/Closing Ranks for EWS, OBC-NCL, SC and ST Seats represent respective Category Ranks. Opening/Closing Ranks for PwD Seats represent PwD Ranks within Respective Categories."
 *
 * Any PwD seats (e.g. OPEN (PwD), OBC-NCL (PwD)) represent specialized PwD sub-category lists,
 * so they are classified as unknown (null). Any unstated category also returns null.
 */
export function determineRankBasis(seatType: string): 'common_rank' | 'category_rank' | null {
  const norm = (seatType || '').trim().toUpperCase();
  if (norm === 'OPEN') {
    return 'common_rank';
  }
  if (norm === 'EWS' || norm === 'OBC-NCL' || norm === 'SC' || norm === 'ST') {
    return 'category_rank';
  }
  return null;
}

/**
 * Parses rank string into positive integer and preparatory flag.
 * Examples:
 *   "1234"  -> { rank: 1234, isPreparatory: false }
 *   "1234P" -> { rank: 1234, isPreparatory: true }
 *   "  56 " -> { rank: 56, isPreparatory: false }
 */
export function parseRankValue(raw: string | number): { rank: number; isPreparatory: boolean } {
  if (typeof raw === 'number') {
    if (isNaN(raw) || raw <= 0) {
      throw new Error(`Invalid numeric rank value: ${raw}`);
    }
    return { rank: Math.floor(raw), isPreparatory: false };
  }

  const str = String(raw || '').trim();
  if (!str) {
    throw new Error('Rank value cannot be empty');
  }

  const isPreparatory = /p$/i.test(str);
  const cleanStr = str.replace(/p$/i, '').trim();
  const rank = parseInt(cleanStr, 10);

  if (isNaN(rank) || rank <= 0) {
    throw new Error(`Invalid rank value: "${str}"`);
  }

  return { rank, isPreparatory };
}

/**
 * Normalizes gender pool string to standard representation.
 */
export function normalizeGenderPool(raw: string): string {
  const clean = (raw || '').trim().toLowerCase();
  if (clean.includes('female')) {
    return 'Female-only (including Supernumerary)';
  }
  return 'Gender-Neutral';
}

/**
 * Normalizes seat type / category.
 */
export function normalizeSeatType(raw: string): string {
  const clean = (raw || '').trim();
  if (/^open\s*\(pwd\)$/i.test(clean)) return 'OPEN (PwD)';
  if (/^obc-ncl\s*\(pwd\)$/i.test(clean)) return 'OBC-NCL (PwD)';
  if (/^sc\s*\(pwd\)$/i.test(clean)) return 'SC (PwD)';
  if (/^st\s*\(pwd\)$/i.test(clean)) return 'ST (PwD)';
  if (/^ews\s*\(pwd\)$/i.test(clean)) return 'EWS (PwD)';
  return clean.toUpperCase();
}

/**
 * Normalizes quota string.
 */
export function normalizeQuota(raw: string): string {
  return (raw || '').trim().toUpperCase();
}

/**
 * Parses JoSAA HTML export/table content.
 */
export function parseJosaaHtml(
  htmlContent: string,
  optionsOrYear: ParseOptions | number = {},
  maybeRound?: string | number,
): JosaaNormalizedRow[] {
  const options: ParseOptions =
    typeof optionsOrYear === 'number'
      ? { defaultYear: optionsOrYear, defaultRound: maybeRound }
      : (optionsOrYear || {});
  const rows: JosaaNormalizedRow[] = [];

  // Match <tr> elements
  const trMatches = htmlContent.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
  if (!trMatches || trMatches.length === 0) {
    return rows;
  }

  let headerIndices: {
    institute?: number;
    program?: number;
    quota?: number;
    seatType?: number;
    gender?: number;
    openingRank?: number;
    closingRank?: number;
    year?: number;
    round?: number;
  } = {};

  let headerFound = false;

  for (const tr of trMatches) {
    // Extract <th> or <td> cells
    const cellMatches = tr.match(/<(td|th)[^>]*>([\s\S]*?)<\/\1>/gi);
    if (!cellMatches) continue;

    const cells = cellMatches.map((c) =>
      c
        .replace(/<(td|th)[^>]*>/i, '')
        .replace(/<\/(td|th)>/i, '')
        .replace(/<[^>]+>/g, '') // strip inner HTML tags
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .trim(),
    );

    if (!headerFound) {
      // Look for table header row
      const lowerCells = cells.map((c) => c.toLowerCase());
      const hasInstitute = lowerCells.some((c) => c.includes('institute'));
      const hasProgram = lowerCells.some((c) => c.includes('program') || c.includes('academic'));
      const hasRank = lowerCells.some((c) => c.includes('rank') || c.includes('closing'));

      if (hasInstitute && hasProgram && hasRank) {
        headerFound = true;
        lowerCells.forEach((c, idx) => {
          if (c.includes('institute')) headerIndices.institute = idx;
          else if (c.includes('program') || c.includes('academic')) headerIndices.program = idx;
          else if (c.includes('quota')) headerIndices.quota = idx;
          else if (c.includes('seat') || c.includes('category')) headerIndices.seatType = idx;
          else if (c.includes('gender')) headerIndices.gender = idx;
          else if (c.includes('opening')) headerIndices.openingRank = idx;
          else if (c.includes('closing')) headerIndices.closingRank = idx;
          else if (c.includes('round')) headerIndices.round = idx;
          else if (c.includes('year')) headerIndices.year = idx;
        });
        continue;
      }
    }

    if (!headerFound) continue;

    // Data row
    if (
      headerIndices.institute === undefined ||
      headerIndices.program === undefined ||
      headerIndices.closingRank === undefined
    ) {
      continue;
    }

    const instituteRaw = cells[headerIndices.institute] || '';
    const programRaw = cells[headerIndices.program] || '';
    if (!instituteRaw || !programRaw) continue;

    const quotaRaw = headerIndices.quota !== undefined ? cells[headerIndices.quota] || 'AI' : 'AI';
    const seatTypeRaw = headerIndices.seatType !== undefined ? cells[headerIndices.seatType] || 'OPEN' : 'OPEN';
    const genderRaw = headerIndices.gender !== undefined ? cells[headerIndices.gender] || 'Gender-Neutral' : 'Gender-Neutral';
    const openingRankStr = headerIndices.openingRank !== undefined ? cells[headerIndices.openingRank] : cells[headerIndices.closingRank];
    const closingRankStr = cells[headerIndices.closingRank];

    if (!closingRankStr) continue;

    try {
      const closing = parseRankValue(closingRankStr);
      const opening = openingRankStr ? parseRankValue(openingRankStr) : closing;

      // Validation check: opening rank <= closing rank on same scale
      if (!opening.isPreparatory && !closing.isPreparatory && opening.rank > closing.rank) {
        throw new Error(
          `Validation breach: opening rank (${opening.rank}) > closing rank (${closing.rank}) for ${instituteRaw} - ${programRaw}`,
        );
      }
      if (opening.isPreparatory && closing.isPreparatory && opening.rank > closing.rank) {
        throw new Error(
          `Validation breach: opening preparatory rank (${opening.rank}P) > closing preparatory rank (${closing.rank}P) for ${instituteRaw} - ${programRaw}`,
        );
      }

      const rowYear =
        headerIndices.year !== undefined && cells[headerIndices.year]
          ? parseInt(cells[headerIndices.year], 10)
          : options.defaultYear || 2026;

      const rowRound =
        headerIndices.round !== undefined && cells[headerIndices.round]
          ? String(cells[headerIndices.round]).replace(/^round\s*/i, '').trim()
          : String(options.defaultRound || '1');

      const isPrep = opening.isPreparatory || closing.isPreparatory;
      const rankKind = determineRankKind(instituteRaw);
      const normalizedSeatType = normalizeSeatType(seatTypeRaw);
      const rankBasis = determineRankBasis(normalizedSeatType);

      rows.push({
        institute_name_raw: instituteRaw,
        program_raw: programRaw,
        quota: normalizeQuota(quotaRaw),
        seat_type: normalizedSeatType,
        gender_pool: normalizeGenderPool(genderRaw),
        opening_rank: opening.rank,
        closing_rank: closing.rank,
        is_preparatory: isPrep,
        year: rowYear,
        round: rowRound,
        rank_kind: rankKind,
        rank_basis: rankBasis,
      });
    } catch (err: any) {
      // Re-throw validation breach, skip unparseable malformed text
      if (err.message?.includes('Validation breach')) {
        throw err;
      }
    }
  }

  return rows;
}

/**
 * Parses JoSAA CSV / TSV content.
 */
export function parseJosaaCsv(
  csvContent: string,
  optionsOrYear: ParseOptions | number = {},
  maybeRound?: string | number,
): JosaaNormalizedRow[] {
  const options: ParseOptions =
    typeof optionsOrYear === 'number'
      ? { defaultYear: optionsOrYear, defaultRound: maybeRound }
      : (optionsOrYear || {});
  const rows: JosaaNormalizedRow[] = [];
  const lines = csvContent.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return rows;

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(delimiter).map((h) => h.replace(/^["']|["']$/g, '').trim().toLowerCase());

  const getIdx = (patterns: string[]): number =>
    headers.findIndex((h) => patterns.some((p) => h.includes(p)));

  const instituteIdx = getIdx(['institute']);
  const programIdx = getIdx(['program', 'academic']);
  const quotaIdx = getIdx(['quota']);
  const seatTypeIdx = getIdx(['seat', 'category']);
  const genderIdx = getIdx(['gender']);
  const openingIdx = getIdx(['opening']);
  const closingIdx = getIdx(['closing']);
  const yearIdx = getIdx(['year']);
  const roundIdx = getIdx(['round']);

  if (instituteIdx === -1 || programIdx === -1 || closingIdx === -1) {
    throw new Error('JoSAA CSV missing mandatory headers: Institute, Program, Closing Rank');
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // Split respecting quotes
    const cells: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let charIdx = 0; charIdx < line.length; charIdx++) {
      const char = line[charIdx];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        cells.push(cur.replace(/^["']|["']$/g, '').trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    cells.push(cur.replace(/^["']|["']$/g, '').trim());

    const instituteRaw = cells[instituteIdx] || '';
    const programRaw = cells[programIdx] || '';
    const closingRankStr = cells[closingIdx] || '';

    if (!instituteRaw || !programRaw || !closingRankStr) continue;

    const quotaRaw = quotaIdx !== -1 ? cells[quotaIdx] || 'AI' : 'AI';
    const seatTypeRaw = seatTypeIdx !== -1 ? cells[seatTypeIdx] || 'OPEN' : 'OPEN';
    const genderRaw = genderIdx !== -1 ? cells[genderIdx] || 'Gender-Neutral' : 'Gender-Neutral';
    const openingRankStr = openingIdx !== -1 ? cells[openingIdx] : closingRankStr;

    const closing = parseRankValue(closingRankStr);
    const opening = openingRankStr ? parseRankValue(openingRankStr) : closing;

    if (!opening.isPreparatory && !closing.isPreparatory && opening.rank > closing.rank) {
      throw new Error(
        `Validation breach: opening rank (${opening.rank}) > closing rank (${closing.rank}) at row ${i + 1} (${instituteRaw})`,
      );
    }
    if (opening.isPreparatory && closing.isPreparatory && opening.rank > closing.rank) {
      throw new Error(
        `Validation breach: opening preparatory rank (${opening.rank}P) > closing preparatory rank (${closing.rank}P) at row ${i + 1} (${instituteRaw})`,
      );
    }

    const rowYear =
      yearIdx !== -1 && cells[yearIdx]
        ? parseInt(cells[yearIdx], 10)
        : options.defaultYear || 2026;

    const rowRound =
      roundIdx !== -1 && cells[roundIdx]
        ? String(cells[roundIdx]).replace(/^round\s*/i, '').trim()
        : String(options.defaultRound || '1');

    const normalizedSeatType = normalizeSeatType(seatTypeRaw);
    const rankBasis = determineRankBasis(normalizedSeatType);

    rows.push({
      institute_name_raw: instituteRaw,
      program_raw: programRaw,
      quota: normalizeQuota(quotaRaw),
      seat_type: normalizedSeatType,
      gender_pool: normalizeGenderPool(genderRaw),
      opening_rank: opening.rank,
      closing_rank: closing.rank,
      is_preparatory: opening.isPreparatory || closing.isPreparatory,
      year: rowYear,
      round: rowRound,
      rank_kind: determineRankKind(instituteRaw),
      rank_basis: rankBasis,
    });
  }

  return rows;
}
