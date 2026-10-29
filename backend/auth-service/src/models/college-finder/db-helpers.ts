/**
 * College Finder — DB Helpers (Override O-8)
 *
 * Every raw SQL call in the College Finder feature must go through these helpers.
 * They enforce:
 *   • An explicit QueryTypes so Sequelize never guesses the result shape.
 *   • Bound replacements so there is no string interpolation / SQL injection risk.
 *
 * WHY the "array-shaped rows" bug happened (Phase 1 post-mortem, 3 lines):
 *   The shared Sequelize instance has `define: { underscored: true }` in its global
 *   config. When QueryTypes.SELECT is used with that instance, Sequelize's internal
 *   result formatter sees a single-column result and returns plain arrays (e.g.
 *   `["cf_sources"]`) instead of objects, because there is no model to map keys onto.
 *   Using `QueryTypes.SELECT` with explicit column aliases in a typed helper (like
 *   `selectRows`) makes the shape explicit and portable across Sequelize versions.
 */

import { Sequelize, QueryTypes } from 'sequelize';

// ─── selectRows ──────────────────────────────────────────────────────────────

/**
 * Execute a SELECT query and return typed rows.
 *
 * @param seq          The Sequelize instance.
 * @param sql          The SQL string with `:name`-style replacement placeholders.
 * @param replacements Key-value map of replacements (default: {}).
 * @returns            Typed array of result rows.
 *
 * @example
 *   const rows = await selectRows<{ table_name: string }>(
 *     seq,
 *     `SELECT table_name FROM information_schema.tables
 *      WHERE table_schema = 'public' AND table_name LIKE :prefix
 *      ORDER BY table_name`,
 *     { prefix: 'cf_%' }
 *   );
 */
export async function selectRows<T = Record<string, unknown>>(
  seq: Sequelize,
  sql: string,
  replacements: Record<string, unknown> = {},
): Promise<T[]> {
  const rows = await seq.query(sql, {
    type: QueryTypes.SELECT,
    replacements,
  });
  return rows as T[];
}

// ─── execStatement ───────────────────────────────────────────────────────────

/**
 * Execute a non-SELECT statement (INSERT / UPDATE / DELETE / DDL) and return
 * the number of affected rows (or 0 for DDL statements).
 *
 * @param seq          The Sequelize instance.
 * @param sql          The SQL string with `:name`-style replacement placeholders.
 * @param replacements Key-value map of replacements (default: {}).
 * @returns            Number of affected rows.
 *
 * @example
 *   const affected = await execStatement(
 *     seq,
 *     `UPDATE cf_colleges SET status = :status WHERE id = :id`,
 *     { status: 'hidden', id: 'some-uuid' }
 *   );
 */
export async function execStatement(
  seq: Sequelize,
  sql: string,
  replacements: Record<string, unknown> = {},
): Promise<number> {
  const [, meta] = await seq.query(sql, {
    type: QueryTypes.RAW,
    replacements,
  });
  // meta is a QueryInterface result — rowCount is available for pg
  return (meta as any)?.rowCount ?? 0;
}
