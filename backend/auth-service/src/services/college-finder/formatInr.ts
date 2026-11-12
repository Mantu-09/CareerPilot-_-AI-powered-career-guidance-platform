/**
 * Indian Currency (INR) Display Formatting & Grounding Helpers
 *
 * Pre-formats statutory INR amounts into canonical Indian units
 * ("₹19.5 lakh", "₹1.2 crore", "₹45,000") so LLMs can copy strings verbatim
 * without performing error-prone unit conversions.
 */

export function formatInrIndian(amountInr: number | null | undefined): string | null {
  if (amountInr === null || amountInr === undefined || !Number.isFinite(amountInr) || amountInr < 0) {
    return null;
  }

  if (amountInr >= 10_000_000) {
    const crores = Number((amountInr / 10_000_000).toFixed(2));
    return `₹${crores} crore`;
  }

  if (amountInr >= 100_000) {
    const lakhs = Number((amountInr / 100_000).toFixed(2));
    return `₹${lakhs} lakh`;
  }

  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

/**
 * Checks whether all numeric figures in generated narrative text are grounded in
 * `allowedNumbers`, supporting both raw integers (e.g. 1950000) and their
 * pre-formatted Indian display equivalents ("₹19.5 lakh", "₹1.2 crore").
 *
 * Unit-suffixed tokens (crore / lakh / LPA) are consumed before scanning plain numbers
 * so that "₹19.5 lakh" matches allowedNumbers containing 1950000 even if 19.5 is not
 * listed separately — while ungrounded converted values like "₹19,500,000" are caught.
 */
export function findUngroundedNumbers(
  text: string,
  allowedNumbers: Set<number>,
): string[] {
  const ungrounded: string[] = [];
  if (!text) return ungrounded;

  const isAllowed = (val: number): boolean =>
    allowedNumbers.has(val) ||
    allowedNumbers.has(Math.round(val)) ||
    allowedNumbers.has(Math.floor(val));

  let remaining = text;

  const croreRegex = /(?:₹\s*)?(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:cr(?:ores?)?)\b/gi;
  remaining = remaining.replace(croreRegex, (full, numStr) => {
    const raw = parseFloat(String(numStr).replace(/,/g, ''));
    if (!isNaN(raw)) {
      const inr = Math.round(raw * 10_000_000);
      if (!isAllowed(inr) && !isAllowed(raw)) {
        ungrounded.push(full.trim());
      }
    }
    return ' ';
  });

  const lakhRegex = /(?:₹\s*)?(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:lpa|lakhs?|lac)\b/gi;
  remaining = remaining.replace(lakhRegex, (full, numStr) => {
    const raw = parseFloat(String(numStr).replace(/,/g, ''));
    if (!isNaN(raw)) {
      const inr = Math.round(raw * 100_000);
      if (!isAllowed(inr) && !isAllowed(raw)) {
        ungrounded.push(full.trim());
      }
    }
    return ' ';
  });

  const plainNumRegex = /\b\d+(?:,\d+)*(?:\.\d+)?\b/g;
  let match: RegExpExecArray | null;
  while ((match = plainNumRegex.exec(remaining)) !== null) {
    const cleanStr = match[0].replace(/,/g, '');
    const val = parseFloat(cleanStr);
    if (!isNaN(val) && !isAllowed(val)) {
      ungrounded.push(match[0]);
    }
  }

  return ungrounded;
}
