/**
 * seed-papers.ts
 *
 * Seeds 10 digital-exam-enabled papers with 5 MCQ questions each.
 * Idempotent — skips if papers with has_digital_exam=true already exist.
 *
 * Usage: npm run seed-papers
 */
import { connectDatabase } from '../config/database';
import {
  PaperCategory,
  Board,
  ExamType,
  Subject,
  Paper,
  PaperQuestion,
} from '../models';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const PLACEHOLDER_PDF = 'https://www.orimi.com/pdf-test.pdf';

/** Create 5 sample MCQ questions for a paper */
function buildQuestions(paperId: string): object[] {
  const questionSets = [
    {
      q: 'Which planet is closest to the Sun?',
      qHi: 'सूर्य के सबसे निकट कौन सा ग्रह है?',
      a: 'Mercury', b: 'Venus', c: 'Earth', d: 'Mars',
      aHi: 'बुध', bHi: 'शुक्र', cHi: 'पृथ्वी', dHi: 'मंगल',
      correct: 'A' as const,
      exp: 'Mercury is the closest planet to the Sun in our solar system.',
      expHi: 'बुध हमारे सौर मंडल में सूर्य के सबसे निकट ग्रह है।',
      section: 'Science',
    },
    {
      q: 'What is the value of π (pi) approximately?',
      qHi: 'π (पाई) का मान लगभग क्या है?',
      a: '2.718', b: '3.141', c: '1.618', d: '2.302',
      aHi: '2.718', bHi: '3.141', cHi: '1.618', dHi: '2.302',
      correct: 'B' as const,
      exp: 'Pi (π) ≈ 3.14159... It is the ratio of a circle\'s circumference to its diameter.',
      expHi: 'पाई (π) ≈ 3.14159... यह एक वृत्त की परिधि और व्यास का अनुपात है।',
      section: 'Mathematics',
    },
    {
      q: 'Who is known as the Father of the Indian Constitution?',
      qHi: 'भारतीय संविधान के जनक के रूप में कौन जाने जाते हैं?',
      a: 'Mahatma Gandhi', b: 'Jawaharlal Nehru', c: 'B.R. Ambedkar', d: 'Sardar Patel',
      aHi: 'महात्मा गांधी', bHi: 'जवाहरलाल नेहरू', cHi: 'बी.आर. आम्बेडकर', dHi: 'सरदार पटेल',
      correct: 'C' as const,
      exp: 'Dr. B.R. Ambedkar was the chairman of the Drafting Committee of the Indian Constitution.',
      expHi: 'डॉ. बी.आर. आम्बेडकर भारतीय संविधान की प्रारूप समिति के अध्यक्ष थे।',
      section: 'General Knowledge',
    },
    {
      q: 'What is the chemical symbol for Gold?',
      qHi: 'सोने का रासायनिक प्रतीक क्या है?',
      a: 'Go', b: 'Gd', c: 'Au', d: 'Ag',
      aHi: 'Go', bHi: 'Gd', cHi: 'Au', dHi: 'Ag',
      correct: 'C' as const,
      exp: 'Gold\'s chemical symbol is Au, derived from the Latin word "Aurum".',
      expHi: 'सोने का रासायनिक प्रतीक Au है, जो लैटिन शब्द "Aurum" से लिया गया है।',
      section: 'Chemistry',
    },
    {
      q: 'Which is the largest ocean on Earth?',
      qHi: 'पृथ्वी पर सबसे बड़ा महासागर कौन सा है?',
      a: 'Atlantic Ocean', b: 'Indian Ocean', c: 'Arctic Ocean', d: 'Pacific Ocean',
      aHi: 'अटलांटिक महासागर', bHi: 'हिंद महासागर', cHi: 'आर्कटिक महासागर', dHi: 'प्रशांत महासागर',
      correct: 'D' as const,
      exp: 'The Pacific Ocean is the largest and deepest of Earth\'s oceanic divisions.',
      expHi: 'प्रशांत महासागर पृथ्वी के महासागरीय विभाजनों में सबसे बड़ा और गहरा है।',
      section: 'Geography',
    },
  ];

  return questionSets.map((qs, idx) => ({
    id: uuidv4(),
    paperId,
    questionNumber: idx + 1,
    questionTextEn: qs.q,
    questionTextHi: qs.qHi,
    optionAEn: qs.a,
    optionBEn: qs.b,
    optionCEn: qs.c,
    optionDEn: qs.d,
    optionAHi: qs.aHi,
    optionBHi: qs.bHi,
    optionCHi: qs.cHi,
    optionDHi: qs.dHi,
    correctOption: qs.correct,
    explanationEn: qs.exp,
    explanationHi: qs.expHi,
    marks: 4,
    negativeMarks: 1,
    section: qs.section,
  }));
}

