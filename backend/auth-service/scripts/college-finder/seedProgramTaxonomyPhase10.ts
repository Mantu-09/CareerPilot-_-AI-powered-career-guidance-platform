/**
 * seedProgramTaxonomyPhase10.ts — Phase 10 Task 6
 *
 * Adds law, management, arts, science, and commerce programmes with canonical names and rich aliases
 * into cf_program_taxonomy.
 *
 * Safe and idempotent: ON CONFLICT (level, branch_canonical) DO UPDATE SET aliases = EXCLUDED.aliases.
 */

import sequelize from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';

interface TaxonomyEntry {
  level: 'UG' | 'PG' | 'doctoral' | 'diploma';
  degree: string;
  discipline: string;
  branch_canonical: string;
  aliases: string[];
}

const PHASE10_PROGRAMMES: TaxonomyEntry[] = [
  // ── 1. Law (UG & PG) ────────────────────────────────────────────────────────
  {
    level: 'UG',
    degree: 'B.A. LL.B. (Hons.)',
    discipline: 'Law',
    branch_canonical: 'B.A. LL.B. (Hons.)',
    aliases: ['BA LLB Hons', 'B.A. LL.B. (Hons)', 'BALLB (Hons)', '5-Year BA LLB Hons', 'Integrated BA LLB Honours', 'BA-LLB-HONS', 'BA LLB'],
  },
  {
    level: 'UG',
    degree: 'B.B.A. LL.B. (Hons.)',
    discipline: 'Law',
    branch_canonical: 'B.B.A. LL.B. (Hons.)',
    aliases: ['BBA LLB Hons', 'B.B.A. LL.B. (Hons)', 'BBALLB (Hons)', '5-Year BBA LLB Hons', 'Corporate Law Integrated', 'BBA-LLB-HONS', 'BBA LLB'],
  },
  {
    level: 'UG',
    degree: 'B.Com. LL.B. (Hons.)',
    discipline: 'Law',
    branch_canonical: 'B.Com. LL.B. (Hons.)',
    aliases: ['BCom LLB Hons', 'B.Com. LL.B. (Hons)', 'BCom LLB', 'Taxation Law Integrated', 'B.Com LL.B (Hons)'],
  },
  {
    level: 'UG',
    degree: 'B.Sc. LL.B. (Hons.)',
    discipline: 'Law',
    branch_canonical: 'B.Sc. LL.B. (Hons.)',
    aliases: ['BSc LLB Hons', 'Science and Law Integrated', 'Cyber Law Integrated', 'B.Sc. LL.B. (Hons)'],
  },
  {
    level: 'UG',
    degree: 'LL.B.',
    discipline: 'Law',
    branch_canonical: 'LL.B. (3-Year)',
    aliases: ['3-Year LLB', 'Bachelor of Laws', 'Graduate LLB', 'LL.B', 'Three Year Law'],
  },
  {
    level: 'PG',
    degree: 'LL.M.',
    discipline: 'Law',
    branch_canonical: 'LL.M. (Corporate and Commercial Law)',
    aliases: ['LLM Corporate Law', 'Corporate Law LLM', 'LL.M. Corporate', 'Commercial Law LLM', 'Corporate and Commercial Law PG'],
  },
  {
    level: 'PG',
    degree: 'LL.M.',
    discipline: 'Law',
    branch_canonical: 'LL.M. (Constitutional and Administrative Law)',
    aliases: ['LLM Constitutional Law', 'Constitutional Law LLM', 'LL.M. Constitutional', 'Public Law LLM', 'Administrative Law PG'],
  },
  {
    level: 'PG',
    degree: 'LL.M.',
    discipline: 'Law',
    branch_canonical: 'LL.M. (Intellectual Property Rights)',
    aliases: ['LLM IPR', 'IPR Law LLM', 'Intellectual Property Law LLM', 'LL.M. Tech Law', 'IP Law PG'],
  },
  {
    level: 'PG',
    degree: 'LL.M.',
    discipline: 'Law',
    branch_canonical: 'LL.M. (Criminal and Security Law)',
    aliases: ['LLM Criminal Law', 'Criminal Law LLM', 'Criminology and Criminal Justice LLM', 'Criminal Justice PG'],
  },
  {
    level: 'PG',
    degree: 'LL.M.',
    discipline: 'Law',
    branch_canonical: 'LL.M. (International Law)',
    aliases: ['LLM International Law', 'Public International Law LLM', 'International Trade Law LLM', 'Human Rights Law LLM'],
  },

  // ── 2. Management (PG) ──────────────────────────────────────────────────────
  {
    level: 'PG',
    degree: 'M.B.A.',
    discipline: 'Management',
    branch_canonical: 'MBA (Business Analytics)',
    aliases: ['MBA Data Analytics', 'MBA in Business Analytics', 'MBA Big Data', 'Business Analytics Management PG', 'MBA Analytics'],
  },
  {
    level: 'PG',
    degree: 'M.B.A.',
    discipline: 'Management',
    branch_canonical: 'MBA (Operations and Supply Chain Management)',
    aliases: ['MBA SCM', 'Supply Chain MBA', 'Logistics Management MBA', 'Operations MBA', 'MBA Operations & SCM'],
  },
  {
    level: 'PG',
    degree: 'M.B.A.',
    discipline: 'Management',
    branch_canonical: 'MBA (Agri-Business Management)',
    aliases: ['MBA ABM', 'Agribusiness MBA', 'Agriculture Business Management', 'MBA Rural Management', 'Agri Business MBA'],
  },
  {
    level: 'PG',
    degree: 'M.B.A.',
    discipline: 'Management',
    branch_canonical: 'MBA (Healthcare and Hospital Management)',
    aliases: ['MBA Healthcare', 'Hospital Administration MBA', 'Health Services Management PG', 'MBA Hospital Management'],
  },
  {
    level: 'PG',
    degree: 'PGDM',
    discipline: 'Management',
    branch_canonical: 'PGDM (Finance)',
    aliases: ['PGDM Banking and Finance', 'PGDM in Finance', 'Financial Services PGDM', 'Post Graduate Diploma in Finance'],
  },
  {
    level: 'PG',
    degree: 'PGDM',
    discipline: 'Management',
    branch_canonical: 'PGDM (Marketing)',
    aliases: ['PGDM Marketing Management', 'PGDM Sales & Marketing', 'PGDM Retail Management', 'Post Graduate Diploma in Marketing'],
  },
  {
    level: 'PG',
    degree: 'PGDM',
    discipline: 'Management',
    branch_canonical: 'PGDM (Business Analytics)',
    aliases: ['PGDM Analytics', 'PGDM Data Science', 'PGDM in AI and Business Analytics', 'Post Graduate Diploma in Analytics'],
  },
  {
    level: 'PG',
    degree: 'Executive MBA',
    discipline: 'Management',
    branch_canonical: 'Executive MBA',
    aliases: ['EMBA', 'Executive Master of Business Administration', '1-Year MBA', 'MBA for Executives', 'PGPX'],
  },

  // ── 3. Arts & Humanities (UG) ───────────────────────────────────────────────
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Economics',
    aliases: ['BA Hons Economics', 'Economics Honours', 'B.A. Economics (Hons)', 'Applied Economics UG', 'BA-ECON-HONS', 'Economics Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) English',
    aliases: ['BA Hons English', 'English Honours', 'B.A. English (Hons)', 'English Literature Honours', 'BA-ENG-HONS', 'English Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Psychology',
    aliases: ['BA Hons Psychology', 'Psychology Honours', 'B.A. Psychology (Hons)', 'Applied Psychology Honours', 'Psychology Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Political Science',
    aliases: ['BA Hons Political Science', 'Pol Science Honours', 'B.A. Political Science (Hons)', 'Politics Honours', 'Political Science Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) History',
    aliases: ['BA Hons History', 'History Honours', 'B.A. History (Hons)', 'Ancient and Modern History UG', 'History Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Sociology',
    aliases: ['BA Hons Sociology', 'Sociology Honours', 'B.A. Sociology (Hons)', 'Social Sciences Honours', 'Sociology Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Journalism',
    aliases: ['BA Hons Journalism', 'Journalism Honours', 'B.A. Journalism and Mass Comm (Hons)', 'Media Studies Honours', 'BJMC Hons'],
  },
  {
    level: 'UG',
    degree: 'B.A.',
    discipline: 'Arts',
    branch_canonical: 'B.A. (Hons.) Philosophy',
    aliases: ['BA Hons Philosophy', 'Philosophy Honours', 'B.A. Philosophy (Hons)', 'Philosophy Hons'],
  },

  // ── 4. Science (UG) ─────────────────────────────────────────────────────────
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Physics',
    aliases: ['BSc Hons Physics', 'Physics Honours', 'B.Sc. Physics (Hons)', 'Applied Physics UG', 'Physics Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Chemistry',
    aliases: ['BSc Hons Chemistry', 'Chemistry Honours', 'B.Sc. Chemistry (Hons)', 'Chemical Sciences UG', 'Chemistry Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Mathematics',
    aliases: ['BSc Hons Mathematics', 'Maths Honours', 'B.Sc. Mathematics (Hons)', 'Applied Mathematics UG', 'Maths Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Computer Science',
    aliases: ['BSc Hons CS', 'Computer Science Honours', 'B.Sc. Computer Science (Hons)', 'BSc CS Honours', 'BSC-CS-HONS'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Statistics',
    aliases: ['BSc Hons Statistics', 'Statistics Honours', 'B.Sc. Statistics (Hons)', 'Applied Statistics UG', 'Statistics Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Data Science',
    aliases: ['BSc Hons Data Science', 'Data Science Honours', 'B.Sc. Data Science (Hons)', 'BSc Analytics', 'Data Science UG'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Biotechnology',
    aliases: ['BSc Hons Biotechnology', 'Biotechnology Honours', 'B.Sc. Biotech (Hons)', 'Applied Biotech UG', 'Biotechnology Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Zoology',
    aliases: ['BSc Hons Zoology', 'Zoology Honours', 'Animal Biology UG', 'Zoology Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Botany',
    aliases: ['BSc Hons Botany', 'Botany Honours', 'Plant Biology UG', 'Botany Hons'],
  },
  {
    level: 'UG',
    degree: 'B.Sc.',
    discipline: 'Science',
    branch_canonical: 'B.Sc. (Hons.) Environmental Science',
    aliases: ['BSc Hons Environmental Science', 'Environmental Science Honours', 'Ecology and Environment UG', 'Env Science Hons'],
  },

  // ── 5. Commerce (UG & PG) ───────────────────────────────────────────────────
  {
    level: 'UG',
    degree: 'B.Com.',
    discipline: 'Commerce',
    branch_canonical: 'B.Com. (Hons.)',
    aliases: ['BCom Hons', 'B.Com Honours', 'Bachelor of Commerce (Honours)', 'BCom (Hons)', 'Commerce Honours DU', 'BCOM-HONS'],
  },
  {
    level: 'UG',
    degree: 'B.Com.',
    discipline: 'Commerce',
    branch_canonical: 'B.Com. (Accounting and Finance)',
    aliases: ['BAF', 'BCom A&F', 'B.Com Accounting and Finance', 'Financial Accounting UG', 'BCom Accounting'],
  },
  {
    level: 'UG',
    degree: 'B.Com.',
    discipline: 'Commerce',
    branch_canonical: 'B.Com. (Banking and Insurance)',
    aliases: ['BBI', 'BCom B&I', 'Banking and Insurance BCom', 'Financial Services BCom', 'BCom Banking'],
  },
  {
    level: 'UG',
    degree: 'B.Com.',
    discipline: 'Commerce',
    branch_canonical: 'B.Com. (Financial Markets)',
    aliases: ['BFM', 'Financial Markets BCom', 'Capital Markets UG', 'BCom Capital Markets'],
  },
  {
    level: 'PG',
    degree: 'M.Com.',
    discipline: 'Commerce',
    branch_canonical: 'M.Com. (Finance)',
    aliases: ['MCom Finance', 'Master of Commerce in Finance', 'Financial Management MCom', 'M.Com Finance'],
  },
  {
    level: 'PG',
    degree: 'M.Com.',
    discipline: 'Commerce',
    branch_canonical: 'M.Com. (Accounting)',
    aliases: ['MCom Accounting', 'Advanced Accounting MCom', 'Corporate Accounting PG', 'M.Com Accounting'],
  },
];

async function main() {
  await assertAllowedDb('seedProgramTaxonomyPhase10');
  console.log(`[seedProgramTaxonomyPhase10] Inserting / updating ${PHASE10_PROGRAMMES.length} canonical programmes across Law, Management, Arts, Science, and Commerce...`);

  let inserted = 0;
  let updated = 0;

  for (const p of PHASE10_PROGRAMMES) {
    const aliasLiteral = `ARRAY[${p.aliases.map((a) => `'${a.replace(/'/g, "''")}'`).join(',')}]`;
    const sql = `
      INSERT INTO cf_program_taxonomy (level, degree, discipline, branch_canonical, aliases)
      VALUES (:level, :degree, :discipline, :branch, ${aliasLiteral})
      ON CONFLICT (level, branch_canonical) 
      DO UPDATE SET 
        degree = EXCLUDED.degree,
        discipline = EXCLUDED.discipline,
        aliases = EXCLUDED.aliases,
        updated_at = NOW();
    `;

    await execStatement(sequelize, sql, {
      level: p.level,
      degree: p.degree,
      discipline: p.discipline,
      branch: p.branch_canonical,
    });
    inserted++;
  }

  console.log(`[seedProgramTaxonomyPhase10] Successfully processed ${inserted} taxonomy entries.`);
  await sequelize.close();
}

main().catch((err) => {
  console.error('[seedProgramTaxonomyPhase10] Fatal error:', err);
  process.exit(1);
});
