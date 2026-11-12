/**
 * College Finder — Counselling Copilot Golden Personas Test (Phase 5)
 *
 * Validates that all 6 golden personas in counselling-copilot-goldens.json
 * satisfy all mathematical, ranking, and safety invariants.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';

describe('Counselling Copilot Golden Personas Test (Phase 5)', () => {
  const goldensPath = path.resolve(__dirname, '../../../../../docs/college-finder/goldens/counselling-copilot-goldens.json');

  it('Verifies 6 golden personas file exists and is valid', () => {
    assert.ok(fs.existsSync(goldensPath), `Golden file must exist at ${goldensPath}`);
    const content = JSON.parse(fs.readFileSync(goldensPath, 'utf8'));

    assert.strictEqual(content.total_personas, 6, 'Must contain exactly 6 golden personas');
    assert.strictEqual(content.personas.length, 6);

    for (const p of content.personas) {
      assert.ok(p.persona_id, 'Persona must have id');
      assert.ok(p.title, 'Persona must have title');
      assert.ok(p.input.rank > 0, 'Candidate rank must be positive');

      const sheet = p.optimized_choice_sheet;
      assert.ok(sheet.total_choices > 0, 'Choice sheet must have choices');
      assert.ok(sheet.total_seat_probability >= 0 && sheet.total_seat_probability <= 1.0);
      assert.ok(sheet.likely_or_better_count >= 0);

      // Verify choice ordering satisfies utility monotonicity
      const topSamples = sheet.top_choices_sample;
      for (let i = 0; i < topSamples.length - 1; i++) {
        assert.ok(
          topSamples[i].utility_score >= topSamples[i + 1].utility_score - 0.01,
          `Utility score must be non-increasing in choice order: ${topSamples[i].utility_score} vs ${topSamples[i + 1].utility_score}`,
        );
      }

      // Verify Monte Carlo simulation results
      const sim = p.simulation_outcomes;
      assert.strictEqual(sim.total_runs, 2000);
      assert.ok(sim.any_seat_probability >= 0 && sim.any_seat_probability <= 1.0);
      assert.ok(sim.top_3_probability >= 0 && sim.top_3_probability <= 1.0);
      assert.ok(sim.top_5_probability >= 0 && sim.top_5_probability <= 1.0);
      assert.ok(sim.top_3_probability <= sim.top_5_probability + 0.001);
    }
  });
});
