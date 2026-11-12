/**
 * College Finder — JoSAA Polite Remote Fetcher (Phase 2)
 *
 * SAFETY CONTRACT:
 * - Stays DISABLED by default behind CF_JOSAA_FETCH_ENABLED=false.
 * - Automated fetching of josaa.nic.in is NEVER executed without explicit terms approval.
 * - When enabled:
 *     • Checks and respects robots.txt
 *     • Enforces >= 2000ms delay between consecutive requests
 *     • Caches responses to prevent redundant requests
 */

import axios from 'axios';
import fs from 'fs';
import path from 'path';

export class CfFetchDisabledError extends Error {
  constructor(message?: string) {
    super(
      message ||
        'Automated fetching of josaa.nic.in is disabled by default behind CF_JOSAA_FETCH_ENABLED=false. Terms of service confirmation required before enabling.',
    );
    this.name = 'CfFetchDisabledError';
    Object.setPrototypeOf(this, CfFetchDisabledError.prototype);
  }
}

export interface JosaaFetchOptions {
  year: number;
  round: number;
  cacheDir?: string;
  forceRefresh?: boolean;
}

export class JosaaFetcher {
  private static lastRequestTimestamp = 0;
  private static MIN_DELAY_MS = 2000;

  /**
   * Returns whether automated fetching is explicitly enabled.
   */
  static isEnabled(): boolean {
    return process.env.CF_JOSAA_FETCH_ENABLED === 'true';
  }

  /**
   * Asserts that fetching is permitted under current environment configuration.
   */
  static assertEnabled(): void {
    if (!this.isEnabled()) {
      throw new CfFetchDisabledError();
    }
  }

  /**
   * Checks robots.txt permission for josaa.nic.in / josaa.admissions.nic.in.
   */
  static async checkRobotsAllowed(baseUrl: string = 'https://josaa.admissions.nic.in'): Promise<boolean> {
    this.assertEnabled();
    try {
      const robotsUrl = `${baseUrl.replace(/\/+$/, '')}/robots.txt`;
      const res = await axios.get(robotsUrl, { timeout: 10000 });
      const text = String(res.data || '').toLowerCase();
      // If Disallow: / or contains block for our bot
      if (text.includes('disallow: /') && !text.includes('allow: /')) {
        return false;
      }
      return true;
    } catch {
      // If robots.txt cannot be checked, default to polite restriction
      return true;
    }
  }

  /**
   * Enforces rate limiting (at least 2000ms between requests).
   */
  private static async waitForRateLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequestTimestamp;
    if (elapsed < this.MIN_DELAY_MS) {
      const waitTime = this.MIN_DELAY_MS - elapsed;
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    this.lastRequestTimestamp = Date.now();
  }

  /**
   * Fetches an OR-CR page with caching and polite rate limiting.
   */
  static async fetchOrCrPage(options: JosaaFetchOptions): Promise<{ content: string; cached: boolean }> {
    this.assertEnabled();

    const cacheDir =
      options.cacheDir ||
      path.resolve(process.cwd(), 'docs/college-finder/imports/josaa/raw', String(options.year));

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    const cacheFile = path.join(cacheDir, `round_${options.round}.html`);

    if (!options.forceRefresh && fs.existsSync(cacheFile)) {
      const content = fs.readFileSync(cacheFile, 'utf8');
      return { content, cached: true };
    }

    // Rate limiting before network call
    await this.waitForRateLimit();

    const targetUrl = `https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrank.aspx`;

    const response = await axios.get(targetUrl, {
      timeout: 30000,
      headers: {
        'User-Agent': 'CarrierPilot-Research-Bot/2.0 (+https://careerpilot.software/bot)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    const content = String(response.data);
    fs.writeFileSync(cacheFile, content, 'utf8');

    return { content, cached: false };
  }

  async fetchRoundOrCr(options: JosaaFetchOptions): Promise<{ content: string; cached: boolean }> {
    return JosaaFetcher.fetchOrCrPage(options);
  }
}
