import { QueryTypes } from 'sequelize';
import { logger } from './logger';

export const PROVENANCE_TABLES = ['notes', 'papers'] as const;
export const PROVENANCE_COLUMNS = [
  'source',
  'source_url',
  'license',
  'copyright_holder',
  'uploader_attestation',
] as const;

export type ProvenanceTable = (typeof PROVENANCE_TABLES)[number];

export interface ProvenanceSchemaCheckResult {
  ok: boolean;
  skipped?: boolean;
  missing: Partial<Record<ProvenanceTable, string[]>>;
  database?: string;
  schema?: string;
  error?: string;
}

export interface QueryableDb {
  getDialect?: () => string;
  query: (sql: string, options: { type: QueryTypes.SELECT }) => Promise<any>;
}

export interface StartupLogger {
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
}

/**
 * Non-fatal startup check verifying that the five nullable provenance columns
 * from migration 022 exist on `notes` and `papers` in the active Postgres search path.
 * Logs a clear error with database/schema context when missing so operators can diagnose
 * schema drift without crashing unrelated backend routes.
 */
export async function checkProvenanceColumns(
  db: QueryableDb,
  log: StartupLogger = logger
): Promise<ProvenanceSchemaCheckResult> {
  const dialect = db.getDialect?.() ?? 'postgres';
  if (dialect !== 'postgres') {
    return { ok: true, skipped: true, missing: {} };
  }

  try {
    const contextRows = (await db.query(
      'SELECT current_database() AS database_name, current_schema() AS schema_name',
      { type: QueryTypes.SELECT }
    )) as Array<{ database_name?: string; schema_name?: string }>;
    const database = contextRows?.[0]?.database_name || 'unknown';
    const schema = contextRows?.[0]?.schema_name || 'public';

    const rows = (await db.query(
      `SELECT table_name, column_name
       FROM information_schema.columns
       WHERE table_schema = ANY(current_schemas(false))
         AND table_name IN ('notes', 'papers')
         AND column_name IN ('source', 'source_url', 'license', 'copyright_holder', 'uploader_attestation')`,
      { type: QueryTypes.SELECT }
    )) as Array<{ table_name: string; column_name: string }>;

    const foundByTable: Record<ProvenanceTable, Set<string>> = {
      notes: new Set<string>(),
      papers: new Set<string>(),
    };
    for (const row of rows || []) {
      if (row.table_name === 'notes' || row.table_name === 'papers') {
        foundByTable[row.table_name].add(row.column_name);
      }
    }

    const missing: Partial<Record<ProvenanceTable, string[]>> = {};
    for (const table of PROVENANCE_TABLES) {
      const missingCols = PROVENANCE_COLUMNS.filter((col) => !foundByTable[table].has(col));
      if (missingCols.length > 0) {
        missing[table] = [...missingCols];
      }
    }

    const missingTables = Object.keys(missing) as ProvenanceTable[];
    if (missingTables.length > 0) {
      const summary = missingTables
        .map((table) => `${table}: [${missing[table]!.join(', ')}]`)
        .join('; ');
      log.error(
        `❌ Provenance schema check FAILED on DB "${database}" (current_schema="${schema}") — missing migration 022 columns on ${summary}. Queries using Paper/Note provenance attributes will fail until backend/database/migrations/022_ugc_provenance_and_reports.sql is applied to this database.`
      );
      return { ok: false, missing, database, schema };
    }

    log.info(
      `✅ UGC provenance columns verified on notes and papers (DB "${database}", schema "${schema}")`
    );
    return { ok: true, missing: {}, database, schema };
  } catch (err: any) {
    const message = err?.message || String(err);
    log.warn(`⚠️ Provenance schema check skipped (non-fatal): ${message}`);
    return { ok: false, missing: {}, error: message };
  }
}
