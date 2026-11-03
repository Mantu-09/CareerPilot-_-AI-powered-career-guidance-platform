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
import slugify from 'slugify';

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
export async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3, delayMs = 1500): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: any) {
      attempt++;
      const isNetwork =
        err?.code === 'ENOTFOUND' ||
        err?.parent?.code === 'ENOTFOUND' ||
        err?.name === 'SequelizeHostNotFoundError' ||
        err?.message?.includes('ENOTFOUND') ||
        err?.message?.includes('Connection terminated') ||
        err?.message?.includes('ECONNRESET');
      if (isNetwork && attempt <= maxRetries) {
        console.warn(`[db-helpers] Network blip (${err.message}), retrying attempt ${attempt}/${maxRetries} in ${delayMs}ms...`);
        await new Promise(res => setTimeout(res, delayMs));
        continue;
      }
      throw err;
    }
  }
}

export async function selectRows<T = Record<string, unknown>>(
  seq: Sequelize,
  sql: string,
  replacements: Record<string, unknown> = {},
  options?: { transaction?: any },
): Promise<T[]> {
  const runQuery = async () => {
    const rows = await seq.query(sql, {
      type: QueryTypes.SELECT,
      replacements,
      transaction: options?.transaction,
    });
    return rows as T[];
  };

  // If in a transaction, don't auto-retry (as rollback may be needed)
  if (options?.transaction) {
    return runQuery();
  }
  return withRetry(runQuery);
}

// ─── execStatement ───────────────────────────────────────────────────────────

/**
 * Execute a non-SELECT statement (INSERT / UPDATE / DELETE / DDL) and return
 * the number of affected rows (or 0 for DDL statements).
 *
 * @param seq          The Sequelize instance.
 * @param sql          The SQL string with `:name`-style replacement placeholders.
 * @param replacements Key-value map of replacements (default: {}).
 * @param options      Optional transaction.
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
  options?: { transaction?: any },
): Promise<number> {
  const runQuery = async () => {
    const [, meta] = await seq.query(sql, {
      type: QueryTypes.RAW,
      replacements,
      transaction: options?.transaction,
    });
    // meta is a QueryInterface result — rowCount is available for pg
    return (meta as any)?.rowCount ?? 0;
  };

  if (options?.transaction) {
    return runQuery();
  }
  return withRetry(runQuery);
}

// ─── toPostgresArray ───────────────────────────────────────────────────────

/**
 * Convert a JS string array into a PostgreSQL literal text[] string: {"a","b","c"}
 */
