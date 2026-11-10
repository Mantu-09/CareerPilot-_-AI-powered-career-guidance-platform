/**
 * cfTrustReceipt.controller.ts — Phase 1 Task 4
 *
 * GET /api/v1/cf/facts/:table/:id/receipt
 *
 * Returns a "trust receipt" for any fact row: source name, authority,
 * retrieved date, method, confidence, verification status, licence.
 *
 * Security: table name is validated against an explicit allowlist (O-8).
 * No string interpolation of user input into SQL.
 */

import { Request, Response } from 'express';
import { selectRows, assertAllowedDb } from '../../models/college-finder/db-helpers';
import sequelize from '../../config/database';

/** Tables eligible for trust receipt queries. */
const RECEIPT_ALLOWED_TABLES = new Set([
  'cf_cutoffs',
  'cf_programs',
  'cf_fees',
  'cf_placements',
  'cf_rankings',
  'cf_accreditations',
  'cf_fee_components',
]);

/** Human-readable labels for the method enum. */
const METHOD_LABELS: Record<string, string> = {
  official_table: 'Official table from primary source',
  derived_from_allotment: 'Derived from allotment data',
  llm_extracted: 'AI-extracted (unverified)',
  manual_admin: 'Manually entered by admin',
  partner: 'Provided by data partner',
};

export const CfTrustReceiptController = {
  async getFactReceipt(req: Request, res: Response): Promise<void> {
    const { table, id } = req.params as { table: string; id: string };

    // O-8: validate table name against allowlist — never interpolate into SQL
    if (!RECEIPT_ALLOWED_TABLES.has(table)) {
      res.status(400).json({
        error: 'invalid_table',
        message: `Table '${table}' is not eligible for trust receipts. ` +
          `Allowed: ${[...RECEIPT_ALLOWED_TABLES].join(', ')}`,
      });
      return;
    }

    // Basic UUID format guard
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'invalid_id', message: 'id must be a UUID' });
      return;
    }

    try {
      // Look up the fact row's provenance columns via parameterized query.
      // We use a CASE/WHEN dispatch on the table name so no user string
      // reaches the SQL literal — the table routing happens in JS.
      const tableToQuery: Record<string, string> = {
        cf_cutoffs: 'cf_cutoffs',
        cf_programs: 'cf_programs',
        cf_fees: 'cf_fees',
        cf_placements: 'cf_placements',
        cf_rankings: 'cf_rankings',
        cf_accreditations: 'cf_accreditations',
        cf_fee_components: 'cf_fee_components',
      };

      // Safe: table value is from allowlist, not from raw user input
      const safeTable = tableToQuery[table];

      const rows = await selectRows<{
        id: string;
        source_id: string | null;
        retrieved_at: string | null;
        method: string | null;
        confidence: string | null;
        verified_status: string | null;
        source_ref: string | null;
        source_name: string | null;
        authority_name: string | null;
        base_url: string | null;
        license: string | null;
        source_url: string | null;
      }>(
        sequelize,
        `SELECT
           f.id,
           f.source_id,
           f.retrieved_at,
           f.method,
           f.confidence,
           f.verified_status,
           f.source_ref,
           s.source_name,
           s.authority_name,
           s.base_url,
           s.license,
           s.source_url
         FROM ${safeTable} f
         LEFT JOIN cf_sources s ON s.id = f.source_id
         WHERE f.id = :id
         LIMIT 1`,
        { id },
      );

      if (!rows.length) {
        res.status(404).json({
          error: 'not_found',
          message: `No row with id '${id}' found in ${table}`,
        });
        return;
      }

      const row = rows[0];
      const methodLabel = row.method ? (METHOD_LABELS[row.method] ?? row.method) : null;

      res.json({
        factId: row.id,
        table,
        sourceId: row.source_id,
        sourceName: row.source_name,
        authorityName: row.authority_name,
        url: row.source_ref ?? row.source_url ?? row.base_url,
        retrievedAt: row.retrieved_at,
        method: row.method,
        methodLabel,
        confidence: row.confidence !== null ? parseFloat(row.confidence) : null,
        verifiedStatus: row.verified_status,
        licenceAttribution: row.license,
        sourceRef: row.source_ref,
      });
    } catch (err: any) {
      console.error('[TrustReceipt] Error:', err.message);
      res.status(500).json({ error: 'server_error', message: 'Failed to fetch trust receipt' });
    }
  },
};
