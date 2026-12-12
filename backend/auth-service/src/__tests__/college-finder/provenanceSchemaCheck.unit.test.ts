import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkProvenanceColumns,
  PROVENANCE_COLUMNS,
  PROVENANCE_TABLES,
  type StartupLogger,
} from '../../utils/provenanceSchemaCheck';

function createMockLogger() {
  const logs = { info: [] as string[], warn: [] as string[], error: [] as string[] };
  const mockLogger: StartupLogger = {
    info: (msg) => logs.info.push(msg),
    warn: (msg) => logs.warn.push(msg),
    error: (msg) => logs.error.push(msg),
  };
  return { logs, mockLogger };
}

describe('Startup check: checkProvenanceColumns', () => {
  it('passes and logs info when all 10 provenance columns exist on notes and papers', async () => {
    const { logs, mockLogger } = createMockLogger();
    const allRows = PROVENANCE_TABLES.flatMap((table_name) =>
      PROVENANCE_COLUMNS.map((column_name) => ({ table_name, column_name }))
    );
    const db = {
      getDialect: () => 'postgres',
      query: async (sql: string) =>
        sql.includes('current_database()')
          ? [{ database_name: 'postgres', schema_name: 'public' }]
          : allRows,
    };

    const result = await checkProvenanceColumns(db, mockLogger);
    assert.equal(result.ok, true);
    assert.deepEqual(result.missing, {});
    assert.equal(logs.error.length, 0);
    assert.equal(logs.warn.length, 0);
    assert.equal(logs.info.length, 1);
    assert.match(logs.info[0], /notes and papers/i);
  });

  it('logs a clear non-fatal error when provenance columns are missing on papers', async () => {
    const { logs, mockLogger } = createMockLogger();
    const notesOnlyRows = PROVENANCE_COLUMNS.map((column_name) => ({
      table_name: 'notes',
      column_name,
    }));
    const db = {
      getDialect: () => 'postgres',
      query: async (sql: string) =>
        sql.includes('current_database()')
          ? [{ database_name: 'careerpilot_prod', schema_name: 'public' }]
          : notesOnlyRows,
    };

    const result = await checkProvenanceColumns(db, mockLogger);
    assert.equal(result.ok, false);
    assert.deepEqual(result.missing, {
      papers: [...PROVENANCE_COLUMNS],
    });
    assert.equal(logs.error.length, 1);
    assert.match(logs.error[0], /papers:/);
    assert.match(logs.error[0], /source_url/);
    assert.match(logs.error[0], /022_ugc_provenance_and_reports\.sql/);
    assert.match(logs.error[0], /careerpilot_prod/);
  });

  it('skips gracefully on non-postgres dialects such as sqlite', async () => {
    const { logs, mockLogger } = createMockLogger();
    let queried = false;
    const db = {
      getDialect: () => 'sqlite',
      query: async () => {
        queried = true;
        return [];
      },
    };

    const result = await checkProvenanceColumns(db, mockLogger);
    assert.equal(result.ok, true);
    assert.equal(result.skipped, true);
    assert.equal(queried, false);
    assert.equal(logs.error.length, 0);
  });

  it('never crashes startup if information_schema query rejects', async () => {
    const { logs, mockLogger } = createMockLogger();
    const db = {
      getDialect: () => 'postgres',
      query: async () => {
        throw new Error('simulated connection timeout');
      },
    };

    const result = await checkProvenanceColumns(db, mockLogger);
    assert.equal(result.ok, false);
    assert.match(result.error || '', /simulated connection timeout/);
    assert.equal(logs.error.length, 0);
    assert.equal(logs.warn.length, 1);
  });
});
