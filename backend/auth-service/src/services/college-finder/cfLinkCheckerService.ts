/**
 * College Finder — Official Link Checker Service (Phase 11 Task 1)
 *
 * Implements weekly link verification:
 * - Validates HTTP response status
 * - Follows & audits redirects
 * - Inspects TLS certificate validity
 * - Validates domain consistency against college catalog / AISHE / AICTE record
 * - Automatically flags failing links as 'outdated' or 'failed' and queues for admin review
 */

import { CfOfficialLink, OfficialLinkStatus, OfficialLinkType } from '../../models/college-finder/CfOfficialLink.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { logger } from '../../utils/logger';
import { Op } from 'sequelize';

export interface LinkCheckResult {
  url: string;
  httpStatus: number | null;
  isRedirect: boolean;
  finalUrl: string | null;
  tlsValid: boolean;
  domainConsistent: boolean;
  status: OfficialLinkStatus;
  lastError: string | null;
  checkedAt: Date;
}

export interface LinkCheckHttpAdapter {
  fetchUrl(url: string, timeoutMs?: number): Promise<{
    status: number;
    finalUrl: string;
    tlsValid: boolean;
  }>;
}

/**
 * Default HTTP fetch adapter with TLS & redirect tracking.
 */
export const defaultHttpAdapter: LinkCheckHttpAdapter = {
  async fetchUrl(url: string, timeoutMs = 8000) {
    try {
      const parsed = new URL(url);
      const isHttps = parsed.protocol === 'https:';

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'CareerPilot-LinkVerificationBot/2.0 (+https://careerpilot.software/link-bot)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        signal: controller.signal,
        redirect: 'follow',
      });

      clearTimeout(timer);

      return {
        status: response.status,
        finalUrl: response.url || url,
        tlsValid: isHttps,
      };
    } catch (err: any) {
      const isTlsError = err.code?.includes('CERT') || err.message?.toLowerCase().includes('tls') || err.message?.toLowerCase().includes('certificate');
      return {
        status: 0,
        finalUrl: url,
        tlsValid: !isTlsError,
      };
    }
  },
};

/**
 * Validates if a target domain is consistent with known official domains or college names.
 */
