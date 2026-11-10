const fs = require('fs');

const file = 'backend/auth-service/src/models/college-finder/recomputeCompleteness.ts';
let content = fs.readFileSync(file, 'utf8');
const isCRLF = content.includes('\r\n');
let norm = content.replace(/\r\n/g, '\n');

const legacyTarget = `      -- Cutoffs: up to 15 points
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) THEN 15 ELSE 0 END)`;

const legacyReplacement = `      -- Cutoffs: up to 15 points
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) THEN 15 ELSE 0 END)

      -- Programmes & Seat Matrix: up to 5 points (Phase 6)
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_programs prog WHERE prog.college_id = c.id AND prog.status != 'closed' AND (prog.intake_current > 0 OR prog.intake > 0)) THEN 5 ELSE 0 END)`;

const v2Target = `        + (CASE WHEN c.year_established IS NOT NULL OR (c.website_url IS NOT NULL AND c.website_url != '') THEN 15 ELSE 0 END)`;

const v2Replacement = `        + (CASE WHEN c.year_established IS NOT NULL OR (c.website_url IS NOT NULL AND c.website_url != '') THEN 15 ELSE 0 END)
        + (CASE WHEN EXISTS (SELECT 1 FROM cf_programs prog WHERE prog.college_id = c.id AND prog.status != 'closed' AND (prog.intake_current > 0 OR prog.intake > 0)) THEN 15 ELSE 0 END)`;

norm = norm.replace(legacyTarget, legacyReplacement);
norm = norm.replace(v2Target, v2Replacement);

fs.writeFileSync(file, isCRLF ? norm.replace(/\n/g, '\r\n') : norm);
console.log('✓ Successfully updated recomputeCompleteness.ts with Phase 6 program bonuses');
