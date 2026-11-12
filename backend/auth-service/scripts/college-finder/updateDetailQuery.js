const fs = require('fs');
const file = 'backend/auth-service/src/controllers/college-finder/collegeFinder.controller.ts';
let content = fs.readFileSync(file, 'utf8');

const target = `      // Programs
      selectRows(
        sequelize,
        \`SELECT
           id,
           program_name AS "name",
           degree_level AS "degreeLevel",
           stream,
           specialization,
           duration_years AS "durationYears",
           intake,
           entrance_exams AS "entranceExams"
         FROM cf_programs
         WHERE college_id = :collegeId
         ORDER BY degree_level ASC, program_name ASC;\`,
        { collegeId },
      ),`;

const replacement = `      // Programs (Phase 6: Rich AICTE / JoSAA Programmes & Seat Matrix with History)
      selectRows(
        sequelize,
        \`SELECT
           p.id,
           p.program_name AS "name",
           p.canonical_name AS "canonicalName",
           p.degree_level AS "degreeLevel",
           p.stream,
           p.specialization,
           p.duration_years AS "durationYears",
           p.intake,
           p.intake_current AS "intakeCurrent",
           p.intake_previous AS "intakePrevious",
           p.affiliating_body AS "affiliatingBody",
           p.status,
           p.flags,
           p.academic_year AS "academicYear",
           p.verified_status AS "verifiedStatus",
           p.entrance_exams AS "entranceExams",
           (
             SELECT json_agg(json_build_object(
               'academicYear', h.academic_year,
               'intake', h.intake,
               'intakePrevious', h.intake_previous,
               'status', h.status,
               'flags', h.flags
             ) ORDER BY h.academic_year DESC)
             FROM cf_program_intake_history h
             WHERE h.program_id = p.id
           ) AS "intakeHistory"
         FROM cf_programs p
         WHERE p.college_id = :collegeId
         ORDER BY p.degree_level ASC, p.program_name ASC;\`,
        { collegeId },
      ),`;

// Normalize newlines for matching
const normContent = content.replace(/\r\n/g, '\n');
const normTarget = target.replace(/\r\n/g, '\n');
const normReplacement = replacement.replace(/\r\n/g, '\n');

if (normContent.includes(normTarget)) {
  const isCRLF = content.includes('\r\n');
  const finalUpdated = normContent.replace(normTarget, normReplacement);
  fs.writeFileSync(file, isCRLF ? finalUpdated.replace(/\n/g, '\r\n') : finalUpdated);
  console.log('Successfully updated getCollegeDetail programs query');
} else {
  console.error('Target query not found in collegeFinder.controller.ts');
  process.exit(1);
}
