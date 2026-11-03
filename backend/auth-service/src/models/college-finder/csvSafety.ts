/**
 * College Finder — Safe CSV Parsing & Neutralization
 *
 * Enforces upload safety rules:
 *   • Strip UTF-8 / UTF-16 Byte Order Mark (BOM).
 *   • Max 20,000 rows rejection.
 *   • Neutralize CSV injection cells (leading =, +, -, @, \t, \r).
 *   • Pure data parsing (no formula evaluation).
 *   • RFC 4180 compliant (handles quotes, commas, escaped quotes).
 */

/**
 * Strip leading Byte Order Mark (BOM) from string.
 */
export function stripBom(content: string): string {
  if (!content) return '';
  if (content.charCodeAt(0) === 0xfeff) {
    return content.slice(1);
  }
  return content;
}

/**
 * Neutralize dangerous spreadsheet formula injection triggers:
 * If string starts with '=', '+', '-', '@', '\t', '\r', prefix with single quote "'".
 * This forces spreadsheet software to treat the cell as literal text rather than executable formula.
 */
export function neutralizeCsvCell(cellValue: string): string {
  if (typeof cellValue !== 'string') return cellValue;
  if (/^[=+\-@\t\r]/.test(cellValue)) {
    if (cellValue.startsWith("'")) return cellValue;
    return `'${cellValue}`;
  }
  const trimmed = cellValue.trim();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    // If it's already safely single-quoted, leave it
    if (trimmed.startsWith("'")) return trimmed;
    return `'${trimmed}`;
  }
  return trimmed;
}

/**
 * Normalize CSV column header to snake_case identifier.
 * E.g., "AISHE Code" -> "aishe_code", "Amount (INR)" -> "amount_inr"
 */
export function normalizeCsvHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, '_');
}

/**
 * Parse an RFC 4180 CSV string into records with injection neutralization.
 */
export function parseCsvRecords(
  rawContent: string,
  maxRows: number = 20000,
): {
  headers: string[];
  records: Array<{ rowNumber: number; data: Record<string, string> }>;
  error?: string;
} {
  const content = stripBom(rawContent);
  if (!content.trim()) {
    return { headers: [], records: [], error: 'CSV file is empty' };
  }

  const lines: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const nextChar = content[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote: "" -> "
          currentField += '"';
          i++;
        } else {
          // Closing quote
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r') {
        if (nextChar === '\n') {
          i++; // consume CRLF
        }
        currentRow.push(currentField);
        currentField = '';
        if (currentRow.some((c) => c.trim().length > 0)) {
          lines.push(currentRow);
        }
        currentRow = [];
      } else if (char === '\n') {
        currentRow.push(currentField);
        currentField = '';
        if (currentRow.some((c) => c.trim().length > 0)) {
          lines.push(currentRow);
        }
        currentRow = [];
      } else {
        currentField += char;
      }
    }
  }

  // Push final field / row
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((c) => c.trim().length > 0)) {
      lines.push(currentRow);
    }
  }

  if (lines.length === 0) {
    return { headers: [], records: [], error: 'CSV contains no rows' };
  }

  const rawHeaders = lines[0];
  const headers = rawHeaders.map(normalizeCsvHeader);

  // Check row limit (excluding header)
  const dataRowsCount = lines.length - 1;
  if (dataRowsCount > maxRows) {
    return {
      headers,
      records: [],
      error: `File contains ${dataRowsCount} rows, which exceeds the maximum allowed limit of ${maxRows} rows`,
    };
  }

  const records: Array<{ rowNumber: number; data: Record<string, string> }> = [];

  for (let r = 1; r < lines.length; r++) {
    const rowValues = lines[r];
    const rowData: Record<string, string> = {};

    headers.forEach((hdr, idx) => {
      const rawVal = rowValues[idx] !== undefined ? rowValues[idx] : '';
      const neutralized = neutralizeCsvCell(rawVal);
      rowData[hdr] = neutralized;
    });

    records.push({
      rowNumber: r + 1, // 1-based index matching spreadsheet row
      data: rowData,
    });
  }

  return { headers, records };
}
