import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateUgcText, normalizeReportPayload } from '../../utils/ugcModeration';

describe('Amendment G: Backend UGC Moderation & Nullable Provenance Fields', () => {
  it('accepts clean educational reviews and rejects spam/profanity/link floods', () => {
    assert.equal(
      validateUgcText('Helpful physics revision summary for JoSAA aspirants.', 'Review').ok,
      true
    );
    // Conservative guard must NOT block legitimate academic/law/economics discussions
    assert.equal(
      validateUgcText('Laws regulating betting and gaming in India are complex.', 'Review').ok,
      true
    );

    const profanity = validateUgcText('This stupid fucking spam site is trash', 'Review');
    assert.equal(profanity.ok, false);

    const flood = validateUgcText('aaaaaaaaaaaaa great course', 'Title');
    assert.equal(flood.ok, false);

    const links = validateUgcText(
      'Check https://a.com https://b.com https://c.com for deals',
      'Review',
      { maxUrls: 2 }
    );
    assert.equal(links.ok, false);
  });

  it('normalizes moderation report reasons safely', () => {
    const copyright = normalizeReportPayload({
      reason: 'COPYRIGHT',
      details: 'Official paper excerpt without clear permission.',
    });
    assert.equal(copyright.ok, true);
    assert.equal(copyright.reason, 'copyright');

    const fallbackReason = normalizeReportPayload({ reason: 'unknown-type' });
    assert.equal(fallbackReason.ok, true);
    assert.equal(fallbackReason.reason, 'other');

    const abusiveDetails = normalizeReportPayload({
      reason: 'spam',
      details: 'free followers crypto giveaway https://a.com https://b.com',
    });
    assert.equal(abusiveDetails.ok, false);
  });

  it('defines optional nullable provenance columns on Note & Paper models cleanly', () => {
    const root = path.resolve(process.cwd(), 'backend');
    const noteModel = fs.readFileSync(
      path.join(root, 'notes-service/src/models/Note.model.ts'),
      'utf8'
    );
    const paperModel = fs.readFileSync(
      path.join(root, 'auth-service/src/papers/models.ts'),
      'utf8'
    );
    for (const field of ['source', 'sourceUrl', 'license', 'copyrightHolder', 'uploaderAttestation']) {
      assert.match(noteModel, new RegExp(`\\b${field}\\b`), `Note missing ${field}`);
      assert.match(paperModel, new RegExp(`\\b${field}\\b`), `Paper missing ${field}`);
    }
  });

  it('does not switch auto-approved reviews to pending without an admin moderation queue', () => {
    const root = path.resolve(process.cwd(), 'backend');
    const inquiryCtrl = fs.readFileSync(
      path.join(root, 'accommodation-service/src/controllers/inquiry.controller.ts'),
      'utf8'
    );
    assert.match(inquiryCtrl, /is_approved:\s*true/);
  });

  it('validates report payloads before querying DB so invalid payloads on zero-UUID return 400 cleanly', () => {
    const root = path.resolve(process.cwd(), 'backend');
    for (const rel of [
      'auth-service/src/controllers/feedback.controller.ts',
      'auth-service/src/controllers/home-tutor.controller.ts',
      'auth-service/src/papers/routes.ts',
      'accommodation-service/src/controllers/inquiry.controller.ts',
    ]) {
      const src = fs.readFileSync(path.join(root, rel), 'utf8');
      const normIdx = src.indexOf('normalizeReportPayload(req.body');
      assert.notEqual(normIdx, -1, `Missing normalizeReportPayload in ${rel}`);
      const postReportIdx = src.indexOf('findByPk', src.lastIndexOf('report', normIdx));
      assert.ok(
        postReportIdx === -1 || normIdx < postReportIdx,
        `normalizeReportPayload should precede findByPk in ${rel}`
      );
    }
  });
});
