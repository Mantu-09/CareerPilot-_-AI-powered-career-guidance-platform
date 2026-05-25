/**
 * Seeds initial papers data.
 * ROBUST VERSION: Runs even when data already exists.
 * - Upserts categories with correct slugs
 * - Updates papers with null category_id using title heuristics
 * - Inserts seed papers using raw SQL ON CONFLICT DO NOTHING
 */
import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import { PaperCategory, Board, Subject, ExamType, Paper, PaperQuestion } from './models';

const PLACEHOLDER_PDF = 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf';

/** Find category by trying multiple slugs / name */
async function findOrCreateCategory(name: string, slugOptions: string[], description: string, icon: string, order: number): Promise<PaperCategory> {
  // Try each slug option
  for (const slug of slugOptions) {
    const existing = await PaperCategory.findOne({ where: { slug } });
    if (existing) return existing;
  }
  // Try by name
  const byName = await PaperCategory.findOne({ where: { name: { [Op.iLike]: `%${name.split(' ')[0]}%` } } });
  if (byName) return byName;
  // Create fresh
  return PaperCategory.create({ name, slug: slugOptions[0], description, icon, order });
}

/** Find board by slug options or create */
async function findOrCreateBoard(name: string, slugOptions: string[], shortName: string, type: string): Promise<Board> {
  for (const slug of slugOptions) {
    const b = await Board.findOne({ where: { slug } });
    if (b) return b;
  }
  return Board.create({ name, slug: slugOptions[0], shortName, type, state: null });
}

/** Find subject by slug or create */
async function findOrCreateSubject(name: string, slug: string, code: string, icon: string, color: string): Promise<Subject> {
  return (await Subject.findOne({ where: { slug } })) ||
    await Subject.create({ name, slug, code, icon, color });
}

/** Find exam type by slug or create */
async function findOrCreateExamType(name: string, slug: string, categoryId: string, difficulty: string, duration: string, totalMarks: number): Promise<ExamType> {
  return (await ExamType.findOne({ where: { slug } })) ||
    await ExamType.create({ name, slug, categoryId, difficulty, duration, totalMarks });
}

/** Insert paper via raw SQL ON CONFLICT (slug) DO NOTHING */
async function upsertPaper(data: Record<string, any>): Promise<string | null> {
  try {
    const [rows] = await sequelize.query(`
      INSERT INTO papers (
        id, category_id, exam_type_id, board_id, subject_id,
        title, slug, year, file_url, has_solution, language,
        difficulty, total_marks, is_verified, is_featured,
        has_digital_exam, duration_minutes, is_active
      ) VALUES (
        gen_random_uuid(), :categoryId, :examTypeId, :boardId, :subjectId,
        :title, :slug, :year, :fileUrl, :hasSolution, :language,
        :difficulty, :totalMarks, :isVerified, :isFeatured,
        :hasDigitalExam, :durationMinutes, true
      )
      ON CONFLICT (slug) DO NOTHING
      RETURNING id
    `, { replacements: data });
    return (rows as any[])[0]?.id ?? null;
  } catch (e: any) {
    console.warn(`  ⚠️ Paper upsert skipped (${data.title}): ${e.message}`);
    return null;
  }
}

