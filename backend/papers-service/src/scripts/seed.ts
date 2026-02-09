import { connectDatabase } from '../config/database';
import { 
  PaperCategory, 
  Board, 
  ExamType, 
  Subject, 
  Paper 
} from '../models';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const seedDatabase = async () => {
  try {
    await connectDatabase();
    logger.info('🌱 Starting database seeding...');

    // ============ CATEGORIES ============
    const categories = await PaperCategory.bulkCreate([
      {
        id: uuidv4(),
        name: 'School Board Exams',
        slug: 'school',
        description: 'Previous year papers for Class 10, 11, and 12 board examinations',
        icon: 'GraduationCap',
        order: 1,
      },
      {
        id: uuidv4(),
        name: 'College & University',
        slug: 'college',
        description: 'Semester examination papers from various universities and colleges',
        icon: 'Building2',
        order: 2,
      },
      {
        id: uuidv4(),
        name: 'Competitive Exams',
        slug: 'competitive',
        description: 'Previous year papers for JEE, NEET, UPSC, SSC, and other competitive exams',
        icon: 'Trophy',
        order: 3,
      },
    ], { ignoreDuplicates: true });

    logger.info(`✅ Created ${categories.length} categories`);

    // Get category IDs
    const schoolCat = await PaperCategory.findOne({ where: { slug: 'school' } });
    const collegeCat = await PaperCategory.findOne({ where: { slug: 'college' } });
    const competitiveCat = await PaperCategory.findOne({ where: { slug: 'competitive' } });

    // ============ BOARDS ============
    const boards = await Board.bulkCreate([
      // National Boards
      { id: uuidv4(), name: 'Central Board of Secondary Education', slug: 'cbse', shortName: 'CBSE', type: 'school_board', description: 'National level board for schools in India' },
      { id: uuidv4(), name: 'Indian Certificate of Secondary Education', slug: 'icse', shortName: 'ICSE', type: 'school_board', description: 'Council for the Indian School Certificate Examinations' },
      
      // State Boards
      { id: uuidv4(), name: 'Maharashtra State Board', slug: 'msbshse', shortName: 'MSBSHSE', type: 'state_board', state: 'Maharashtra' },
      { id: uuidv4(), name: 'Uttar Pradesh Board', slug: 'up-board', shortName: 'UP Board', type: 'state_board', state: 'Uttar Pradesh' },
      { id: uuidv4(), name: 'Bihar School Examination Board', slug: 'bseb', shortName: 'BSEB', type: 'state_board', state: 'Bihar' },
      { id: uuidv4(), name: 'West Bengal Board', slug: 'wbbse', shortName: 'WBBSE', type: 'state_board', state: 'West Bengal' },
      { id: uuidv4(), name: 'Tamil Nadu Board', slug: 'tn-board', shortName: 'TN Board', type: 'state_board', state: 'Tamil Nadu' },
      { id: uuidv4(), name: 'Karnataka Secondary Education', slug: 'kseeb', shortName: 'KSEEB', type: 'state_board', state: 'Karnataka' },
      { id: uuidv4(), name: 'Rajasthan Board', slug: 'rbse', shortName: 'RBSE', type: 'state_board', state: 'Rajasthan' },
      { id: uuidv4(), name: 'Gujarat Secondary Education Board', slug: 'gseb', shortName: 'GSEB', type: 'state_board', state: 'Gujarat' },
      { id: uuidv4(), name: 'Madhya Pradesh Board', slug: 'mpbse', shortName: 'MPBSE', type: 'state_board', state: 'Madhya Pradesh' },
      { id: uuidv4(), name: 'Andhra Pradesh Board', slug: 'bseap', shortName: 'BSEAP', type: 'state_board', state: 'Andhra Pradesh' },
      { id: uuidv4(), name: 'Telangana Board', slug: 'tsbie', shortName: 'TSBIE', type: 'state_board', state: 'Telangana' },
      { id: uuidv4(), name: 'Kerala Board', slug: 'kerala-board', shortName: 'Kerala', type: 'state_board', state: 'Kerala' },
      { id: uuidv4(), name: 'Punjab Board', slug: 'pseb', shortName: 'PSEB', type: 'state_board', state: 'Punjab' },
      { id: uuidv4(), name: 'Haryana Board', slug: 'hbse', shortName: 'HBSE', type: 'state_board', state: 'Haryana' },
      
      // Universities
      { id: uuidv4(), name: 'Delhi University', slug: 'du', shortName: 'DU', type: 'university', state: 'Delhi' },
      { id: uuidv4(), name: 'Mumbai University', slug: 'mu', shortName: 'MU', type: 'university', state: 'Maharashtra' },
      { id: uuidv4(), name: 'Anna University', slug: 'anna', shortName: 'Anna', type: 'university', state: 'Tamil Nadu' },
      { id: uuidv4(), name: 'Pune University', slug: 'sppu', shortName: 'SPPU', type: 'university', state: 'Maharashtra' },
      { id: uuidv4(), name: 'Calcutta University', slug: 'cu', shortName: 'CU', type: 'university', state: 'West Bengal' },
      { id: uuidv4(), name: 'AKTU (Abdul Kalam Technical University)', slug: 'aktu', shortName: 'AKTU', type: 'university', state: 'Uttar Pradesh' },
      { id: uuidv4(), name: 'Gujarat Technological University', slug: 'gtu', shortName: 'GTU', type: 'university', state: 'Gujarat' },
      { id: uuidv4(), name: 'VTU (Visvesvaraya Technological University)', slug: 'vtu', shortName: 'VTU', type: 'university', state: 'Karnataka' },
      { id: uuidv4(), name: 'RGPV (Rajiv Gandhi Proudyogiki Vishwavidyalaya)', slug: 'rgpv', shortName: 'RGPV', type: 'university', state: 'Madhya Pradesh' },
      { id: uuidv4(), name: 'JNTU Hyderabad', slug: 'jntuh', shortName: 'JNTUH', type: 'university', state: 'Telangana' },
      
      // Exam Authorities
      { id: uuidv4(), name: 'National Testing Agency', slug: 'nta', shortName: 'NTA', type: 'exam_authority', description: 'Conducts JEE, NEET, UGC NET, CUET' },
      { id: uuidv4(), name: 'Union Public Service Commission', slug: 'upsc', shortName: 'UPSC', type: 'exam_authority', description: 'Conducts Civil Services, IFS, NDA, CDS exams' },
      { id: uuidv4(), name: 'Staff Selection Commission', slug: 'ssc', shortName: 'SSC', type: 'exam_authority', description: 'Conducts CGL, CHSL, MTS, JE exams' },
      { id: uuidv4(), name: 'Railway Recruitment Board', slug: 'rrb', shortName: 'RRB', type: 'exam_authority', description: 'Conducts NTPC, Group D, JE, ALP exams' },
      { id: uuidv4(), name: 'Institute of Banking Personnel Selection', slug: 'ibps', shortName: 'IBPS', type: 'exam_authority', description: 'Conducts PO, Clerk, SO, RRB exams' },
    ], { ignoreDuplicates: true });

    logger.info(`✅ Created ${boards.length} boards`);

    // ============ SUBJECTS ============
    const subjects = await Subject.bulkCreate([
      // Science Subjects
      { id: uuidv4(), name: 'Mathematics', slug: 'mathematics', code: 'MATH', icon: 'Calculator', color: '#3B82F6' },
      { id: uuidv4(), name: 'Physics', slug: 'physics', code: 'PHY', icon: 'Atom', color: '#8B5CF6' },
      { id: uuidv4(), name: 'Chemistry', slug: 'chemistry', code: 'CHEM', icon: 'FlaskConical', color: '#10B981' },
      { id: uuidv4(), name: 'Biology', slug: 'biology', code: 'BIO', icon: 'Leaf', color: '#22C55E' },
      
      // Languages
      { id: uuidv4(), name: 'English', slug: 'english', code: 'ENG', icon: 'Languages', color: '#F59E0B' },
      { id: uuidv4(), name: 'Hindi', slug: 'hindi', code: 'HIN', icon: 'Languages', color: '#EF4444' },
      { id: uuidv4(), name: 'Sanskrit', slug: 'sanskrit', code: 'SAN', icon: 'Languages', color: '#EC4899' },
      
      // Commerce Subjects
      { id: uuidv4(), name: 'Accountancy', slug: 'accountancy', code: 'ACC', icon: 'Receipt', color: '#6366F1' },
      { id: uuidv4(), name: 'Business Studies', slug: 'business-studies', code: 'BST', icon: 'Briefcase', color: '#0EA5E9' },
      { id: uuidv4(), name: 'Economics', slug: 'economics', code: 'ECO', icon: 'TrendingUp', color: '#14B8A6' },
      
      // Arts/Humanities
      { id: uuidv4(), name: 'History', slug: 'history', code: 'HIS', icon: 'Clock', color: '#A855F7' },
      { id: uuidv4(), name: 'Geography', slug: 'geography', code: 'GEO', icon: 'Globe', color: '#06B6D4' },
      { id: uuidv4(), name: 'Political Science', slug: 'political-science', code: 'POL', icon: 'Scale', color: '#84CC16' },
      { id: uuidv4(), name: 'Sociology', slug: 'sociology', code: 'SOC', icon: 'Users', color: '#F97316' },
      { id: uuidv4(), name: 'Psychology', slug: 'psychology', code: 'PSY', icon: 'Brain', color: '#D946EF' },
      
      // Computer & IT
      { id: uuidv4(), name: 'Computer Science', slug: 'computer-science', code: 'CS', icon: 'Monitor', color: '#1E40AF' },
      { id: uuidv4(), name: 'Informatics Practices', slug: 'informatics-practices', code: 'IP', icon: 'Code', color: '#4338CA' },
      
      // Other Subjects
      { id: uuidv4(), name: 'Physical Education', slug: 'physical-education', code: 'PE', icon: 'Dumbbell', color: '#DC2626' },
      { id: uuidv4(), name: 'Home Science', slug: 'home-science', code: 'HS', icon: 'Home', color: '#DB2777' },
      { id: uuidv4(), name: 'Fine Arts', slug: 'fine-arts', code: 'FA', icon: 'Palette', color: '#7C3AED' },
      
      // General
      { id: uuidv4(), name: 'General Knowledge', slug: 'general-knowledge', code: 'GK', icon: 'Lightbulb', color: '#F59E0B' },
      { id: uuidv4(), name: 'Reasoning', slug: 'reasoning', code: 'REA', icon: 'Puzzle', color: '#0891B2' },
      { id: uuidv4(), name: 'Quantitative Aptitude', slug: 'quantitative-aptitude', code: 'QA', icon: 'BarChart', color: '#059669' },
      { id: uuidv4(), name: 'English Language', slug: 'english-language', code: 'EL', icon: 'BookOpen', color: '#D97706' },
      { id: uuidv4(), name: 'Current Affairs', slug: 'current-affairs', code: 'CA', icon: 'Newspaper', color: '#7C3AED' },
    ], { ignoreDuplicates: true });

    logger.info(`✅ Created ${subjects.length} subjects`);

    // ============ EXAM TYPES ============
    const examTypes = await ExamType.bulkCreate([
      // School Exam Types
      { id: uuidv4(), categoryId: schoolCat!.id, name: 'Class 10 Board Exam', slug: 'class-10', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: schoolCat!.id, name: 'Class 11 Final Exam', slug: 'class-11', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: schoolCat!.id, name: 'Class 12 Board Exam', slug: 'class-12', difficulty: 'hard', duration: '3 hours' },
      
      // College Exam Types
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'B.Tech/B.E. Semester', slug: 'btech', difficulty: 'hard', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'BCA Semester', slug: 'bca', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'B.Sc. Semester', slug: 'bsc', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'B.Com. Semester', slug: 'bcom', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'B.A. Semester', slug: 'ba', difficulty: 'medium', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'MBA Semester', slug: 'mba', difficulty: 'hard', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'MCA Semester', slug: 'mca', difficulty: 'hard', duration: '3 hours' },
      { id: uuidv4(), categoryId: collegeCat!.id, name: 'M.Tech Semester', slug: 'mtech', difficulty: 'expert', duration: '3 hours' },
      
      // Competitive Exam Types - Engineering
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'JEE Main', slug: 'jee-main', difficulty: 'hard', duration: '3 hours', totalMarks: 300 },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'JEE Advanced', slug: 'jee-advanced', difficulty: 'expert', duration: '3 hours', totalMarks: 360 },
      
      // Competitive Exam Types - Medical
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'NEET UG', slug: 'neet-ug', difficulty: 'hard', duration: '3 hours 20 mins', totalMarks: 720 },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'NEET PG', slug: 'neet-pg', difficulty: 'expert', duration: '3 hours 30 mins', totalMarks: 800 },
      
      // Competitive Exam Types - Civil Services
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'UPSC Prelims', slug: 'upsc-prelims', difficulty: 'hard', duration: '2 hours each', totalMarks: 400 },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'UPSC Mains', slug: 'upsc-mains', difficulty: 'expert', duration: '3 hours each' },
      
      // Competitive Exam Types - SSC
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'SSC CGL', slug: 'ssc-cgl', difficulty: 'hard', duration: '60 mins each tier' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'SSC CHSL', slug: 'ssc-chsl', difficulty: 'medium', duration: '60 mins' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'SSC MTS', slug: 'ssc-mts', difficulty: 'easy', duration: '90 mins' },
      
      // Competitive Exam Types - Banking
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'IBPS PO', slug: 'ibps-po', difficulty: 'hard', duration: '3 hours' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'IBPS Clerk', slug: 'ibps-clerk', difficulty: 'medium', duration: '60 mins each' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'SBI PO', slug: 'sbi-po', difficulty: 'hard', duration: '3 hours' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'SBI Clerk', slug: 'sbi-clerk', difficulty: 'medium', duration: '60 mins each' },
      
      // Competitive Exam Types - Railways
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'RRB NTPC', slug: 'rrb-ntpc', difficulty: 'medium', duration: '90 mins' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'RRB Group D', slug: 'rrb-group-d', difficulty: 'easy', duration: '90 mins' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'RRB JE', slug: 'rrb-je', difficulty: 'hard', duration: '90 mins' },
      
      // Other Competitive
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'GATE', slug: 'gate', difficulty: 'expert', duration: '3 hours', totalMarks: 100 },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'CAT', slug: 'cat', difficulty: 'expert', duration: '2 hours', totalMarks: 228 },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'CUET', slug: 'cuet', difficulty: 'medium', duration: '45-60 mins per section' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'NDA', slug: 'nda', difficulty: 'hard', duration: '2.5 hours each' },
      { id: uuidv4(), categoryId: competitiveCat!.id, name: 'CDS', slug: 'cds', difficulty: 'hard', duration: '2 hours each' },
    ], { ignoreDuplicates: true });

    logger.info(`✅ Created ${examTypes.length} exam types`);

    // ============ SAMPLE PAPERS ============
    // Get references
    const cbse = await Board.findOne({ where: { slug: 'cbse' } });
    const icse = await Board.findOne({ where: { slug: 'icse' } });
    const upBoard = await Board.findOne({ where: { slug: 'up-board' } });
    const maharashtra = await Board.findOne({ where: { slug: 'msbshse' } });
    const nta = await Board.findOne({ where: { slug: 'nta' } });
    const upsc = await Board.findOne({ where: { slug: 'upsc' } });
    const ssc = await Board.findOne({ where: { slug: 'ssc' } });
    const aktu = await Board.findOne({ where: { slug: 'aktu' } });

    const math = await Subject.findOne({ where: { slug: 'mathematics' } });
    const physics = await Subject.findOne({ where: { slug: 'physics' } });
    const chemistry = await Subject.findOne({ where: { slug: 'chemistry' } });
    const biology = await Subject.findOne({ where: { slug: 'biology' } });
    const english = await Subject.findOne({ where: { slug: 'english' } });
    const cs = await Subject.findOne({ where: { slug: 'computer-science' } });
    const reasoning = await Subject.findOne({ where: { slug: 'reasoning' } });
    const gk = await Subject.findOne({ where: { slug: 'general-knowledge' } });

    const class10 = await ExamType.findOne({ where: { slug: 'class-10' } });
    const class12 = await ExamType.findOne({ where: { slug: 'class-12' } });
    const jeeMain = await ExamType.findOne({ where: { slug: 'jee-main' } });
    const neetUg = await ExamType.findOne({ where: { slug: 'neet-ug' } });
    const sscCgl = await ExamType.findOne({ where: { slug: 'ssc-cgl' } });
    const btech = await ExamType.findOne({ where: { slug: 'btech' } });

    const samplePapers: any[] = [];

    // Generate CBSE Class 10 Papers
    const years = [2025, 2024, 2023, 2022, 2021, 2020, 2019];
    const class10Subjects = [math, physics, chemistry, english, cs];

    for (const year of years) {
      for (const subj of class10Subjects) {
        if (subj) {
          samplePapers.push({
            id: uuidv4(),
            categoryId: schoolCat!.id,
            examTypeId: class10!.id,
            boardId: cbse!.id,
            subjectId: subj.id,
            title: `CBSE Class 10 ${subj.name} ${year}`,
            slug: `cbse-class-10-${subj.slug}-${year}`,
            description: `CBSE Class 10 ${subj.name} Board Examination Question Paper ${year}`,
            year,
            classLevel: '10',
            fileUrl: `/papers/cbse/class-10/${subj.slug}-${year}.pdf`,
            fileType: 'pdf',
            hasSolution: year >= 2022,
            solutionUrl: year >= 2022 ? `/papers/cbse/class-10/${subj.slug}-${year}-solution.pdf` : null,
            language: 'English',
            difficulty: 'medium',
            duration: '3 hours',
            totalMarks: 80,
            downloadCount: Math.floor(Math.random() * 5000) + 1000,
            viewCount: Math.floor(Math.random() * 10000) + 2000,
            rating: 4 + Math.random(),
            ratingCount: Math.floor(Math.random() * 100) + 10,
            tags: `cbse, class 10, ${subj.name.toLowerCase()}, board exam, ${year}`,
            isVerified: true,
            isFeatured: year >= 2024,
          });
        }
      }
    }

    // Generate CBSE Class 12 Papers
    const class12Subjects = [math, physics, chemistry, biology, english, cs];

    for (const year of years) {
      for (const subj of class12Subjects) {
        if (subj) {
          samplePapers.push({
            id: uuidv4(),
            categoryId: schoolCat!.id,
            examTypeId: class12!.id,
            boardId: cbse!.id,
            subjectId: subj.id,
            title: `CBSE Class 12 ${subj.name} ${year}`,
            slug: `cbse-class-12-${subj.slug}-${year}`,
            description: `CBSE Class 12 ${subj.name} Board Examination Question Paper ${year}`,
            year,
            classLevel: '12',
            stream: subj.slug === 'biology' ? 'science' : 'general',
            fileUrl: `/papers/cbse/class-12/${subj.slug}-${year}.pdf`,
            fileType: 'pdf',
            hasSolution: year >= 2022,
            solutionUrl: year >= 2022 ? `/papers/cbse/class-12/${subj.slug}-${year}-solution.pdf` : null,
            language: 'English',
            difficulty: 'hard',
            duration: '3 hours',
            totalMarks: 70,
            downloadCount: Math.floor(Math.random() * 8000) + 2000,
            viewCount: Math.floor(Math.random() * 15000) + 3000,
            rating: 4 + Math.random(),
            ratingCount: Math.floor(Math.random() * 150) + 20,
            tags: `cbse, class 12, ${subj.name.toLowerCase()}, board exam, ${year}`,
            isVerified: true,
            isFeatured: year >= 2024,
          });
        }
      }
    }

    // Generate JEE Main Papers
    const jeeYears = [2025, 2024, 2023, 2022, 2021, 2020];
    const jeeSessions = ['January', 'April'];

    for (const year of jeeYears) {
      for (const session of jeeSessions) {
        for (const shift of ['Shift-1', 'Shift-2']) {
          samplePapers.push({
            id: uuidv4(),
            categoryId: competitiveCat!.id,
            examTypeId: jeeMain!.id,
            boardId: nta!.id,
            subjectId: math!.id,
            title: `JEE Main ${year} ${session} ${shift}`,
            slug: `jee-main-${year}-${session.toLowerCase()}-${shift.toLowerCase()}`,
            description: `JEE Main ${year} ${session} Session ${shift} Complete Question Paper with Physics, Chemistry, and Mathematics`,
            year,
            examSession: `${session} ${shift}`,
            fileUrl: `/papers/jee/${year}-${session.toLowerCase()}-${shift.toLowerCase()}.pdf`,
            fileType: 'pdf',
            hasSolution: true,
            solutionUrl: `/papers/jee/${year}-${session.toLowerCase()}-${shift.toLowerCase()}-solution.pdf`,
            language: 'English',
            difficulty: 'hard',
            duration: '3 hours',
            totalMarks: 300,
            downloadCount: Math.floor(Math.random() * 20000) + 5000,
            viewCount: Math.floor(Math.random() * 40000) + 10000,
            rating: 4.3 + Math.random() * 0.6,
            ratingCount: Math.floor(Math.random() * 300) + 50,
            tags: `jee main, jee, ${year}, ${session.toLowerCase()}, engineering entrance, iit, nit`,
            isVerified: true,
            isFeatured: year >= 2024,
          });
        }
      }
    }

    // Generate NEET Papers
    for (const year of jeeYears) {
      samplePapers.push({
        id: uuidv4(),
        categoryId: competitiveCat!.id,
        examTypeId: neetUg!.id,
        boardId: nta!.id,
        subjectId: biology!.id,
        title: `NEET UG ${year}`,
        slug: `neet-ug-${year}`,
        description: `NEET UG ${year} Complete Question Paper with Physics, Chemistry, and Biology`,
        year,
        fileUrl: `/papers/neet/${year}.pdf`,
        fileType: 'pdf',
        hasSolution: true,
        solutionUrl: `/papers/neet/${year}-solution.pdf`,
        language: 'English',
        difficulty: 'hard',
        duration: '3 hours 20 mins',
        totalMarks: 720,
        downloadCount: Math.floor(Math.random() * 25000) + 8000,
        viewCount: Math.floor(Math.random() * 50000) + 15000,
        rating: 4.4 + Math.random() * 0.5,
        ratingCount: Math.floor(Math.random() * 400) + 80,
        tags: `neet, neet ug, ${year}, medical entrance, mbbs, aiims, medical`,
        isVerified: true,
        isFeatured: year >= 2024,
      });
    }

    // Generate SSC CGL Papers
    for (const year of [2024, 2023, 2022, 2021, 2020]) {
      for (const tier of ['Tier-1', 'Tier-2']) {
        samplePapers.push({
          id: uuidv4(),
          categoryId: competitiveCat!.id,
          examTypeId: sscCgl!.id,
          boardId: ssc!.id,
          subjectId: reasoning!.id,
          title: `SSC CGL ${year} ${tier}`,
          slug: `ssc-cgl-${year}-${tier.toLowerCase()}`,
          description: `SSC CGL ${year} ${tier} Question Paper`,
          year,
          examSession: tier,
          fileUrl: `/papers/ssc/cgl-${year}-${tier.toLowerCase()}.pdf`,
          fileType: 'pdf',
          hasSolution: true,
          solutionUrl: `/papers/ssc/cgl-${year}-${tier.toLowerCase()}-solution.pdf`,
          language: 'English',
          difficulty: tier === 'Tier-1' ? 'medium' : 'hard',
          duration: '60 mins',
          totalMarks: 200,
          downloadCount: Math.floor(Math.random() * 10000) + 3000,
          viewCount: Math.floor(Math.random() * 20000) + 5000,
          rating: 4.2 + Math.random() * 0.6,
          ratingCount: Math.floor(Math.random() * 200) + 30,
          tags: `ssc, cgl, ${year}, ${tier.toLowerCase()}, government job, competitive exam`,
          isVerified: true,
          isFeatured: year >= 2023,
        });
      }
    }

    // Generate B.Tech Papers (AKTU)
    for (const year of [2024, 2023, 2022, 2021]) {
      for (const sem of [1, 2, 3, 4, 5, 6, 7, 8]) {
        samplePapers.push({
          id: uuidv4(),
          categoryId: collegeCat!.id,
          examTypeId: btech!.id,
          boardId: aktu!.id,
          subjectId: cs!.id,
          title: `AKTU B.Tech CSE Sem ${sem} ${year}`,
          slug: `aktu-btech-cse-sem-${sem}-${year}`,
          description: `AKTU B.Tech Computer Science Semester ${sem} Question Papers ${year}`,
          year,
          semester: sem,
          course: 'B.Tech',
          specialization: 'Computer Science',
          fileUrl: `/papers/aktu/btech-cse-sem-${sem}-${year}.pdf`,
          fileType: 'pdf',
          hasSolution: year >= 2023,
          language: 'English',
          difficulty: sem > 4 ? 'hard' : 'medium',
          duration: '3 hours',
          downloadCount: Math.floor(Math.random() * 3000) + 500,
          viewCount: Math.floor(Math.random() * 5000) + 1000,
          rating: 4 + Math.random(),
          ratingCount: Math.floor(Math.random() * 50) + 5,
          tags: `aktu, btech, computer science, semester ${sem}, ${year}, engineering`,
          isVerified: true,
          isFeatured: year >= 2024 && sem <= 4,
        });
      }
    }

    // Insert all papers
    await Paper.bulkCreate(samplePapers, { ignoreDuplicates: true });
    logger.info(`✅ Created ${samplePapers.length} sample papers`);

    logger.info('🎉 Database seeding completed successfully!');
    logger.info(`
    Summary:
    - Categories: 3
    - Boards: ${boards.length}
    - Subjects: ${subjects.length}
    - Exam Types: ${examTypes.length}
    - Papers: ${samplePapers.length}
    `);

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
