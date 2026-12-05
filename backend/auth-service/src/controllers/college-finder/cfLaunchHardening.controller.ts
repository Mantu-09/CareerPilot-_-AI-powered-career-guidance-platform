/**
 * College Finder — Launch Hardening & Growth Controller (Phase 13)
 *
 * Implements:
 *   • Transparency report endpoint (/colleges/transparency)
 *   • Freshness monitor dashboard & alert resolution (/colleges/admin/freshness)
 *   • Dynamic XML sitemap generator (/colleges/sitemap.xml)
 *   • Public Read-Only API for researchers and AI assistants (/colleges/public/v1/...)
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { getTransparencyData } from '../../services/college-finder/cfTransparencyService';
import {
  runAllFreshnessMonitors,
  getDomainFreshnessSummaries,
  getFreshnessAlerts,
  resolveFreshnessAlert,
} from '../../services/college-finder/cfFreshnessMonitorService';
import { generateSitemapXml } from '../../services/college-finder/cfVisibilityService';
import { sequelize } from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import { logger } from '../../utils/logger';

// ── 1. Transparency Endpoint ──────────────────────────────────────────────────
export async function getTransparencyReport(req: Request, res: Response) {
  try {
    const isTransparencyEnabled = process.env.CF_TRANSPARENCY_ENABLED !== 'false';
    if (!isTransparencyEnabled) {
      return res.status(403).json({
        success: false,
        message: 'Transparency report is currently disabled by administrative feature flag.',
      });
    }

    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    const data = await getTransparencyData();
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err: any) {
    logger.error(`[Transparency] Error fetching report: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate transparency report.',
    });
  }
}

// ── 2. Admin Freshness Dashboard & Alerts ──────────────────────────────────────
export async function getAdminFreshnessDashboard(req: AuthRequest, res: Response) {
  try {
    const summaries = await getDomainFreshnessSummaries();
    const alerts = await getFreshnessAlerts(50);

    return res.status(200).json({
      success: true,
      data: {
        domains: summaries,
        alerts,
        checkedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    logger.error(`[FreshnessDashboard] Error loading dashboard: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve freshness dashboard data.',
    });
  }
}

export async function triggerAdminFreshnessCheck(req: AuthRequest, res: Response) {
  try {
    const { mockChangeSourceId } = req.body || {};
    const result = await runAllFreshnessMonitors({ mockChangeSourceId });

    return res.status(200).json({
      success: true,
      message: `Freshness check complete. Checked ${result.totalSourcesChecked} sources, ${result.changesDetected} changes detected.`,
      data: result,
    });
  } catch (err: any) {
    logger.error(`[FreshnessCheck] Error running check: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to run freshness check.',
    });
  }
}

export async function resolveAdminFreshnessAlert(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status = 'resolved' } = req.body || {};
    const resolved = await resolveFreshnessAlert(id, status);

    return res.status(200).json({
      success: resolved,
      message: resolved ? 'Alert status updated.' : 'Alert not found.',
    });
  } catch (err: any) {
    logger.error(`[FreshnessAlert] Error resolving alert: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to resolve freshness alert.',
    });
  }
}

// ── 3. Dynamic Sitemap XML ────────────────────────────────────────────────────
export async function getSitemapXml(req: Request, res: Response) {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`.replace(':3001', ':3000');
    const xml = await generateSitemapXml(baseUrl);

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    return res.status(200).send(xml);
  } catch (err: any) {
    logger.error(`[Sitemap] Error generating sitemap: ${err.message}`);
    return res.status(500).send('<!-- Error generating sitemap -->');
  }
}

// ── 4. Public Read-Only API for AI Assistants & Researchers ────────────────────
export async function getPublicColleges(req: Request, res: Response) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const offset = (page - 1) * limit;
    const state = req.query.state as string | undefined;
    const search = req.query.q as string | undefined;

    let query = `
      SELECT c.id, c.name, c.slug, c.state, c.city, c.aishe_code, 
             c.latest_nirf_rank, c.data_completeness_score, c.management, c.institution_category
      FROM cf_colleges c
      WHERE c.status = 'active'
    `;
    const params: Record<string, any> = { limit, offset };

    if (state) {
      query += ` AND c.state ILIKE :state`;
      params.state = `%${state}%`;
    }
    if (search) {
      query += ` AND (c.name ILIKE :search OR c.city ILIKE :search)`;
      params.search = `%${search}%`;
    }

    query += ` ORDER BY c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC LIMIT :limit OFFSET :offset;`;

    const colleges = await selectRows(sequelize, query, params);

    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    res.setHeader('X-Data-Policy', 'Government Open Data & Statutory Filings; https://careerpilot.software/colleges/data-and-methods');
    return res.status(200).json({
      success: true,
      data: {
        page,
        limit,
        colleges,
      },
    });
  } catch (err: any) {
    logger.error(`[PublicApi] Error listing colleges: ${err.message}`);
    return res.status(500).json({ success: false, message: 'Public API error.' });
  }
}

export async function getPublicCollegeDetail(req: Request, res: Response) {
  try {
    const { slugOrId } = req.params;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slugOrId);

    const colleges = await selectRows<any>(
      sequelize,
      `SELECT c.* FROM cf_colleges c 
       WHERE ${isUuid ? 'c.id = :slugOrId' : 'c.slug = :slugOrId'} AND c.status = 'active'
       LIMIT 1;`,
      { slugOrId }
    );

    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    const college = colleges[0];
    res.setHeader('Cache-Control', 'public, max-age=600, stale-while-revalidate=86400');
    return res.status(200).json({
      success: true,
      data: college,
    });
  } catch (err: any) {
    logger.error(`[PublicApi] Error fetching detail: ${err.message}`);
    return res.status(500).json({ success: false, message: 'Public API error.' });
  }
}

export async function getPublicCollegeCutoffs(req: Request, res: Response) {
  try {
    const { slugOrId } = req.params;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slugOrId);

    const cutoffs = await selectRows<any>(
      sequelize,
      `SELECT cut.id, cut.exam, cut.academic_year, cut.year, cut.round, cut.quota, 
              cut.seat_type, cut.gender, cut.opening_rank, cut.closing_rank, cut.rank_basis,
              p.course_name, p.degree_level
       FROM cf_cutoffs cut
       JOIN cf_colleges col ON cut.college_id = col.id
       LEFT JOIN cf_programs p ON cut.program_id = p.id
       WHERE ${isUuid ? 'col.id = :slugOrId' : 'col.slug = :slugOrId'}
       ORDER BY cut.year DESC, cut.round ASC
       LIMIT 500;`,
      { slugOrId }
    );

    res.setHeader('Cache-Control', 'public, max-age=600, stale-while-revalidate=86400');
    return res.status(200).json({
      success: true,
      data: {
        totalRecords: cutoffs.length,
        cutoffs,
      },
    });
  } catch (err: any) {
    logger.error(`[PublicApi] Error fetching cutoffs: ${err.message}`);
    return res.status(500).json({ success: false, message: 'Public API error.' });
  }
}

export async function getPublicSources(req: Request, res: Response) {
  try {
    const sources = await selectRows<any>(
      sequelize,
      `SELECT id, source_name, authority_role, authority_name, base_url, license, 
              refresh_cadence, last_checked_at, domain
       FROM cf_sources
       ORDER BY source_name ASC;`
    );

    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      success: true,
      data: {
        sourcesCount: sources.length,
        sources,
      },
    });
  } catch (err: any) {
    logger.error(`[PublicApi] Error fetching sources: ${err.message}`);
    return res.status(500).json({ success: false, message: 'Public API error.' });
  }
}
