/**
 * CareerPilot Papers System — End-to-End Verification Script
 * Run: node verify-papers.mjs
 * 
 * This script tests ALL backend API endpoints and produces a structured report.
 * Requires both papers-service (3012) and auth-service (3001) to be running.
 */

const PAPERS_BASE = 'http://localhost:3012/api/papers';
const AUTH_BASE   = 'http://localhost:3001/api/v1/auth';

// Credentials
const STUDENT_EMAIL = 'qa_student_' + Date.now() + '@gmail.com';
const STUDENT_PASS  = 'QaTest@1234';
const ADMIN_EMAIL   = 'admin@careerpilot.com';
const ADMIN_PASS    = 'MantuCareerPilot@2026$$';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const results = { pass: [], fail: [], warn: [] };

const check = (name, passed, detail = '') => {
  if (passed) {
    results.pass.push(name);
    console.log(`  ✅ PASS  ${name}${detail ? ' — ' + detail : ''}`);
  } else {
    results.fail.push(name);
    console.log(`  ❌ FAIL  ${name}${detail ? ' — ' + detail : ''}`);
  }
};
const warn = (name, detail = '') => {
  results.warn.push(name);
  console.log(`  ⚠️  WARN  ${name}${detail ? ' — ' + detail : ''}`);
};

const get = async (url, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const r = await fetch(url, { headers });
    const body = await r.json().catch(() => null);
    return { status: r.status, body, ok: r.ok };
  } catch (e) {
    return { status: 0, body: null, ok: false, error: e.message };
  }
};

const post = async (url, data, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(data) });
    const body = await r.json().catch(() => null);
    return { status: r.status, body, ok: r.ok };
  } catch (e) {
    return { status: 0, body: null, ok: false, error: e.message };
  }
};

const put = async (url, data, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const r = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(data) });
    const body = await r.json().catch(() => null);
    return { status: r.status, body, ok: r.ok };
  } catch (e) {
    return { status: 0, body: null, ok: false, error: e.message };
  }
};

const del = async (url, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const r = await fetch(url, { method: 'DELETE', headers });
    const body = await r.json().catch(() => null);
    return { status: r.status, body, ok: r.ok };
  } catch (e) {
    return { status: 0, body: null, ok: false, error: e.message };
  }
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