export async function seedPapersData(): Promise<void> {
  try {
    console.log('🌱 Running papers seed (upsert mode)...');

    // ── Step 1: Upsert Categories ──────────────────────────────────────────────
    const school      = await findOrCreateCategory('School Board Exams',  ['school', 'school-boards'],       'CBSE, ICSE and State Board papers for Class 10 & 12',   '🏫', 1);
    const competitive = await findOrCreateCategory('Competitive Exams',   ['competitive','competitive-exams'], 'JEE, NEET, CUET, GATE, CAT, UPSC and more',             '🏆', 2);
    const college     = await findOrCreateCategory('College Exams',       ['college', 'college-exams'],       'University semester and entrance exams',                 '🎓', 3);

    console.log(`  ✅ Categories: school=${school.id.substring(0,8)}, competitive=${competitive.id.substring(0,8)}, college=${college.id.substring(0,8)}`);

    // ── Step 2: Assign category_id to all orphan papers using title heuristics ─
    await sequelize.query(`
      UPDATE papers
      SET category_id = :compId
      WHERE category_id IS NULL
        AND (
          title ILIKE '%jee%' OR title ILIKE '%neet%' OR title ILIKE '%upsc%'
          OR title ILIKE '%gate%' OR title ILIKE '%ssc%' OR title ILIKE '%gre%'
          OR title ILIKE '%cat %' OR title ILIKE '%entrance%' OR title ILIKE '%digital%'
          OR title ILIKE '%shift%' OR title ILIKE '%cuet%'
        )
    `, { replacements: { compId: competitive.id } });

    await sequelize.query(`
      UPDATE papers
      SET category_id = :schoolId
      WHERE category_id IS NULL
        AND (
          title ILIKE '%class 10%' OR title ILIKE '%class 12%' OR title ILIKE '%class 11%'
          OR title ILIKE '%cbse%' OR title ILIKE '%icse%' OR title ILIKE '%board exam%'
        )
    `, { replacements: { schoolId: school.id } });

    await sequelize.query(`
      UPDATE papers
      SET category_id = :collegeId
      WHERE category_id IS NULL
        AND (
          title ILIKE '%semester%' OR title ILIKE '%university%'
          OR title ILIKE '%b.tech%' OR title ILIKE '%mba%' OR title ILIKE '%bca%'
        )
    `, { replacements: { collegeId: college.id } });

    // Remaining orphans → competitive (most common)
    await sequelize.query(`
      UPDATE papers SET category_id = :compId WHERE category_id IS NULL
    `, { replacements: { compId: competitive.id } });

    // Also ensure is_active = true on all papers where it might be null
    await sequelize.query(`UPDATE papers SET is_active = true WHERE is_active IS NULL`);

    const [orphanCheck] = await sequelize.query(`SELECT COUNT(*) as n FROM papers WHERE category_id IS NULL`);
    console.log(`  ✅ Orphan papers remaining: ${(orphanCheck as any[])[0]?.n ?? '?'}`);

    // ── Step 3: Boards ─────────────────────────────────────────────────────────
    const [cbse, icse, jeeBoard, neetBoard] = await Promise.all([
      findOrCreateBoard('CBSE', ['cbse'], 'CBSE', 'central'),
      findOrCreateBoard('ICSE', ['icse'], 'ICSE', 'central'),
      findOrCreateBoard('JEE',  ['jee'],  'JEE',  'national'),
      findOrCreateBoard('NEET', ['neet'], 'NEET', 'national'),
    ]);

    // ── Step 4: Subjects ───────────────────────────────────────────────────────
    const [physics, chemistry, math, biology] = await Promise.all([
      findOrCreateSubject('Physics',     'physics',     'PHY', '⚡', '#3b82f6'),
      findOrCreateSubject('Chemistry',   'chemistry',   'CHM', '🧪', '#10b981'),
      findOrCreateSubject('Mathematics', 'mathematics', 'MAT', '📐', '#6366f1'),
      findOrCreateSubject('Biology',     'biology',     'BIO', '🧬', '#22c55e'),
    ]);

    // ── Step 5: Exam Types ─────────────────────────────────────────────────────
    const [class10, class12, jeeMain, neetUg] = await Promise.all([
      findOrCreateExamType('Class 10 Board', 'class-10-board', school.id,      'medium', '3 hours', 80),
      findOrCreateExamType('Class 12 Board', 'class-12-board', school.id,      'medium', '3 hours', 80),
      findOrCreateExamType('JEE Main',       'jee-main',       competitive.id, 'hard',   '3 hours', 300),
      findOrCreateExamType('NEET UG',        'neet-ug',        competitive.id, 'hard',   '3.2 hours', 720),
    ]);

    // ── Step 6: Seed papers (ON CONFLICT slug DO NOTHING) ─────────────────────
    const seedPapers = [
      { categoryId: school.id,      examTypeId: class10.id, boardId: cbse.id,     subjectId: math.id,
        title: 'CBSE Class 10 Mathematics 2024',     slug: 'cbse-class-10-mathematics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'medium',
        totalMarks: 80, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 180 },

      { categoryId: school.id,      examTypeId: class10.id, boardId: cbse.id,     subjectId: physics.id,
        title: 'CBSE Class 10 Science 2024',         slug: 'cbse-class-10-science-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'medium',
        totalMarks: 80, isVerified: true, isFeatured: false, hasDigitalExam: false, durationMinutes: 180 },

      { categoryId: school.id,      examTypeId: class12.id, boardId: cbse.id,     subjectId: physics.id,
        title: 'CBSE Class 12 Physics 2024',         slug: 'cbse-class-12-physics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 70, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 180 },

      { categoryId: school.id,      examTypeId: class12.id, boardId: cbse.id,     subjectId: chemistry.id,
        title: 'CBSE Class 12 Chemistry 2024',       slug: 'cbse-class-12-chemistry-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 70, isVerified: true, isFeatured: true, hasDigitalExam: false, durationMinutes: 180 },

      { categoryId: competitive.id, examTypeId: jeeMain.id, boardId: jeeBoard.id, subjectId: math.id,
        title: 'JEE Main Mathematics January 2024',  slug: 'jee-main-mathematics-jan-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 100, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 60 },

      { categoryId: competitive.id, examTypeId: jeeMain.id, boardId: jeeBoard.id, subjectId: physics.id,
        title: 'JEE Main Physics January 2024',      slug: 'jee-main-physics-jan-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 100, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 60 },

      { categoryId: competitive.id, examTypeId: neetUg.id,  boardId: neetBoard.id, subjectId: biology.id,
        title: 'NEET UG Biology 2024',               slug: 'neet-ug-biology-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 360, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 200 },

      { categoryId: competitive.id, examTypeId: jeeMain.id, boardId: jeeBoard.id, subjectId: chemistry.id,
        title: 'JEE Main Chemistry January 2024',    slug: 'jee-main-chemistry-jan-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 100, isVerified: true, isFeatured: false, hasDigitalExam: true, durationMinutes: 60 },

      { categoryId: school.id,      examTypeId: class12.id, boardId: icse.id,     subjectId: math.id,
        title: 'ICSE Class 12 Mathematics 2024',     slug: 'icse-class-12-mathematics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'medium',
        totalMarks: 80, isVerified: true, isFeatured: false, hasDigitalExam: false, durationMinutes: 180 },

      { categoryId: competitive.id, examTypeId: neetUg.id,  boardId: neetBoard.id, subjectId: physics.id,
        title: 'NEET UG Physics 2024',               slug: 'neet-ug-physics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 180, isVerified: true, isFeatured: false, hasDigitalExam: true, durationMinutes: 200 },
    ];

    let insertedCount = 0;
    const insertedIds: string[] = [];
    for (const p of seedPapers) {
      const id = await upsertPaper(p);
      if (id) { insertedCount++; insertedIds.push(id); }
    }
    console.log(`  ✅ Seed papers inserted/updated: ${insertedCount}`);

    // ── Step 7: Add sample MCQs to first newly inserted paper ─────────────────
    if (insertedIds.length > 0) {
      const firstId = insertedIds[0];
      const qCount = await PaperQuestion.count({ where: { paperId: firstId } });
      if (qCount === 0) {
        await PaperQuestion.bulkCreate([
          { paperId: firstId, questionNumber: 1,
            questionTextEn: 'The product of two consecutive integers is 132. The integers are:',
            optionAEn: '11, 12', optionBEn: '12, 13', optionCEn: '-12, -11', optionDEn: 'Both A and C',
            correctOption: 'D', marks: 2, negativeMarks: 0,
            explanationEn: '11×12=132 and (-12)×(-11)=132, so both pairs are valid.' },
          { paperId: firstId, questionNumber: 2,
            questionTextEn: 'sin²θ + cos²θ = ?',
            optionAEn: '0', optionBEn: '1', optionCEn: 'sin θ', optionDEn: 'cos θ',
            correctOption: 'B', marks: 1, negativeMarks: 0,
            explanationEn: 'Pythagorean trigonometric identity.' },
          { paperId: firstId, questionNumber: 3,
            questionTextEn: 'Sum of first n natural numbers:',
            optionAEn: 'n(n+1)', optionBEn: 'n(n-1)/2', optionCEn: 'n(n+1)/2', optionDEn: 'n²',
            correctOption: 'C', marks: 1, negativeMarks: 0,
            explanationEn: 'Sₙ = n(n+1)/2' },
        ]);
        console.log(`  ✅ MCQs seeded for paper ${firstId.substring(0,8)}`);
      }
    }

    // ── Final count ────────────────────────────────────────────────────────────
    const total = await Paper.count({ where: { isActive: true } });
    console.log(`✅ Papers seed complete: ${total} active papers in DB`);

  } catch (err: any) {
    console.error('⚠️  Papers seed error (non-fatal):', err.message);
  }
}
