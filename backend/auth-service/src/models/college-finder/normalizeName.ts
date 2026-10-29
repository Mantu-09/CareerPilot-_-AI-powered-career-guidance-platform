/**
 * College Finder — normalizeName utility
 *
 * Produces a stable, search-friendly string from a raw institution name.
 * Stored in cf_colleges.name_normalized and used as the basis for fuzzy
 * matching in Phase 3 (pg_trgm / ILIKE fallback).
 *
 * Algorithm (in order):
 *   1. Trim leading/trailing whitespace.
 *   2. Unicode NFD decomposition → strip combining diacritics (é → e).
 *   3. Lowercase.
 *   4. Remove typographic apostrophes / backticks (St. Joseph's → st josephs).
 *   5. Replace full-stops with space (St. → st, Govt. → govt).
 *   6. Replace & and + with ' and ' (Arts & Science → arts and science).
 *   7. Replace all remaining non-alphanumeric characters with a space.
 *   8. Collapse consecutive spaces → single space, trim.
 *
 * NOTE: the output is deterministic and dependency-free — no DB extension is
 * needed at normalisation time.  The pg `unaccent` extension is used at query
 * time as an additional search layer; this function is the canonical offline
 * normaliser shared between the importer scripts and the matcher service.
 */

export function normalizeName(raw: string): string {
  return raw
    .trim()
    // Step 2: decompose Unicode (é → e + combining acute), then strip combiners
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Step 3: lowercase
    .toLowerCase()
    // Step 4: remove apostrophes / backticks / right-single-quotes
    .replace(/['\u2018\u2019`]/g, '')
    // Step 5: full-stops → space
    .replace(/\./g, ' ')
    // Step 6: ampersand / plus → ' and '
    .replace(/[&+]/g, ' and ')
    // Step 7: everything else non-alphanumeric (hyphens, commas, slashes…) → space
    .replace(/[^a-z0-9 ]/g, ' ')
    // Step 8: collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();
}