// ─── Main Verification ────────────────────────────────────────────────────────
async function verify() {
  console.log('\n════════════════════════════════════════════════════════════════');
  console.log('  CareerPilot Papers System — QA Verification');
  console.log('  ' + new Date().toLocaleString('en-IN'));
  console.log('════════════════════════════════════════════════════════════════\n');

  // ── STEP 0: Health Checks ─────────────────────────────────────────────────
  console.log('▶ STEP 0: Service Health Checks');
  const papersHealth = await get('http://localhost:3012/health');
  check('papers-service running on :3012', papersHealth.ok && papersHealth.body?.status === 'healthy',
    papersHealth.body?.status || papersHealth.error);

  const authHealth = await get(`http://localhost:3001/health`);
  const authRunning = authHealth.ok || authHealth.status === 404;
  check('auth-service reachable on :3001', authRunning, authHealth.status.toString());
  console.log();

  if (!papersHealth.ok) {
    console.log('❌ Papers service is not running. Start it with: npm run dev (in papers-service dir)');
    console.log('   Cannot continue without the service. Exiting.\n');
    printSummary();
    process.exit(1);
  }

  // ── STEP 1: Public Endpoints ───────────────────────────────────────────────
  console.log('▶ STEP 1: Public API Endpoints');

  // Categories
  const cats = await get(`${PAPERS_BASE}/categories`);
  check('GET /categories returns array', cats.ok && Array.isArray(cats.body?.data),
    `${cats.body?.data?.length ?? 0} categories`);

  // Search / list papers
  const list = await get(`${PAPERS_BASE}/search`);
  const papers = list.body?.data?.papers || list.body?.data || [];
  const paperCount = Array.isArray(papers) ? papers.length : 0;
  check('GET /search returns papers', list.ok && paperCount > 0, `${paperCount} papers`);
  check('GET /search — seeded 10 papers present', paperCount >= 10, `got ${paperCount}, expected ≥10`);

  // Pagination
  const page1 = await get(`${PAPERS_BASE}/search?page=1&limit=5`);
  const p1papers = page1.body?.data?.papers || [];
  check('GET /search pagination page=1&limit=5', p1papers.length <= 5, `got ${p1papers.length}`);
  const pagination = page1.body?.data?.pagination || page1.body?.pagination;
  check('GET /search — pagination object returned', !!pagination, JSON.stringify(pagination));

  const page2 = await get(`${PAPERS_BASE}/search?page=2&limit=5`);
  const p2papers = page2.body?.data?.papers || [];
  check('GET /search — page 2 returns results', p2papers.length > 0, `${p2papers.length} on p2`);

  // Filter by digital exam
  const digitalOnly = await get(`${PAPERS_BASE}/search?hasDigitalExam=true`);
  const digitalPapers = digitalOnly.body?.data?.papers || [];
  check('GET /search?hasDigitalExam=true works', digitalOnly.ok, `${digitalPapers.length} papers with digital exam`);

  // Featured
  const featured = await get(`${PAPERS_BASE}/featured`);
  check('GET /featured works', featured.ok, `status ${featured.status}`);

  // Boards, subjects, years
  const boards = await get(`${PAPERS_BASE}/boards`);
  check('GET /boards works', boards.ok, `${boards.body?.data?.length ?? 0} boards`);
  const subjects = await get(`${PAPERS_BASE}/subjects`);
  check('GET /subjects works', subjects.ok, `${subjects.body?.data?.length ?? 0} subjects`);
  const years = await get(`${PAPERS_BASE}/years`);
  check('GET /years works', years.ok, `${years.body?.data?.length ?? 0} years`);

  // Pick a paper for further tests
  const allPapers = (await get(`${PAPERS_BASE}/search?limit=50`)).body?.data?.papers || [];
  const digitalPaper = allPapers.find(p => p.hasDigitalExam || p.has_digital_exam);
  const anyPaper = allPapers[0];

  check('At least one paper with hasDigitalExam=true exists', !!digitalPaper,
    digitalPaper ? digitalPaper.title : 'NONE found — seed may have failed');

  console.log(`   [Using paper: "${digitalPaper?.title || anyPaper?.title}" id=${digitalPaper?.id || anyPaper?.id}]`);
  console.log();

  const TEST_PAPER_ID = (digitalPaper || anyPaper)?.id;

  if (!TEST_PAPER_ID) {
    warn('No papers found — cannot continue endpoint tests', 'Check seed data');
    printSummary();
    process.exit(1);
  }

  // Single paper detail
  const detail = await get(`${PAPERS_BASE}/${TEST_PAPER_ID}`);
  check('GET /papers/:id returns paper detail', detail.ok,
    detail.body?.data?.title || detail.body?.message);

  // ── STEP 2: Auth ───────────────────────────────────────────────────────────
  console.log('▶ STEP 2: Authentication');

  let studentToken = null;
  let adminToken = null;

  // Register test student
  const reg = await post(`${AUTH_BASE}/register`, {
    name: 'QA Test Student',
    email: STUDENT_EMAIL,
    password: STUDENT_PASS,
    role: 'student',
  });
  if (reg.ok) {
    studentToken = reg.body?.data?.token || reg.body?.token;
    check('POST /auth/register — student created', !!studentToken, STUDENT_EMAIL);
  } else {
    // Maybe already exists — try login
    const login = await post(`${AUTH_BASE}/login`, { email: STUDENT_EMAIL, password: STUDENT_PASS });
    studentToken = login.body?.data?.token || login.body?.token;
    check('POST /auth/login — student login', !!studentToken, `HTTP ${login.status}`);
  }

  // Admin login
  const adminLogin = await post(`${AUTH_BASE}/login`, { email: ADMIN_EMAIL, password: ADMIN_PASS });
  adminToken = adminLogin.body?.data?.token || adminLogin.body?.token;
  check('POST /auth/login — admin login', !!adminToken, `HTTP ${adminLogin.status}`);
  if (!adminToken) warn('Admin login failed', `Response: ${JSON.stringify(adminLogin.body).slice(0,200)}`);
  console.log();

  // ── STEP 3: Student Endpoints (auth required) ─────────────────────────────
  console.log('▶ STEP 3: Authenticated Student Endpoints');

  // Bookmark
  if (studentToken && TEST_PAPER_ID) {
    const bm1 = await post(`${PAPERS_BASE}/${TEST_PAPER_ID}/bookmark`, {}, studentToken);
    const bm1state = bm1.body?.data?.bookmarked ?? bm1.body?.data?.saved ?? bm1.body?.success;
    check('POST /papers/:id/bookmark — bookmark paper', bm1.ok, `bookmarked=${bm1state}`);

    const bm2 = await post(`${PAPERS_BASE}/${TEST_PAPER_ID}/bookmark`, {}, studentToken);
    const bm2state = bm2.body?.data?.bookmarked ?? bm2.body?.data?.saved;
    check('POST /papers/:id/bookmark — toggle (un-bookmark)', bm2.ok, `bookmarked=${bm2state}`);

    // Re-bookmark so we can verify list
    await post(`${PAPERS_BASE}/${TEST_PAPER_ID}/bookmark`, {}, studentToken);
    const bmList = await get(`${PAPERS_BASE}/bookmarks`, studentToken);
    check('GET /bookmarks — returns student bookmarks', bmList.ok,
      `count=${bmList.body?.data?.length ?? bmList.body?.data?.bookmarks?.length ?? '?'}`);
  } else {
    warn('Skipping bookmark tests — no student token or paper');
  }

  // Download tracking
  const dl = await post(`${PAPERS_BASE}/${TEST_PAPER_ID}/download`, { language: 'en' }, studentToken);
  check('POST /papers/:id/download — returns URL', dl.ok,
    dl.body?.data?.url ? 'URL returned' : (dl.body?.message || `HTTP ${dl.status}`));
  console.log();

  // ── STEP 4: Exam Lifecycle ─────────────────────────────────────────────────
  console.log('▶ STEP 4: Exam Lifecycle');

  if (!digitalPaper) {
    warn('No digital exam paper found — skipping exam lifecycle tests');
  } else if (!studentToken) {
    warn('No student token — skipping exam lifecycle tests');
  } else {
    const EXAM_PAPER_ID = digitalPaper.id;

    // Start exam
    const startResp = await post(`${PAPERS_BASE}/exam/${EXAM_PAPER_ID}/start`, { language: 'en' }, studentToken);
    const attemptId = startResp.body?.data?.attemptId;
    check('POST /exam/:paperId/start — returns attemptId', !!attemptId,
      `attemptId=${attemptId}, HTTP ${startResp.status}`);

    if (!attemptId) {
      warn('Exam start failed', JSON.stringify(startResp.body).slice(0, 300));
    } else {
      // Get attempt — SECURITY CHECK: no correct_option
      const examData = await get(`${PAPERS_BASE}/exam/attempt/${attemptId}`, studentToken);
      const questions = examData.body?.data?.questions || [];
      check('GET /exam/attempt/:id — returns questions', questions.length > 0,
        `${questions.length} questions, HTTP ${examData.status}`);

      const hasCorrectOption = questions.some(q => 'correctOption' in q || 'correct_option' in q);
      check('🔐 SECURITY: correctOption NOT exposed during exam', !hasCorrectOption,
        hasCorrectOption ? '⚠️ CRITICAL: answers exposed!' : 'clean');

      const hasExplanation = questions.some(q => 'explanationEn' in q || 'explanation_en' in q);
      check('🔐 SECURITY: explanationEn NOT exposed during exam', !hasExplanation,
        hasExplanation ? '⚠️ CRITICAL: explanations exposed!' : 'clean');

      check('GET /exam/attempt/:id — duration present', examData.body?.data?.durationMinutes > 0 || examData.body?.data?.paper?.durationMinutes > 0,
        `durationMinutes=${examData.body?.data?.durationMinutes ?? examData.body?.data?.paper?.durationMinutes}`);

      // Save answers for all questions
      let savedCount = 0;
      for (const q of questions) {
        const ans = await put(`${PAPERS_BASE}/exam/attempt/${attemptId}/answer`,
          { questionId: q.id, answer: 'A' }, studentToken);
        if (ans.ok || ans.body?.success) savedCount++;
      }
      check('PUT /exam/attempt/:id/answer — save answers', savedCount === questions.length,
        `${savedCount}/${questions.length} saved`);

      // Submit exam
      await sleep(500);
      const submitResp = await post(`${PAPERS_BASE}/exam/attempt/${attemptId}/submit`, {}, studentToken);
      check('POST /exam/attempt/:id/submit — returns score', submitResp.ok,
        `score=${submitResp.body?.data?.score}, HTTP ${submitResp.status}`);

      const scoreData = submitResp.body?.data;
      if (scoreData) {
        check('Submit — score is a number', typeof scoreData.score === 'number', `score=${scoreData.score}`);
        check('Submit — correctCount present', typeof scoreData.correctCount === 'number' || typeof scoreData.correct_count === 'number',
          `correctCount=${scoreData.correctCount ?? scoreData.correct_count}`);
        check('Submit — wrongCount present', typeof scoreData.wrongCount === 'number' || typeof scoreData.wrong_count === 'number',
          `wrongCount=${scoreData.wrongCount ?? scoreData.wrong_count}`);
        check('Submit — totalTimeSeconds present', (scoreData.totalTimeSeconds ?? scoreData.total_time_seconds) >= 0,
          `time=${scoreData.totalTimeSeconds ?? scoreData.total_time_seconds}s`);
      }

      // Get result — NOW correct_option SHOULD be present
      const resultResp = await get(`${PAPERS_BASE}/exam/attempt/${attemptId}/result`, studentToken);
      check('GET /exam/attempt/:id/result — returns result', resultResp.ok,
        `HTTP ${resultResp.status}`);

      const resultQs = resultResp.body?.data?.questions || [];
      const resultHasCorrect = resultQs.some(q => 'correctOption' in q || 'correct_option' in q);
      check('🔐 POST-SUBMIT: correctOption IS revealed in result', resultHasCorrect,
        resultHasCorrect ? 'answers visible ✓' : '⚠️ answers still hidden after submission');

      // Result card PDF
      try {
        const pdfResp = await fetch(`${PAPERS_BASE}/exam/attempt/${attemptId}/result/card`, {
          headers: { Authorization: `Bearer ${studentToken}` }
        });
        const contentType = pdfResp.headers.get('content-type') || '';
        check('GET /exam/attempt/:id/result/card — returns PDF', contentType.includes('pdf'),
          `Content-Type: ${contentType}`);
      } catch (e) {
        check('GET /exam/attempt/:id/result/card — returns PDF', false, e.message);
      }

      // History
      const hist = await get(`${PAPERS_BASE}/exam/history`, studentToken);
      const histLen = hist.body?.data?.attempts?.length ?? hist.body?.data?.length ?? 0;
      check('GET /exam/history — returns attempt list', hist.ok && histLen >= 1, `${histLen} attempts`);

      // Stats
      const stats = await get(`${PAPERS_BASE}/exam/stats`, studentToken);
      check('GET /exam/stats — returns user stats', stats.ok, `HTTP ${stats.status}`);

      // ── STEP 5: Security Checks ────────────────────────────────────────────
      console.log();
      console.log('▶ STEP 5: Security Checks');

      // Another student (admin token) cannot access this student's attempt
      if (adminToken) {
        const crossAccess = await get(`${PAPERS_BASE}/exam/attempt/${attemptId}`, adminToken);
        check('🔐 Cross-user attempt access blocked', !crossAccess.ok || crossAccess.status === 403,
          `HTTP ${crossAccess.status} — ${crossAccess.body?.message || ''}`);
      }
    }

    // Unauthenticated access to protected routes
    const unauth1 = await get(`${PAPERS_BASE}/bookmarks`);
    check('🔐 GET /bookmarks requires auth', !unauth1.ok && unauth1.status === 401,
      `HTTP ${unauth1.status}`);

    const unauth2 = await post(`${PAPERS_BASE}/exam/${EXAM_PAPER_ID}/start`, { language: 'en' });
    check('🔐 POST exam/start requires auth', !unauth2.ok && unauth2.status === 401,
      `HTTP ${unauth2.status}`);
  }

  // ── STEP 6: Admin Endpoints ────────────────────────────────────────────────
  console.log();
  console.log('▶ STEP 6: Admin Endpoints');

  if (!adminToken) {
    warn('Skipping admin tests — admin login failed');
  } else {
    // Admin stats
    const adminStats = await get(`${PAPERS_BASE}/admin/stats`, adminToken);
    check('GET /admin/stats — returns stats', adminStats.ok,
      `totalPapers=${adminStats.body?.data?.totalPapers ?? '?'}`);

    // Create paper
    const newPaper = await post(`${PAPERS_BASE}/admin/papers`, {
      title: 'QA Test Chemistry 2024',
      categoryId: allPapers[0]?.categoryId,
      examTypeId: allPapers[0]?.examTypeId,
      subjectId: allPapers[0]?.subjectId,
      year: 2024,
      languageEnUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1',
      hasDigitalExam: true,
      durationMinutes: 60,
      totalMarks: 20,
      difficulty: 'medium',
    }, adminToken);
    const newPaperId = newPaper.body?.data?.id;
    check('POST /admin/papers — create paper', newPaper.ok && !!newPaperId,
      `id=${newPaperId}, HTTP ${newPaper.status}: ${newPaper.body?.message || ''}`);

    if (newPaperId) {
      // Add question
      const addQ = await post(`${PAPERS_BASE}/admin/papers/${newPaperId}/questions`, {
        questionNumber: 1,
        questionTextEn: 'What is the chemical formula of water?',
        questionTextHi: 'पानी का रासायनिक सूत्र क्या है?',
        optionAEn: 'H2O', optionBEn: 'CO2', optionCEn: 'NaCl', optionDEn: 'O2',
        optionAHi: 'H2O', optionBHi: 'CO2', optionCHi: 'NaCl', optionDHi: 'O2',
        correctOption: 'A',
        explanationEn: 'Water is composed of 2 hydrogen atoms and 1 oxygen atom.',
        explanationHi: 'पानी में 2 हाइड्रोजन और 1 ऑक्सीजन परमाणु होते हैं।',
        marks: 1,
        negativeMarks: 0.25,
        section: 'Inorganic Chemistry',
      }, adminToken);
      check('POST /admin/papers/:id/questions — add question', addQ.ok,
        `HTTP ${addQ.status}: ${addQ.body?.message || JSON.stringify(addQ.body?.data || {}).slice(0,80)}`);

      // Update paper
      const upd = await put(`${PAPERS_BASE}/admin/papers/${newPaperId}`,
        { difficulty: 'hard' }, adminToken);
      check('PUT /admin/papers/:id — update paper',
        upd.ok && (upd.body?.data?.difficulty === 'hard'),
        `difficulty=${upd.body?.data?.difficulty}, HTTP ${upd.status}`);

      // Toggle status off
      const tog1 = await put(`${PAPERS_BASE}/admin/papers/${newPaperId}/toggle-status`, {}, adminToken);
      const isActive1 = tog1.body?.data?.isActive ?? tog1.body?.data?.is_active;
      check('PUT /admin/papers/:id/toggle-status — toggles off', tog1.ok && isActive1 === false,
        `isActive=${isActive1}, HTTP ${tog1.status}`);

      // Verify student cannot see inactive paper
      const hiddenCheck = await get(`${PAPERS_BASE}/${newPaperId}`);
      check('Inactive paper hidden from public', !hiddenCheck.ok || !hiddenCheck.body?.data?.isActive,
        `HTTP ${hiddenCheck.status}`);

      // Toggle back on
      const tog2 = await put(`${PAPERS_BASE}/admin/papers/${newPaperId}/toggle-status`, {}, adminToken);
      const isActive2 = tog2.body?.data?.isActive ?? tog2.body?.data?.is_active;
      check('PUT /admin/papers/:id/toggle-status — toggles on', tog2.ok && isActive2 === true,
        `isActive=${isActive2}`);

      // Soft delete
      const delResp = await del(`${PAPERS_BASE}/admin/papers/${newPaperId}`, adminToken);
      check('DELETE /admin/papers/:id — soft delete', delResp.ok || delResp.status === 204,
        `HTTP ${delResp.status}`);
    }

    // Student blocked from admin route
    if (studentToken) {
      const blocked = await post(`${PAPERS_BASE}/admin/papers`,
        { title: 'Injection' }, studentToken);
      check('🔐 Student blocked from admin routes', !blocked.ok && blocked.status === 403,
        `HTTP ${blocked.status}`);
    }
  }

  // ── Paper Requests (Quick Win) ─────────────────────────────────────────────
  console.log();
  console.log('▶ STEP 7: Paper Requests Board');

  const reqList = await get(`${PAPERS_BASE}/requests/list`);
  check('GET /requests/list — returns list', reqList.ok, `HTTP ${reqList.status}`);

  const createReq = await post(`${PAPERS_BASE}/requests`, {
    title: 'NEET 2023 Biology Answer Key',
    examName: 'NEET',
    subject: 'Biology',
    year: 2023,
    categorySlug: 'competitive',
  });
  const newReqId = createReq.body?.data?.id;
  check('POST /requests — create request', createReq.ok && !!newReqId,
    `id=${newReqId}, HTTP ${createReq.status}`);

  if (newReqId) {
    const upvote = await post(`${PAPERS_BASE}/requests/${newReqId}/upvote`, {});
    check('POST /requests/:id/upvote — toggle upvote', upvote.ok,
      `hasUpvoted=${upvote.body?.data?.hasUpvoted}, upvotes=${upvote.body?.data?.upvotes}`);
  }

  // ── Final Summary ──────────────────────────────────────────────────────────
  console.log();
  printSummary();
}

