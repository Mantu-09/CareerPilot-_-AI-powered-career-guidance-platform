const fs = require('fs');

const pqFile = 'backend/auth-service/src/services/college-finder/parseCollegeQuery.ts';
let pqContent = fs.readFileSync(pqFile, 'utf8');
const isCRLF = pqContent.includes('\r\n');
let normPq = pqContent.replace(/\r\n/g, '\n');

// 1. Budget fix: don't match seats as budget
const budgetTarget = `  const budgetNumMatch = rawLower.match(/(?:budget|fee|fees|under|below|less\\s*than|within)\\s*(?:of|is|:)?\\s*(?:rs\\.?|inr|₹)?\\s*(\\d+(?:\\.\\d+)?)\\s*(lakh|lakhs|lpa|k|thousand|cr|crore)?/i);`;

const budgetReplacement = `  const budgetNumMatch = !/\\bseats?\\b/i.test(rawLower) ? rawLower.match(/(?:budget|fee|fees|under|below|less\\s*than|within)\\s*(?:of|is|:)?\\s*(?:rs\\.?|inr|₹)?\\s*(\\d+(?:\\.\\d+)?)\\s*(lakh|lakhs|lpa|k|thousand|cr|crore)?/i) : null;`;

normPq = normPq.replace(budgetTarget, budgetReplacement);

// 2. Add branch and seats before return
const returnTarget = `  return {
    stream,
    states,
    city,
    budgetMaxInr,
    exam,
    rank,
    collegeType,
    management: null,
    keywords: Array.from(new Set(keywords)),
    intent,
  };`;

const returnReplacement = `  // 9. Branch & Seats Extraction (Phase 6)
  let branch: string | null = null;
  let maxSeats: number | null = null;
  let minSeats: number | null = null;

  if (/\\b(ai|artificial\\s*intelligence|ai\\s*and\\s*ml|aiml|machine\\s*learning)\\b/i.test(rawLower)) {
    branch = 'Artificial Intelligence';
    if (!keywords.includes('AI')) keywords.push('AI');
  } else if (/\\b(data\\s*science|big\\s*data)\\b/i.test(rawLower)) {
    branch = 'Data Science';
    if (!keywords.includes('Data Science')) keywords.push('Data Science');
  } else if (/\\b(cyber\\s*security|cyber|infosec)\\b/i.test(rawLower)) {
    branch = 'Cyber Security';
    if (!keywords.includes('Cyber Security')) keywords.push('Cyber Security');
  } else if (/\\b(aerospace|aeronautical)\\b/i.test(rawLower)) {
    branch = 'Aerospace Engineering';
    if (!keywords.includes('Aerospace')) keywords.push('Aerospace');
  } else if (/\\b(cse|computer\\s*science)\\b/i.test(rawLower)) {
    branch = 'Computer Science';
  }

  const underSeatsMatch = rawLower.match(/(?:under|less\\s*than|below|within|<=|<)\\s*(\\d+)\\s*seats?/i);
  if (underSeatsMatch) {
    maxSeats = parseInt(underSeatsMatch[1], 10);
  }

  const overSeatsMatch = rawLower.match(/(?:over|more\\s*than|above|>=|>)\\s*(\\d+)\\s*seats?/i);
  if (overSeatsMatch) {
    minSeats = parseInt(overSeatsMatch[1], 10);
  }

  return {
    stream,
    states,
    city,
    budgetMaxInr,
    exam,
    rank,
    collegeType,
    management: null,
    keywords: Array.from(new Set(keywords)),
    intent,
    branch,
    maxSeats,
    minSeats,
  };`;

normPq = normPq.replace(returnTarget, returnReplacement);
fs.writeFileSync(pqFile, isCRLF ? normPq.replace(/\n/g, '\r\n') : normPq);
console.log('✓ Successfully updated fallbackParseQuery in parseCollegeQuery.ts');
