import { escapeHtml, sanitizeUrl, formatSafeInlineMarkdown } from './sanitizeHtml';

describe('sanitizeHtml utils', () => {
  it('escapes HTML characters', () => {
    expect(escapeHtml('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('blocks javascript urls', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#');
  });

  it('allows https urls', () => {
    expect(sanitizeUrl('https://example.com/page')).toBe('https://example.com/page');
  });

  it('formats bold markdown safely', () => {
    expect(formatSafeInlineMarkdown('Hello **World**')).toContain('<strong>World</strong>');
  });

  it('sanitizes markdown link href', () => {
    const html = formatSafeInlineMarkdown('[Click](javascript:alert(1))');
    expect(html).toContain('href="#"');
    expect(html).not.toContain('javascript:');
  });
});