const seedPapers = async (): Promise<void> => {
  try {
    await connectDatabase();
    logger.info('🌱 Starting digital papers seed...');

    // Skip if digital papers already exist
    const existingCount = await Paper.count({ where: { hasDigitalExam: true } as any });
    if (existingCount > 0) {
      logger.info(`⏭️  ${existingCount} digital papers already exist. Skipping seed.`);
      process.exit(0);
    }

    // ── Fetch or create categories ───────────────────────────────────
    const [schoolCat] = await PaperCategory.findOrCreate({
      where: { slug: 'school' },
      defaults: {
        id: uuidv4(),
        name: 'School Board Exams',
        slug: 'school',
        description: 'Previous year papers for Class 10, 11, and 12 board examinations',
        icon: 'GraduationCap',
        order: 1,
      },
    });

    const [collegeCat] = await PaperCategory.findOrCreate({
      where: { slug: 'college' },
      defaults: {
        id: uuidv4(),
        name: 'College & University',
        slug: 'college',
        description: 'Semester examination papers from various universities and colleges',
        icon: 'Building2',
        order: 2,
      },
    });

    const [competitiveCat] = await PaperCategory.findOrCreate({
      where: { slug: 'competitive' },
      defaults: {
        id: uuidv4(),
        name: 'Competitive Exams',
        slug: 'competitive',
        description: 'Previous year papers for JEE, NEET, UPSC, SSC, and other competitive exams',
        icon: 'Trophy',
        order: 3,
      },
    });

    // ── Fetch or create boards ───────────────────────────────────────
    const [cbse] = await Board.findOrCreate({
      where: { slug: 'cbse' },
      defaults: {
        id: uuidv4(),
        name: 'Central Board of Secondary Education',
        slug: 'cbse',
        shortName: 'CBSE',
        type: 'school_board',
      },
    });

    const [nta] = await Board.findOrCreate({
      where: { slug: 'nta' },
      defaults: {
        id: uuidv4(),
        name: 'National Testing Agency',
        slug: 'nta',
        shortName: 'NTA',
        type: 'exam_authority',
      },
    });

    const [sscBoard] = await Board.findOrCreate({
      where: { slug: 'ssc' },
      defaults: {
        id: uuidv4(),
        name: 'Staff Selection Commission',
        slug: 'ssc',
        shortName: 'SSC',
        type: 'exam_authority',
      },
    });

    const [aktu] = await Board.findOrCreate({
      where: { slug: 'aktu' },
      defaults: {
        id: uuidv4(),
        name: 'AKTU (Abdul Kalam Technical University)',
        slug: 'aktu',
        shortName: 'AKTU',
        type: 'university',
        state: 'Uttar Pradesh',
      },
    });

    // ── Fetch or create subjects ─────────────────────────────────────
    const [math] = await Subject.findOrCreate({
      where: { slug: 'mathematics' },
      defaults: { id: uuidv4(), name: 'Mathematics', slug: 'mathematics', code: 'MATH', icon: 'Calculator', color: '#3B82F6' },
    });

    const [physics] = await Subject.findOrCreate({
      where: { slug: 'physics' },
      defaults: { id: uuidv4(), name: 'Physics', slug: 'physics', code: 'PHY', icon: 'Atom', color: '#8B5CF6' },
    });

    const [chemistry] = await Subject.findOrCreate({
      where: { slug: 'chemistry' },
      defaults: { id: uuidv4(), name: 'Chemistry', slug: 'chemistry', code: 'CHEM', icon: 'FlaskConical', color: '#10B981' },
    });

    const [biology] = await Subject.findOrCreate({
      where: { slug: 'biology' },
      defaults: { id: uuidv4(), name: 'Biology', slug: 'biology', code: 'BIO', icon: 'Leaf', color: '#22C55E' },
    });

    const [english] = await Subject.findOrCreate({
      where: { slug: 'english' },
      defaults: { id: uuidv4(), name: 'English', slug: 'english', code: 'ENG', icon: 'Languages', color: '#F59E0B' },
    });

    const [cs] = await Subject.findOrCreate({
      where: { slug: 'computer-science' },
      defaults: { id: uuidv4(), name: 'Computer Science', slug: 'computer-science', code: 'CS', icon: 'Monitor', color: '#1E40AF' },
    });

    const [reasoning] = await Subject.findOrCreate({
      where: { slug: 'reasoning' },
      defaults: { id: uuidv4(), name: 'Reasoning', slug: 'reasoning', code: 'REA', icon: 'Puzzle', color: '#0891B2' },
    });

    // ── Fetch or create exam types ───────────────────────────────────
    const [class10] = await ExamType.findOrCreate({
      where: { slug: 'class-10' },
      defaults: { id: uuidv4(), categoryId: schoolCat.id, name: 'Class 10 Board Exam', slug: 'class-10', difficulty: 'medium', duration: '3 hours' },
    });

    const [class12] = await ExamType.findOrCreate({
      where: { slug: 'class-12' },
      defaults: { id: uuidv4(), categoryId: schoolCat.id, name: 'Class 12 Board Exam', slug: 'class-12', difficulty: 'hard', duration: '3 hours' },
    });

    const [jeeMain] = await ExamType.findOrCreate({
      where: { slug: 'jee-main' },
      defaults: { id: uuidv4(), categoryId: competitiveCat.id, name: 'JEE Main', slug: 'jee-main', difficulty: 'hard', duration: '3 hours', totalMarks: 300 },
    });

    const [neetUg] = await ExamType.findOrCreate({
      where: { slug: 'neet-ug' },
      defaults: { id: uuidv4(), categoryId: competitiveCat.id, name: 'NEET UG', slug: 'neet-ug', difficulty: 'hard', duration: '3 hours 20 mins', totalMarks: 720 },
    });

    const [sscCgl] = await ExamType.findOrCreate({
      where: { slug: 'ssc-cgl' },
      defaults: { id: uuidv4(), categoryId: competitiveCat.id, name: 'SSC CGL', slug: 'ssc-cgl', difficulty: 'hard', duration: '60 mins each tier' },
    });

    const [btech] = await ExamType.findOrCreate({
      where: { slug: 'btech' },
      defaults: { id: uuidv4(), categoryId: collegeCat.id, name: 'B.Tech/B.E. Semester', slug: 'btech', difficulty: 'hard', duration: '3 hours' },
    });

    // ── Build 10 papers ──────────────────────────────────────────────
    const paperDefs: any[] = [
      {
        categoryId: schoolCat.id, examTypeId: class10.id, boardId: cbse.id, subjectId: math.id,
        title: 'CBSE Class 10 Mathematics 2024 (Digital)', slug: 'cbse-class-10-mathematics-2024-digital',
        year: 2024, classLevel: '10', difficulty: 'medium', duration: '3 hours', totalMarks: 80,
        durationMinutes: 180, tags: 'cbse, class 10, mathematics, 2024, digital',
      },
      {
        categoryId: schoolCat.id, examTypeId: class10.id, boardId: cbse.id, subjectId: physics.id,
        title: 'CBSE Class 10 Science 2024 (Digital)', slug: 'cbse-class-10-science-2024-digital',
        year: 2024, classLevel: '10', difficulty: 'medium', duration: '3 hours', totalMarks: 80,
        durationMinutes: 180, tags: 'cbse, class 10, science, 2024, digital',
      },
      {
        categoryId: schoolCat.id, examTypeId: class12.id, boardId: cbse.id, subjectId: physics.id,
        title: 'CBSE Class 12 Physics 2024 (Digital)', slug: 'cbse-class-12-physics-2024-digital',
        year: 2024, classLevel: '12', stream: 'science', difficulty: 'hard', duration: '3 hours', totalMarks: 70,
        durationMinutes: 180, tags: 'cbse, class 12, physics, 2024, digital',
      },
      {
        categoryId: schoolCat.id, examTypeId: class12.id, boardId: cbse.id, subjectId: chemistry.id,
        title: 'CBSE Class 12 Chemistry 2024 (Digital)', slug: 'cbse-class-12-chemistry-2024-digital',
        year: 2024, classLevel: '12', stream: 'science', difficulty: 'hard', duration: '3 hours', totalMarks: 70,
        durationMinutes: 180, tags: 'cbse, class 12, chemistry, 2024, digital',
      },
      {
        categoryId: competitiveCat.id, examTypeId: jeeMain.id, boardId: nta.id, subjectId: math.id,
        title: 'JEE Main 2024 January Shift-1 (Digital)', slug: 'jee-main-2024-january-shift-1-digital',
        year: 2024, examSession: 'January Shift-1', difficulty: 'hard', duration: '3 hours', totalMarks: 300,
        durationMinutes: 180, tags: 'jee main, 2024, january, shift 1, digital, engineering entrance',
      },
      {
        categoryId: competitiveCat.id, examTypeId: jeeMain.id, boardId: nta.id, subjectId: physics.id,
        title: 'JEE Main 2024 April Shift-2 (Digital)', slug: 'jee-main-2024-april-shift-2-digital',
        year: 2024, examSession: 'April Shift-2', difficulty: 'hard', duration: '3 hours', totalMarks: 300,
        durationMinutes: 180, tags: 'jee main, 2024, april, shift 2, digital',
      },
      {
        categoryId: competitiveCat.id, examTypeId: neetUg.id, boardId: nta.id, subjectId: biology.id,
        title: 'NEET UG 2024 (Digital)', slug: 'neet-ug-2024-digital',
        year: 2024, difficulty: 'hard', duration: '3 hours 20 mins', totalMarks: 720,
        durationMinutes: 200, tags: 'neet, neet ug, 2024, medical entrance, digital',
      },
      {
        categoryId: competitiveCat.id, examTypeId: sscCgl.id, boardId: sscBoard.id, subjectId: reasoning.id,
        title: 'SSC CGL 2024 Tier-1 (Digital)', slug: 'ssc-cgl-2024-tier-1-digital',
        year: 2024, examSession: 'Tier-1', difficulty: 'medium', duration: '60 mins', totalMarks: 200,
        durationMinutes: 60, tags: 'ssc, cgl, 2024, tier 1, digital, government job',
      },
      {
        categoryId: collegeCat.id, examTypeId: btech.id, boardId: aktu.id, subjectId: cs.id,
        title: 'AKTU B.Tech CSE Sem 3 2024 (Digital)', slug: 'aktu-btech-cse-sem-3-2024-digital',
        year: 2024, semester: 3, course: 'B.Tech', specialization: 'Computer Science',
        difficulty: 'hard', duration: '3 hours', totalMarks: 100,
        durationMinutes: 180, tags: 'aktu, btech, computer science, semester 3, 2024, digital',
      },
      {
        categoryId: schoolCat.id, examTypeId: class12.id, boardId: cbse.id, subjectId: english.id,
        title: 'CBSE Class 12 English 2024 (Digital)', slug: 'cbse-class-12-english-2024-digital',
        year: 2024, classLevel: '12', difficulty: 'medium', duration: '3 hours', totalMarks: 80,
        durationMinutes: 180, tags: 'cbse, class 12, english, 2024, digital',
      },
    ];

    let papersCreated = 0;
    let questionsCreated = 0;

    for (const def of paperDefs) {
      // Resolve subject override
      const subjectId = def.subjectIdOverride ?? def.subjectId;
      delete def.subjectIdOverride;

      const paperId = uuidv4();

      await Paper.create({
        id: paperId,
        categoryId: def.categoryId,
        examTypeId: def.examTypeId,
        boardId: def.boardId,
        subjectId,
        title: def.title,
        slug: def.slug,
        description: `${def.title} — digital practice exam with MCQ questions and instant results.`,
        year: def.year,
        classLevel: def.classLevel,
        stream: def.stream,
        semester: def.semester,
        course: def.course,
        specialization: def.specialization,
        examSession: def.examSession,
        fileUrl: PLACEHOLDER_PDF,
        languageEnUrl: PLACEHOLDER_PDF,
        fileType: 'pdf',
        hasSolution: true,
        solutionUrl: PLACEHOLDER_PDF,
        solutionEnUrl: PLACEHOLDER_PDF,
        language: 'English',
        difficulty: def.difficulty,
        duration: def.duration,
        durationMinutes: def.durationMinutes,
        totalMarks: def.totalMarks,
        hasDigitalExam: true,
        downloadCount: Math.floor(Math.random() * 3000) + 100,
        viewCount: Math.floor(Math.random() * 8000) + 500,
        rating: 4 + Math.random() * 0.9,
        ratingCount: Math.floor(Math.random() * 80) + 10,
        tags: def.tags,
        isVerified: true,
        isFeatured: true,
        isActive: true,
      } as any);

      papersCreated++;

      // Create 5 questions
      const questions = buildQuestions(paperId);
      await PaperQuestion.bulkCreate(questions as any[], { ignoreDuplicates: true });
      questionsCreated += questions.length;
    }

    logger.info(`✅ Created ${papersCreated} digital papers with ${questionsCreated} questions`);
    logger.info('🎉 Paper seeding complete!');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Paper seed failed:', error);
    process.exit(1);
  }
};

seedPapers();
