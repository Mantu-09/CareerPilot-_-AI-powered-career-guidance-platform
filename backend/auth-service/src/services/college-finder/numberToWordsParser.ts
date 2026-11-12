/**
 * College Finder — Indian Currency Words Parser (Phase 8 Part A)
 *
 * Converts Indian currency word strings (e.g. "Twelve Lakh Fifty Thousand Only",
 * "One Crore Two Lakh") into exact integer rupee values.
 *
 * Used as a built-in cross-check for NIRF DCS median salary values.
 */

const UNIT_MAP: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const SCALE_MAP: Record<string, number> = {
  hundred: 100,
  hundreds: 100,
  thousand: 1000,
  thousands: 1000,
  lakh: 100000,
  lakhs: 100000,
  lac: 100000,
  lacs: 100000,
  crore: 10000000,
  crores: 10000000,
};

/**
 * Parses an Indian number / currency word string into an integer.
 * Returns null if the string cannot be parsed or contains unrecognized tokens.
 */
export function parseIndianCurrencyWords(text: string): number | null {
  if (!text || typeof text !== 'string') return null;

  // Clean string: remove punctuation, lowercase, split on whitespace/hyphens
  const cleaned = text
    .toLowerCase()
    .replace(/[₹,./\\()\-]/g, ' ')
    .replace(/\b(rupees|rupee|inr|only|and)\b/g, ' ')
    .trim();

  if (!cleaned) return null;

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  let total = 0;
  let currentGroup = 0;

  for (const token of tokens) {
    if (UNIT_MAP[token] !== undefined) {
      currentGroup += UNIT_MAP[token];
    } else if (token === 'hundred' || token === 'hundreds') {
      currentGroup = (currentGroup === 0 ? 1 : currentGroup) * 100;
    } else if (SCALE_MAP[token] !== undefined) {
      const scale = SCALE_MAP[token];
      const multiplier = currentGroup === 0 ? 1 : currentGroup;
      total += multiplier * scale;
      currentGroup = 0;
    } else if (!isNaN(Number(token))) {
      currentGroup += parseInt(token, 10);
    } else {
      // Unrecognized word token
      return null;
    }
  }

  total += currentGroup;
  return total > 0 ? total : null;
}

export interface SalaryWordsCheckResult {
  matched: boolean;
  parsedValue: number | null;
  numeral: number;
  words: string;
  reason?: string;
}

/**
 * Built-in DCS cross-check: verifies that amount written in words equals numeral.
 */
export function verifySalaryWords(numeral: number, words: string): SalaryWordsCheckResult {
  if (!words || !words.trim()) {
    return {
      matched: false,
      parsedValue: null,
      numeral,
      words: words || '',
      reason: 'Missing amount in words field in NIRF DCS report',
    };
  }

  const parsed = parseIndianCurrencyWords(words);
  if (parsed === null) {
    return {
      matched: false,
      parsedValue: null,
      numeral,
      words,
      reason: `Unable to parse amount in words: "${words}"`,
    };
  }

  if (parsed !== numeral) {
    return {
      matched: false,
      parsedValue: parsed,
      numeral,
      words,
      reason: `Numeral salary (₹${numeral.toLocaleString('en-IN')}) does not match amount in words (₹${parsed.toLocaleString('en-IN')} parsed from "${words}")`,
    };
  }

  return {
    matched: true,
    parsedValue: parsed,
    numeral,
    words,
  };
}