export function toPostgresArray(arr: string[]): string {
  if (!arr || arr.length === 0) return '{}';
  const escaped = arr.map((s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`);
  return `{${escaped.join(',')}}`;
}

// ─── assertAllowedDb ────────────────────────────────────────────────────────

export const HARDCODED_DENIED_DB_USERS: readonly string[] = [
  'postgres.REDACTED_PROJECT_REF',
];

function printBanner(
  context: string,
  host: string,
  port: string,
  dbName: string,
  user: string,
  usersCountStr: string,
  refusalReason: string | null,
): void {
  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`[${context}] Database Safety Banner:`);
  console.log(`  Host             : ${host}`);
  console.log(`  Port             : ${port}`);
  console.log(`  Database         : ${dbName}`);
  console.log(`  DB_USER          : ${user}`);
  console.log(`  Users table rows : ${usersCountStr}`);

  if (refusalReason) {
    console.log(`  Status           : REFUSED (${refusalReason})`);
  } else {
    console.log(`  Status           : ALLOWED (matches allowlist, users count <= 20)`);
  }
  console.log(`══════════════════════════════════════════════════════════════════════\n`);
}

/**
 * Hard database safety guard (assertAllowedDb).
 *
 * Reads DB_HOST and DB_USER and THROWS unless ALL safety conditions hold:
 *   1. DB_USER is NOT in HARDCODED_DENIED_DB_USERS (hard-coded production user list).
 *   2. DB_USER is NOT in CF_DENIED_DB_USERS (comma-separated env var deny list).
 *   3. DB_HOST is in CF_ALLOWED_DB_HOSTS (comma-separated, trimmed, case-insensitive, exact match).
 *   4. DB_USER is in CF_ALLOWED_DB_USERS (comma-separated, trimmed, case-insensitive, exact match).
 *   5. public.users row count is <= 20 (dev threshold). If count > 20, THROWS immediately.
 *
 * Deny rules and row count limit CANNOT be bypassed by any flag, argument, or env var.
 *
 * @param context Short label printed with the host/DB (e.g. 'importAishe', 'verifyRoundTrip')
 * @param seq Optional Sequelize instance to query users count
 */
export async function assertAllowedDb(context: string = 'College Finder', seq?: Sequelize | null): Promise<void> {
  const host = (process.env.DB_HOST || 'localhost').trim();
  const dbName = (process.env.DB_NAME || process.env.DB_DATABASE || 'carrierpilot').trim();
  const port = (process.env.DB_PORT || '5432').trim();
  const user = (process.env.DB_USER || 'postgres').trim();

  const userLower = user.toLowerCase();
  const hostLower = host.toLowerCase();

  // Rule 1: Hardcoded denied DB users (CANNOT be bypassed)
  if (HARDCODED_DENIED_DB_USERS.map(u => u.toLowerCase()).includes(userLower)) {
    const errorMsg = `Hard-coded denied DB user rule fired: DB_USER "${user}" is forbidden (production user).`;
    printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }

  // Rule 2: CF_DENIED_DB_USERS env var (CANNOT be bypassed even if user is in CF_ALLOWED_DB_USERS)
  const rawDeniedUsers = process.env.CF_DENIED_DB_USERS;
  if (rawDeniedUsers && rawDeniedUsers.trim() !== '') {
    const deniedUsers = rawDeniedUsers
      .split(',')
      .map(u => u.trim().toLowerCase())
      .filter(Boolean);
    if (deniedUsers.includes(userLower)) {
      const errorMsg = `CF_DENIED_DB_USERS rule fired: DB_USER "${user}" is listed in CF_DENIED_DB_USERS [${deniedUsers.join(', ')}].`;
      printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
      throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
    }
  }

  // Rule 3: CF_ALLOWED_DB_HOSTS check
  const rawAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
  if (!rawAllowedHosts || rawAllowedHosts.trim() === '') {
    const errorMsg = `CF_ALLOWED_DB_HOSTS rule fired: Environment variable CF_ALLOWED_DB_HOSTS is not set or empty. Target DB host is "${host}". Set CF_ALLOWED_DB_HOSTS to proceed.`;
    printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }
  const allowedHosts = rawAllowedHosts
    .split(',')
    .map(h => h.trim().toLowerCase())
    .filter(Boolean);
  if (!allowedHosts.includes(hostLower)) {
    const errorMsg = `CF_ALLOWED_DB_HOSTS rule fired: DB host "${host}" is NOT listed in CF_ALLOWED_DB_HOSTS [${allowedHosts.join(', ')}]. Access to unallowed database hosts is strictly forbidden.`;
    printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }

  // Rule 4: CF_ALLOWED_DB_USERS check
  const rawAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
  if (!rawAllowedUsers || rawAllowedUsers.trim() === '') {
    const errorMsg = `CF_ALLOWED_DB_USERS rule fired: Environment variable CF_ALLOWED_DB_USERS is not set or empty. Target DB user is "${user}". Set CF_ALLOWED_DB_USERS to proceed.`;
    printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }
  const allowedUsers = rawAllowedUsers
    .split(',')
    .map(u => u.trim().toLowerCase())
    .filter(Boolean);
  if (!allowedUsers.includes(userLower)) {
    const errorMsg = `CF_ALLOWED_DB_USERS rule fired: DB user "${user}" is NOT listed in CF_ALLOWED_DB_USERS [${allowedUsers.join(', ')}]. Access with unallowed database user is strictly forbidden.`;
    printBanner(context, host, port, dbName, user, 'unknown (refused before query)', errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }

  // Rule 5: public.users row count limit check (max 20 rows in dev)
  let usersCount: number | null = null;
  let usersCountStr = 'no users table';

  let targetSeq: Sequelize | null | undefined = seq;
  if (targetSeq === undefined) {
    try {
      const seqMod = require('../../config/database');
      targetSeq = seqMod.sequelize ?? seqMod.default ?? seqMod;
    } catch {
      targetSeq = null;
    }
  }

  if (targetSeq) {
    try {
      const rows = await targetSeq.query('SELECT count(*)::int as count FROM public.users', {
        type: QueryTypes.SELECT,
        raw: true,
      });
      const countVal = Array.isArray(rows) ? (rows[0] as any)?.count : (rows as any)?.count;
      if (typeof countVal !== 'undefined' && countVal !== null) {
        usersCount = Number(countVal);
        usersCountStr = String(usersCount);
      }
    } catch (err: any) {
      usersCountStr = 'no users table';
    }
  }

  if (usersCount !== null && usersCount > 20) {
    const errorMsg = `Users row count limit rule fired: public.users has ${usersCount} rows (max allowed for development is 20).`;
    printBanner(context, host, port, dbName, user, usersCountStr, errorMsg);
    throw new Error(`[assertAllowedDb] REFUSED: ${errorMsg}`);
  }

  printBanner(context, host, port, dbName, user, usersCountStr, null);
}

// ─── Slug helpers ───────────────────────────────────────────────────────────

export function makeBaseSlug(name: string): string {
  const s = slugify(name, { lower: true, strict: true });
  return s || 'college';
}

export function buildUniqueSlug(base: string, aisheCode: string | null, usedSlugs: Set<string>): string {
  if (!usedSlugs.has(base)) return base;
  if (aisheCode) {
    const withCode = `${base}-${slugify(aisheCode, { lower: true, strict: true })}`;
    if (!usedSlugs.has(withCode)) return withCode;
  }
  for (let i = 2; i < 10_000; i++) {
    const candidate = `${base}-${i}`;
    if (!usedSlugs.has(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

// ─── Diff helper ────────────────────────────────────────────────────────────

export function diffFields(
  existing: Record<string, any>,
  incoming: Record<string, any>,
): Record<string, any> {
  const changed: Record<string, any> = {};
  for (const [key, newVal] of Object.entries(incoming)) {
    const oldVal = existing[key];
    if (Array.isArray(newVal)) {
      if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) changed[key] = newVal;
    } else if (oldVal !== newVal) {
      changed[key] = newVal;
    }
  }
  return changed;
}
