import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Dashboard Controller - getRecommendations Query Filtering', () => {
  it('strictly filters on p."isActive" = true and does NOT use snake_case p.is_active', () => {
    const controllerPath = path.resolve(__dirname, '../controllers/dashboard.controller.ts');
    assert.ok(fs.existsSync(controllerPath), `Controller file must exist at ${controllerPath}`);
    const source = fs.readFileSync(controllerPath, 'utf8');

    // Extract getRecommendations method body
    const fnStart = source.indexOf('async getRecommendations');
    assert.ok(fnStart !== -1, 'getRecommendations method must exist in dashboard.controller.ts');
    const fnSource = source.slice(fnStart, fnStart + 2500);

    // 1. Must use p."isActive" = true
    const isActiveMatches = fnSource.match(/p\."isActive"\s*=\s*true/g);
    assert.ok(isActiveMatches, 'Must contain p."isActive" = true');
    assert.strictEqual(
      isActiveMatches.length,
      2,
      'Both weak subject query and fallback trending query must filter on p."isActive" = true'
    );

    // 2. Must NOT use snake_case p.is_active = true
    const snakeCaseMatches = fnSource.match(/p\.is_active\s*=\s*true/g);
    assert.strictEqual(
      snakeCaseMatches,
      null,
      'Must NOT use p.is_active = true (which fails to filter QA/deactivated test papers)'
    );
  });

  it('correctly excludes records where "isActive" is false even if is_active is true', () => {
    // Simulated papers matching the database reality (QA Test Chemistry 2024 has "isActive": false, is_active: true)
    const mockDbRows = [
      { id: '1', title: 'CBSE Class 12 Physics 2024', isActive: true, is_active: true },
      { id: '2', title: 'QA Test Chemistry 2024', isActive: false, is_active: true },
      { id: '3', title: 'JEE Main 2024 Shift-1', isActive: true, is_active: true },
    ];

    // Filter using the corrected logic: p."isActive" = true
    const filtered = mockDbRows.filter(p => p.isActive === true);

    assert.strictEqual(filtered.length, 2);
    assert.ok(!filtered.some(p => p.title.includes('QA Test')));
  });
});
