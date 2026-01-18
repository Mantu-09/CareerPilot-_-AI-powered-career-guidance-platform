import { PromptTemplate } from '../types';

/**
 * Predefined prompt templates for students
 */
export const studentPrompts: PromptTemplate[] = [
  {
    id: 'career_confused',
    category: 'career',
    userType: 'student',
    displayText: "I'm confused about which career to choose",
    fullPrompt: `I'm a student currently in Class {student_class}. I'm confused about which career path to choose. My interests include {interests_from_profile}. Can you help me understand different career options that might suit me? Please consider:
- My academic performance: {marks_percentage}%
- My personality traits: {personality_summary}
- Current job market trends in India
- Realistic pathways considering my background`,
    requiredContext: ['student_class', 'interests', 'marks', 'personality_data'],
    priority: 1,
    tags: ['career', 'guidance', 'confusion'],
  },
  
  {
    id: 'stream_selection',
    category: 'stream',
    userType: 'student',
    displayText: "Which stream should I choose after 10th?",
    fullPrompt: `I'm currently in Class 10 and need to choose between Science (PCM/PCB), Commerce, or Arts stream for Class 11-12. Here's my profile:
- Subjects I enjoy: {favorite_subjects}
- Subjects where I score well: {strong_subjects}
- Career interests (if any): {career_interests}
- Financial background: {financial_category}
Please recommend the best stream for me with detailed reasoning, and explain what career options each stream opens up.`,
    requiredContext: ['favorite_subjects', 'strong_subjects'],
    priority: 2,
    tags: ['stream', '10th', 'science', 'commerce', 'arts'],
  },
  
  {
    id: 'college_search',
    category: 'college',
    userType: 'student',
    displayText: "Find best colleges for my profile",
    fullPrompt: `Help me find the best colleges based on my profile:
- Desired course/branch: {desired_branch}
- Expected entrance exam score: {exam_score}
- Budget constraints: {budget_range}
- Preferred location: {location_preference}
- Category: {category_general_obc_sc_st}
Please show me colleges where I have realistic chances of admission, sorted by best fit for my profile.`,
    requiredContext: ['desired_branch', 'budget', 'location'],
    priority: 3,
    tags: ['college', 'admission', 'search'],
  },
  
  {
    id: 'exam_preparation',
    category: 'exam',
    userType: 'student',
    displayText: "How should I prepare for my entrance exam?",
    fullPrompt: `I'm preparing for {exam_name} and need a study strategy. My current situation:
- Time remaining until exam: {months_remaining} months
- Current preparation level: {preparation_level}
- Daily study hours available: {study_hours}
- Strong topics: {strong_topics}
- Weak topics: {weak_topics}
Please create a personalized preparation roadmap with:
- Month-wise study plan
- Resource recommendations (books, online courses)
- Mock test strategy
- Topic prioritization based on exam weightage`,
    requiredContext: ['exam_name'],
    priority: 4,
    tags: ['exam', 'preparation', 'strategy'],
  },
  
  {
    id: 'coaching_recommendation',
    category: 'coaching',
    userType: 'student',
    displayText: "Find best coaching institutes in my city",
    fullPrompt: `I'm looking for coaching institutes for {exam_or_subject} in {city_name}. My requirements:
- Target exam/subject: {exam_or_subject}
- Budget: {budget_range}
- Preferred batch type: {online_offline_hybrid}
Please recommend top coaching institutes with success rates, faculty credentials, and fee structure.`,
    requiredContext: ['city_name'],
    priority: 5,
    tags: ['coaching', 'institute', 'recommendation'],
  },
  
  {
    id: 'scholarship_info',
    category: 'financial',
    userType: 'student',
    displayText: "What scholarships am I eligible for?",
    fullPrompt: `I need information about scholarships I'm eligible for. My details:
- Current class/year: {student_class}
- Academic performance: {percentage_cgpa}%
- Category: {category}
- Family income: {income_category}
- State of domicile: {state}
- Target course: {target_course}
Please list all scholarships (government and private) I can apply for, with eligibility criteria, deadlines, and expected amounts.`,
    requiredContext: ['student_class', 'state'],
    priority: 6,
    tags: ['scholarship', 'financial', 'eligibility'],
  },
  
  {
    id: 'internship_search',
    category: 'application',
    userType: 'student',
    displayText: "Help me find internships",
    fullPrompt: `I'm looking for internship opportunities. My profile:
- Current education level: {current_year} year, {branch}
- Skills: {skills_list}
- Preferred field: {preferred_field}
- Location preference: {location_preference}
Please show me relevant internship opportunities and guide me on application strategies and resume optimization.`,
    requiredContext: ['current_year', 'location'],
    priority: 7,
    tags: ['internship', 'job', 'placement'],
  },
  
  {
    id: 'take_assessment',
    category: 'career',
    userType: 'both',
    displayText: "🎯 Take career assessment for personalized guidance",
    fullPrompt: "redirect:assessment",
    requiredContext: [],
    priority: 0,
    tags: ['assessment', 'career'],
  },
];