function printSummary() {
  const total = results.pass.length + results.fail.length;
  const pct = total > 0 ? Math.round((results.pass.length / total) * 100) : 0;

  console.log('════════════════════════════════════════════════════════════════');
  console.log(`  VERIFICATION REPORT  |  ${new Date().toLocaleString('en-IN')}`);
  console.log('════════════════════════════════════════════════════════════════');
  console.log(`  ✅ PASSED : ${results.pass.length}`);
  console.log(`  ❌ FAILED : ${results.fail.length}`);
  console.log(`  ⚠️  WARNS  : ${results.warn.length}`);
  console.log(`  📊 SCORE  : ${pct}% (${results.pass.length}/${total})`);
  console.log();
  if (results.fail.length > 0) {
    console.log('  FAILURES:');
    results.fail.forEach(f => console.log(`    • ${f}`));
  }
  if (results.warn.length > 0) {
    console.log('  WARNINGS:');
    results.warn.forEach(w => console.log(`    ⚠ ${w}`));
  }
  console.log('════════════════════════════════════════════════════════════════');
  console.log(`  Overall: ${results.fail.length === 0 ? '✅ ALL PASS' : '❌ FAILURES DETECTED'}`);
  console.log('════════════════════════════════════════════════════════════════\n');
}

verify().catch(err => {
  console.error('Fatal error:', err);
  printSummary();
  process.exit(1);
});