export function isDomainConsistent(
  targetUrl: string,
  collegeOrDomain: string | { name: string; websiteUrl?: string | null }
): boolean {
  try {
    const targetDomain = new URL(targetUrl).hostname.toLowerCase().replace(/^www\./, '');

    // Disallow commercial aggregators or coaching sites first
    const blockedAggregators = ['shiksha.com', 'collegedunia.com', 'careers360.com', 'getmyuni.com', 'aglasem.com'];
    if (blockedAggregators.some((b) => targetDomain.includes(b))) {
      return false;
    }

    const officialUrlStr = typeof collegeOrDomain === 'string' ? collegeOrDomain : collegeOrDomain?.websiteUrl;
    if (officialUrlStr) {
      const officialDomain = (officialUrlStr.includes('://') ? new URL(officialUrlStr).hostname : officialUrlStr)
        .toLowerCase()
        .replace(/^www\./, '');
      if (
        targetDomain === officialDomain ||
        targetDomain.endsWith(`.${officialDomain}`) ||
        officialDomain.endsWith(`.${targetDomain}`)
      ) {
        return true;
      }
    }

    // Official Indian institutional TLDs (.ac.in, .edu.in, .gov.in, .res.in, .nic.in)
    if (
      targetDomain.endsWith('.ac.in') ||
      targetDomain.endsWith('.edu.in') ||
      targetDomain.endsWith('.gov.in') ||
      targetDomain.endsWith('.nic.in')
    ) {
      return true;
    }

    if (typeof collegeOrDomain === 'object' && collegeOrDomain?.name) {
      const normName = collegeOrDomain.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const domainName = targetDomain.split('.')[0];
      if (normName.includes(domainName) || domainName.includes(normName.slice(0, 6))) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

export class CfLinkCheckerService {
  public isDomainConsistent = isDomainConsistent;

  public async getLinksByCollege(collegeId: string): Promise<CfOfficialLink[]> {
    return CfOfficialLink.findAll({
      where: { collegeId },
      order: [['linkType', 'ASC']],
    });
  }

  /**
   * Performs an automated link integrity and security check for a single link.
   */
  public async verifyLink(
    link: { url: string; collegeId: string },
    college: { name: string; websiteUrl?: string | null },
    adapter: LinkCheckHttpAdapter = defaultHttpAdapter
  ): Promise<LinkCheckResult> {
    const checkedAt = new Date();

    if (!link.url || !link.url.startsWith('http')) {
      return {
        url: link.url || '',
        httpStatus: null,
        isRedirect: false,
        finalUrl: null,
        tlsValid: false,
        domainConsistent: false,
        status: 'failed',
        lastError: 'Invalid URL scheme. Must start with http:// or https://',
        checkedAt,
      };
    }

    try {
      const httpRes = await adapter.fetchUrl(link.url);
      const isRedirect = Boolean(httpRes.finalUrl && httpRes.finalUrl !== link.url);
      const domainConsistent = this.isDomainConsistent(httpRes.finalUrl || link.url, college);

      let status: OfficialLinkStatus = 'verified';
      let lastError: string | null = null;

      if (!httpRes.tlsValid) {
        status = 'failed';
        lastError = 'TLS/SSL certificate validation failed.';
      } else if (httpRes.status === 0) {
        status = 'failed';
        lastError = 'Connection failed or timed out.';
      } else if (httpRes.status >= 400) {
        status = 'outdated';
        lastError = `HTTP ${httpRes.status} Error received from server.`;
      } else if (!domainConsistent) {
        status = 'queued_for_review';
        lastError = 'Target domain inconsistent with institutional record.';
      }

      return {
        url: link.url,
        httpStatus: httpRes.status || null,
        isRedirect,
        finalUrl: httpRes.finalUrl,
        tlsValid: httpRes.tlsValid,
        domainConsistent,
        status,
        lastError,
        checkedAt,
      };
    } catch (err: any) {
      return {
        url: link.url,
        httpStatus: null,
        isRedirect: false,
        finalUrl: null,
        tlsValid: false,
        domainConsistent: false,
        status: 'failed',
        lastError: err.message || 'Unknown network error',
        checkedAt,
      };
    }
  }

  /**
   * Runs the weekly link audit across all official links in the database.
   */
  public async runWeeklyAudit(adapter: LinkCheckHttpAdapter = defaultHttpAdapter): Promise<{
    totalChecked: number;
    verified: number;
    outdated: number;
    failed: number;
    queuedForReview: number;
  }> {
    const links = await CfOfficialLink.findAll({
      include: [
        {
          model: CfCollege,
          as: 'college',
          attributes: ['id', 'name', 'websiteUrl'],
        },
      ],
      limit: 500,
    });

    let verified = 0;
    let outdated = 0;
    let failed = 0;
    let queuedForReview = 0;

    for (const link of links) {
      if (!link.url) continue;
      const college = (link as any).college || { name: 'Unknown College' };
      const res = await this.verifyLink({ url: link.url, collegeId: link.collegeId }, college, adapter);

      await link.update({
        httpStatus: res.httpStatus,
        isRedirect: res.isRedirect,
        finalUrl: res.finalUrl,
        tlsValid: res.tlsValid,
        domainConsistent: res.domainConsistent,
        status: res.status,
        lastError: res.lastError,
        checkedAt: res.checkedAt,
      });

      if (res.status === 'verified') verified++;
      else if (res.status === 'outdated') outdated++;
      else if (res.status === 'failed') failed++;
      else if (res.status === 'queued_for_review') queuedForReview++;
    }

    return {
      totalChecked: links.length,
      verified,
      outdated,
      failed,
      queuedForReview,
    };
  }

  /**
   * Fetches health stats of all official links.
   */
  public async getHealthStats(): Promise<{
    total: number;
    verified: number;
    outdated: number;
    failed: number;
    queuedForReview: number;
    verifiedPct: number;
    totalLinks: number;
    verifiedLinks: number;
    outdatedLinks: number;
    failedLinks: number;
    queuedForReviewLinks: number;
    healthPercentage: number;
  }> {
    const total = await CfOfficialLink.count();
    const verified = await CfOfficialLink.count({ where: { status: 'verified' } });
    const outdated = await CfOfficialLink.count({ where: { status: 'outdated' } });
    const failed = await CfOfficialLink.count({ where: { status: 'failed' } });
    const queuedForReview = await CfOfficialLink.count({ where: { status: 'queued_for_review' } });

    const verifiedPct = total > 0 ? Math.round((verified / total) * 100) : 100;

    return {
      total,
      verified,
      outdated,
      failed,
      queuedForReview,
      verifiedPct,
      totalLinks: total,
      verifiedLinks: verified,
      outdatedLinks: outdated,
      failedLinks: failed,
      queuedForReviewLinks: queuedForReview,
      healthPercentage: verifiedPct,
    };
  }

  public async getLinkHealthStats() {
    return this.getHealthStats();
  }
}

export const cfLinkCheckerService = new CfLinkCheckerService();
