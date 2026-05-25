/**
 * Seeds initial papers data — categories, boards, subjects, exam types, and sample papers.
 * Runs at auth-service startup; skips if data already exists.
 */
import { PaperCategory, Board, Subject, ExamType, Paper, PaperQuestion } from './models';

const PLACEHOLDER_PDF = 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf';

export async function seedPapersData(): Promise<void> {
  try {
    // Skip if categories already seeded
    const existingCats = await PaperCategory.count();
    if (existingCats > 0) {
      console.log('📚 Papers data already seeded — skipping');
      return;
    }

    console.log('🌱 Seeding initial papers data...');

    // ── Categories ────────────────────────────────────────────────────────────
    const [school, competitive, college] = await Promise.all([
      PaperCategory.create({ name: 'School Boards',    slug: 'school-boards',    description: 'CBSE, ICSE and State Board papers for Class 10 & 12', icon: '🏫', order: 1 }),
      PaperCategory.create({ name: 'Competitive Exams',slug: 'competitive-exams', description: 'JEE, NEET, CUET, GATE, CAT, UPSC and more',             icon: '🏆', order: 2 }),
      PaperCategory.create({ name: 'College Exams',    slug: 'college-exams',    description: 'University semester and entrance exams',                 icon: '🎓', order: 3 }),
    ]);

    // ── Boards ────────────────────────────────────────────────────────────────
    const [cbse, icse, maharashtra, jeeBoard, neetBoard] = await Promise.all([
      Board.create({ name: 'CBSE',      slug: 'cbse',      shortName: 'CBSE',  type: 'central', state: null }),
      Board.create({ name: 'ICSE',      slug: 'icse',      shortName: 'ICSE',  type: 'central', state: null }),
      Board.create({ name: 'Maharashtra',slug: 'maharashtra',shortName: 'MH',  type: 'state',   state: 'Maharashtra' }),
      Board.create({ name: 'JEE',       slug: 'jee',       shortName: 'JEE',   type: 'national', state: null }),
      Board.create({ name: 'NEET',      slug: 'neet',      shortName: 'NEET',  type: 'national', state: null }),
    ]);

    // ── Subjects ──────────────────────────────────────────────────────────────
    const [physics, chemistry, math, biology, english, history, economics, computerSci] = await Promise.all([
      Subject.create({ name: 'Physics',          slug: 'physics',       code: 'PHY', icon: '⚡', color: '#3b82f6' }),
      Subject.create({ name: 'Chemistry',        slug: 'chemistry',     code: 'CHM', icon: '🧪', color: '#10b981' }),
      Subject.create({ name: 'Mathematics',      slug: 'mathematics',   code: 'MAT', icon: '📐', color: '#6366f1' }),
      Subject.create({ name: 'Biology',          slug: 'biology',       code: 'BIO', icon: '🧬', color: '#22c55e' }),
      Subject.create({ name: 'English',          slug: 'english',       code: 'ENG', icon: '📝', color: '#f59e0b' }),
      Subject.create({ name: 'History',          slug: 'history',       code: 'HIS', icon: '🏛️', color: '#ef4444' }),
      Subject.create({ name: 'Economics',        slug: 'economics',     code: 'ECO', icon: '📈', color: '#8b5cf6' }),
      Subject.create({ name: 'Computer Science', slug: 'computer-science',code:'CS', icon: '💻', color: '#06b6d4' }),
    ]);

    // ── Exam Types ────────────────────────────────────────────────────────────
    const [class10, class12, jeeMain, jeeAdv, neetUg, gate] = await Promise.all([
      ExamType.create({ categoryId: (school as any).id,      name: 'Class 10 Board',        slug: 'class-10-board',  difficulty: 'medium', duration: '3 hours', totalMarks: 80 }),
      ExamType.create({ categoryId: (school as any).id,      name: 'Class 12 Board',        slug: 'class-12-board',  difficulty: 'medium', duration: '3 hours', totalMarks: 80 }),
      ExamType.create({ categoryId: (competitive as any).id, name: 'JEE Main',              slug: 'jee-main',        difficulty: 'hard',   duration: '3 hours', totalMarks: 300 }),
      ExamType.create({ categoryId: (competitive as any).id, name: 'JEE Advanced',          slug: 'jee-advanced',    difficulty: 'expert', duration: '3 hours', totalMarks: 360 }),
      ExamType.create({ categoryId: (competitive as any).id, name: 'NEET UG',               slug: 'neet-ug',         difficulty: 'hard',   duration: '3.2 hours', totalMarks: 720 }),
      ExamType.create({ categoryId: (competitive as any).id, name: 'GATE',                  slug: 'gate',            difficulty: 'hard',   duration: '3 hours', totalMarks: 100 }),
    ]);

    // ── Sample Papers with Digital Exam ───────────────────────────────────────
    const papers = await Promise.all([
      Paper.create({ categoryId: (school as any).id, examTypeId: (class10 as any).id, boardId: (cbse as any).id, subjectId: (math as any).id,
        title: 'CBSE Class 10 Mathematics 2024', slug: 'cbse-class-10-mathematics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'medium',
        totalMarks: 80, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 180 }),
      Paper.create({ categoryId: (school as any).id, examTypeId: (class10 as any).id, boardId: (cbse as any).id, subjectId: (physics as any).id,
        title: 'CBSE Class 10 Science 2024', slug: 'cbse-class-10-science-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'medium',
        totalMarks: 80, isVerified: true, isFeatured: false, hasDigitalExam: true, durationMinutes: 180 }),
      Paper.create({ categoryId: (school as any).id, examTypeId: (class12 as any).id, boardId: (cbse as any).id, subjectId: (physics as any).id,
        title: 'CBSE Class 12 Physics 2024', slug: 'cbse-class-12-physics-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 70, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 180 }),
      Paper.create({ categoryId: (school as any).id, examTypeId: (class12 as any).id, boardId: (cbse as any).id, subjectId: (chemistry as any).id,
        title: 'CBSE Class 12 Chemistry 2024', slug: 'cbse-class-12-chemistry-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 70, isVerified: true, isFeatured: false, hasDigitalExam: true, durationMinutes: 180 }),
      Paper.create({ categoryId: (competitive as any).id, examTypeId: (jeeMain as any).id, boardId: (jeeBoard as any).id, subjectId: (math as any).id,
        title: 'JEE Main Mathematics January 2024', slug: 'jee-main-mathematics-jan-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 100, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 60 }),
      Paper.create({ categoryId: (competitive as any).id, examTypeId: (jeeMain as any).id, boardId: (jeeBoard as any).id, subjectId: (physics as any).id,
        title: 'JEE Main Physics January 2024', slug: 'jee-main-physics-jan-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 100, isVerified: true, isFeatured: false, hasDigitalExam: true, durationMinutes: 60 }),
      Paper.create({ categoryId: (competitive as any).id, examTypeId: (neetUg as any).id, boardId: (neetBoard as any).id, subjectId: (biology as any).id,
        title: 'NEET UG Biology 2024', slug: 'neet-ug-biology-2024',
        year: 2024, fileUrl: PLACEHOLDER_PDF, hasSolution: true, language: 'en', difficulty: 'hard',
        totalMarks: 360, isVerified: true, isFeatured: true, hasDigitalExam: true, durationMinutes: 200 }),
    ]);

    // ── Sample MCQ Questions for first paper ──────────────────────────────────
    const mathPaper = papers[0] as any;
    const sampleQuestions = [
      { questionNumber: 1, questionTextEn: 'The product of two consecutive integers is 132. Find the integers.',
        optionAEn: '11, 12', optionBEn: '12, 13', optionCEn: '-12, -11', optionDEn: 'Both A and C', correctOption: 'D', marks: 2,
        explanationEn: '11×12=132 and (-12)×(-11)=132, so both pairs work.' },
      { questionNumber: 2, questionTextEn: 'What is the value of sin²θ + cos²θ?',
        optionAEn: '0', optionBEn: '1', optionCEn: 'sin θ', optionDEn: 'cos θ', correctOption: 'B', marks: 1,
        explanationEn: 'This is a fundamental trigonometric identity.' },
      { questionNumber: 3, questionTextEn: 'The sum of first n natural numbers is given by:',
        optionAEn: 'n(n+1)', optionBEn: 'n(n-1)/2', optionCEn: 'n(n+1)/2', optionDEn: 'n²', correctOption: 'C', marks: 1,
        explanationEn: 'Formula: Sₙ = n(n+1)/2' },
      { questionNumber: 4, questionTextEn: 'A quadratic equation has discriminant = 0. The roots are:',
        optionAEn: 'Real and distinct', optionBEn: 'Real and equal', optionCEn: 'Imaginary', optionDEn: 'None of the above', correctOption: 'B', marks: 1,
        explanationEn: 'When D=0, both roots are equal and real.' },
      { questionNumber: 5, questionTextEn: 'The area of a circle with radius r is:',
        optionAEn: '2πr', optionBEn: 'πr', optionCEn: 'πr²', optionDEn: '2πr²', correctOption: 'C', marks: 1,
        explanationEn: 'Area = πr²' },
    ];
    await PaperQuestion.bulkCreate(sampleQuestions.map(q => ({ ...q, paperId: mathPaper.id, negativeMarks: 0 })));

    // Add questions to JEE Main Physics paper too
    const physicsPaper = papers[5] as any;
    const physicsQuestions = [
      { questionNumber: 1, questionTextEn: 'A ball is thrown vertically upward with velocity 20 m/s. Time to reach max height (g=10 m/s²):',
        optionAEn: '1 s', optionBEn: '2 s', optionCEn: '4 s', optionDEn: '5 s', correctOption: 'B', marks: 4, negativeMarks: 1,
        explanationEn: 't = v/g = 20/10 = 2 s' },
      { questionNumber: 2, questionTextEn: "Ohm's law states that V = IR. If resistance doubles, current:",
        optionAEn: 'Doubles', optionBEn: 'Halves', optionCEn: 'Stays same', optionDEn: 'Becomes zero', correctOption: 'B', marks: 4, negativeMarks: 1,
        explanationEn: 'I = V/R. If R doubles and V is constant, I halves.' },
      { questionNumber: 3, questionTextEn: 'The SI unit of force is:',
        optionAEn: 'Joule', optionBEn: 'Watt', optionCEn: 'Newton', optionDEn: 'Pascal', correctOption: 'C', marks: 4, negativeMarks: 1,
        explanationEn: 'Force is measured in Newtons (N).' },
    ];
    await PaperQuestion.bulkCreate(physicsQuestions.map(q => ({ ...q, paperId: physicsPaper.id })));

    console.log(`✅ Papers seeded: ${papers.length} papers, categories, boards, subjects, exam types`);
  } catch (err) {
    console.error('⚠️  Papers seed failed (non-fatal):', err);
    // Non-fatal — server continues even if seeding fails
  }
}