/**
 * Predefined prompt templates for parents
 */
export const parentPrompts: PromptTemplate[] = [
  {
    id: 'parent_career_advice',
    category: 'career',
    userType: 'parent',
    displayText: "My child is confused about career direction",
    fullPrompt: `I'm a parent seeking career guidance for my child who is currently in Class {student_class}. My child's profile:
- Academic performance: {marks_percentage}%
- Interests: {interests_list}
- Strengths: {strengths_list}
As a parent, I'm concerned about job security, ROI for education, and realistic career options considering our financial situation. Please provide comprehensive guidance.`,
    requiredContext: ['student_class'],
    priority: 1,
    tags: ['parent', 'career', 'guidance'],
  },
  
  {
    id: 'parent_college_comparison',
    category: 'college',
    userType: 'parent',
    displayText: "Compare colleges for my child",
    fullPrompt: `I need to compare colleges for my child who has secured {exam_score} in {exam_name}. Our priorities:
- Budget: {budget_range}
- Location: Prefer {location_preference}
- Concerned about: Placements, safety, faculty quality
- Desired course: {course_name}
Please provide a detailed comparison of top colleges considering total cost, placement statistics, and ROI analysis.`,
    requiredContext: ['course'],
    priority: 2,
    tags: ['parent', 'college', 'comparison'],
  },
  
  {
    id: 'parent_financial_planning',
    category: 'financial',
    userType: 'parent',
    displayText: "Help me plan education finances",
    fullPrompt: `I need help planning finances for my child's education. Current situation:
- Child's current class: {student_class}
- Target course: {target_course}
- Our budget: {available_budget}
Please guide me on education loan options, scholarship opportunities, government schemes, and how to reduce costs without compromising quality.`,
    requiredContext: ['student_class'],
    priority: 3,
    tags: ['parent', 'financial', 'planning', 'loan'],
  },
];

/**
 * Get suggested prompts based on user context
 */
export function getSuggestedPrompts(userContext: {
  userType: 'student' | 'parent';
  studentClass?: string;
  hasCompletedAssessment?: boolean;
  recentSearches?: string[];
}): PromptTemplate[] {
  const { userType, studentClass, hasCompletedAssessment, recentSearches } = userContext;
  
  // Step 1: Filter by user type
  let relevantPrompts = userType === 'parent' 
    ? [...parentPrompts, ...studentPrompts.filter(p => p.userType === 'both')]
    : [...studentPrompts];
  
  // Step 2: Context-based prioritization
  if (studentClass === '10') {
    relevantPrompts = prioritizeByTags(relevantPrompts, ['stream', '10th']);
  } else if (studentClass === '12') {
    relevantPrompts = prioritizeByTags(relevantPrompts, ['college', 'exam', 'admission']);
  } else if (studentClass === 'graduation') {
    relevantPrompts = prioritizeByTags(relevantPrompts, ['internship', 'job', 'placement']);
  }
  
  // Step 3: Push assessment prompt to top if not completed
  if (!hasCompletedAssessment && userType === 'student') {
    const assessmentPrompt = studentPrompts.find(p => p.id === 'take_assessment');
    if (assessmentPrompt) {
      relevantPrompts = [assessmentPrompt, ...relevantPrompts.filter(p => p.id !== 'take_assessment')];
    }
  }
  
  // Step 4: Boost prompts based on recent activity
  if (recentSearches?.includes('college')) {
    relevantPrompts = prioritizeByTags(relevantPrompts, ['college', 'admission']);
  }
  
  // Return top 6 most relevant prompts
  return relevantPrompts.slice(0, 6);
}

/**
 * Prioritize prompts by tags
 */
function prioritizeByTags(prompts: PromptTemplate[], tags: string[]): PromptTemplate[] {
  return prompts.sort((a, b) => {
    const aScore = tags.filter(tag => a.tags.includes(tag)).length;
    const bScore = tags.filter(tag => b.tags.includes(tag)).length;
    if (aScore !== bScore) return bScore - aScore;
    return a.priority - b.priority;
  });
}

/**
 * Get prompt by ID
 */
export function getPromptById(promptId: string): PromptTemplate | undefined {
  return [...studentPrompts, ...parentPrompts].find(p => p.id === promptId);
}

/**
 * Fill prompt template with user data
 */
export function fillPromptTemplate(
  prompt: PromptTemplate,
  userData: Record<string, any>
): string {
  let filledPrompt = prompt.fullPrompt;
  
  // Replace all {variable} placeholders
  Object.keys(userData).forEach(key => {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    filledPrompt = filledPrompt.replace(regex, userData[key] || 'Not specified');
  });
  
  return filledPrompt;
}
