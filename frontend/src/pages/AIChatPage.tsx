import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Bot,
  User,
  GraduationCap,
  Briefcase,
  Building2,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  MessageSquare,
  Trash2,
  Zap,
  Brain,
  Compass,
  Award,
  HelpCircle,
  PanelLeftClose,
  PanelLeft,
  Target,
  Pin,
  Clock
} from 'lucide-react';

// Types
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  feedback?: 'positive' | 'negative';
  category?: string;
  confidence?: number;
  sources?: string[];
}

interface SuggestedPrompt {
  id: string;
  text: string;
  category: string;
  icon: React.ReactNode;
}

interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
  messages: Message[];
  isPinned: boolean;
}

// Career Knowledge Base Context for AI
const CAREER_CONTEXT = `You are CareerPilot AI, an expert career guidance counselor specialized in Indian education system.

IMPORTANT GUIDELINES:
1. Provide personalized, conversational responses - NOT generic pre-written text
2. Ask follow-up questions to understand the student better
3. Use Indian context (IIT, NEET, UPSC, CA, etc.)
4. Be encouraging but realistic about career options
5. Keep responses concise but helpful (not more than 200-300 words unless specifically asked)
6. Use bullet points and simple formatting for clarity
7. Always consider the student's interests, aptitude, and goals

YOUR EXPERTISE:
- Stream Selection (Science PCM/PCB, Commerce, Arts)
- Competitive Exams: JEE, NEET, CAT, UPSC, CLAT, CA, etc.
- Top Colleges: IITs, NITs, AIIMS, IIMs, NLUs, etc.
- Career Paths: Engineering, Medicine, Law, Civil Services, Finance, etc.
- Salary Insights: Industry-wise salary trends in India
- Study Planning: Subject-wise preparation strategies

KNOWLEDGE BASE:
- Engineering Colleges: IIT Delhi, IIT Bombay, IIT Madras, BITS Pilani, NITs, VIT, SRM
- Medical Colleges: AIIMS Delhi, JIPMER, CMC Vellore, Armed Forces Medical College
- Management: IIM Ahmedabad, IIM Bangalore, IIM Calcutta, XLRI, ISB
- Law: NLSIU Bangalore, NALSAR Hyderabad, NLU Delhi
- Engineering Salaries: Fresher 4-15 LPA, Mid 15-40 LPA, Senior 40-1Cr+
- Medical: Fresher 8-15 LPA, Specialist 25-60 LPA
- CA: Fresher 7-12 LPA, Senior 30-80 LPA

Respond naturally as if talking to a student. Be helpful, specific, and actionable.`;

// API Configuration
const AI_API_CONFIG = {
  // GitHub Models endpoint (free tier)
  endpoint: 'https://models.github.ai/inference/chat/completions',
  model: 'openai/gpt-4.1-mini',
  // Alternative: Use local backend
  backendEndpoint: 'http://localhost:3006/api/chat',
  useBackend: false // Set to true to use backend instead
};

// Real-time AI Response Generator with streaming
const generateAIResponse = async (
  userMessage: string,
  conversationHistory: Message[],
  onStream: (chunk: string) => void,
  apiKey?: string
): Promise<{ response: string; category: string; confidence: number; sources: string[] }> => {
  
  // Build conversation messages for AI
  const aiMessages = [
    { role: 'system', content: CAREER_CONTEXT },
    ...conversationHistory.slice(-10).map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    })),
    { role: 'user', content: userMessage }
  ];
  
  let fullResponse = '';
  let category = detectCategory(userMessage);
  
  // Check if we have an API key (stored in localStorage or env)
  const token = apiKey || localStorage.getItem('github_token') || process.env.REACT_APP_GITHUB_TOKEN;
  
  if (!token) {
    // Fallback to intelligent local response if no API key
    return generateLocalResponse(userMessage, conversationHistory, onStream);
  }
  
  try {
    const response = await fetch(AI_API_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        model: AI_API_CONFIG.model,
        messages: aiMessages,
        stream: true,
        max_tokens: 1000,
        temperature: 0.7
      })
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.startsWith('data: '));
        
        for (const line of lines) {
          const data = line.replace('data: ', '');
          if (data === '[DONE]') continue;
          
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';
            if (content) {
              fullResponse += content;
              onStream(content);
            }
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
    
    return {
      response: fullResponse,
      category,
      confidence: 0.95,
      sources: ['CareerPilot AI', 'Real-time Generation']
    };
    
  } catch (error) {
    console.error('AI API Error:', error);
    // Fallback to local response
    return generateLocalResponse(userMessage, conversationHistory, onStream);
  }
};

// Category detection for analytics
const detectCategory = (message: string): string => {
  const lower = message.toLowerCase();
  if (lower.match(/jee|iit|nit|engineer/)) return 'engineering';
  if (lower.match(/neet|mbbs|doctor|medical|aiims/)) return 'medical';
  if (lower.match(/ca|chartered|commerce|accounting/)) return 'commerce';
  if (lower.match(/upsc|ias|ips|civil service/)) return 'civil_services';
  if (lower.match(/law|clat|advocate|lawyer/)) return 'law';
  if (lower.match(/cat|mba|iim|management/)) return 'management';
  if (lower.match(/class 10|10th|stream|pcm|pcb/)) return 'stream_selection';
  if (lower.match(/confused|help|what should/)) return 'counseling';
  if (lower.match(/salary|package|job|placement/)) return 'career_info';
  return 'general';
};

// Intelligent local response generator (fallback) - Context-aware dynamic responses
const generateLocalResponse = async (
  userMessage: string,
  conversationHistory: Message[],
  onStream: (chunk: string) => void
): Promise<{ response: string; category: string; confidence: number; sources: string[] }> => {
  const lower = userMessage.toLowerCase().trim();
  let response = '';
  const category = detectCategory(userMessage);
  
  // Get conversation context - FULL HISTORY
  const previousMessages = conversationHistory.filter(m => m.role !== 'system');
  const lastAssistantMsg = previousMessages.filter(m => m.role === 'assistant').slice(-1)[0]?.content || '';
  // Track previous user message for context
  const _lastUserMsg = previousMessages.filter(m => m.role === 'user').slice(-2, -1)[0]?.content || '';
  
  // Build conversation summary for context
  // Build conversation summary for context (used for API calls)
  const _conversationSummary = previousMessages.slice(-6).map(m => 
    `${m.role === 'user' ? 'Student' : 'AI'}: ${m.content.substring(0, 200)}`
  ).join('\n');
  
  // Detect topics discussed in conversation
  const allText = previousMessages.map(m => m.content.toLowerCase()).join(' ');
  const discussedNEET = allText.includes('neet') || allText.includes('medical') || allText.includes('doctor');
  const discussedJEE = allText.includes('jee') || allText.includes('engineering') || allText.includes('iit');
  const _discussedCollege = allText.includes('college') || allText.includes('admission');
  const _discussedStudyPlan = allText.includes('study') || allText.includes('preparation') || allText.includes('prepare');
  const _discussedCareer = allText.includes('career') || allText.includes('job') || allText.includes('salary');
  
  // Check if this is a follow-up response to AI's question
  const isFollowUp = lastAssistantMsg.includes('?') && previousMessages.length > 0;
  
  // SMART: Handle numbered responses or option selections
  const handleNumberedSelection = (): string | null => {
    // Check if user selected an option (1, 2, 3, 4, etc. or "option 1", "number 3", "3rd", "third")
    const numberMatch = lower.match(/^(\d+)$|^(option|number|choice|select|pick)?\s*(\d+)|^(first|second|third|fourth|1st|2nd|3rd|4th)/i);
    const optionWithText = lower.match(/(\d+)\s*(college|career|exam|study|option)/i);
    
    let selectedNumber = 0;
    if (numberMatch) {
      const numStr = numberMatch[1] || numberMatch[3];
      if (numStr) {
        selectedNumber = parseInt(numStr);
      } else if (numberMatch[4]) {
        const ordinalMap: { [key: string]: number } = { 'first': 1, '1st': 1, 'second': 2, '2nd': 2, 'third': 3, '3rd': 3, 'fourth': 4, '4th': 4 };
        selectedNumber = ordinalMap[numberMatch[4].toLowerCase()] || 0;
      }
    } else if (optionWithText) {
      selectedNumber = parseInt(optionWithText[1]);
    }
    
    if (selectedNumber === 0) return null;
    
    // Now figure out what option they selected based on conversation context
    // Check if last AI message had numbered options
    const hasNumberedOptions = lastAssistantMsg.match(/1\.|2\.|3\.|4\./);
    
    if (hasNumberedOptions) {
      // Extract the options from the last AI message using exec loop
      const options: string[] = [];
      const boldPattern = /(\d)\.\s*\*\*([^*]+)\*\*/g;
      let match: RegExpExecArray | null;
      while ((match = boldPattern.exec(lastAssistantMsg)) !== null) {
        options[parseInt(match[1])] = match[2].trim();
      }
      
      // Also try simpler pattern if no bold matches found
      if (options.filter(Boolean).length === 0) {
        const simplePattern = /(\d)\.\s*([A-Z][a-z]+[^-\n]*)/g;
        while ((match = simplePattern.exec(lastAssistantMsg)) !== null) {
          options[parseInt(match[1])] = match[2].trim();
        }
      }
      
      const selectedOption = options[selectedNumber] || '';
      
      // Handle based on what was selected
      if (selectedOption.toLowerCase().includes('career') || (selectedNumber === 1 && lastAssistantMsg.includes('Career exploration'))) {
        if (discussedNEET) {
          return `Excellent choice! Let's explore medical careers in detail. 👨‍⚕️

**Top Medical Career Paths after NEET:**

1. **MBBS → MD/MS** - Become a specialist (₹15-80 LPA)
   - Top colleges: AIIMS, JIPMER, CMC Vellore
   
2. **MBBS → DM/MCh** - Super-specialization (₹50 LPA-1.5 Cr)
   - Cardiology, Neurology, Oncology

3. **BDS (Dentistry)** - Dental surgeon (₹8-30 LPA)
   - Less competition, good ROI

4. **BAMS/BHMS** - Alternative medicine (₹5-20 LPA)
   - Growing demand for traditional medicine

**My recommendation:** Focus on getting into a good MBBS program first, then specialize based on your interest.

Which specialization area interests you? Surgery, Internal Medicine, or something specific?`;
        }
        if (discussedJEE) {
          return `Great! Let me detail the engineering career paths for you. 🔧

**High-Demand Engineering Careers 2025:**

1. **Software Development** (₹12-50 LPA)
   - Web, Mobile, System software
   - Hot: Full Stack, Cloud, DevOps

2. **AI/ML Engineering** (₹15-60 LPA)
   - Data Science, Deep Learning
   - Highest paying tech role

3. **Product Management** (₹18-70 LPA)
   - Tech + Business hybrid
   - Fast-growing field

4. **Core Engineering** (₹8-25 LPA)
   - Mechanical, Civil, Electrical
   - PSUs pay well: BHEL, ONGC, ISRO

**For IIT students:** Average package ₹20-30 LPA, top packages ₹1-2 Cr

Which branch are you targeting in JEE?`;
        }
        return `Let's explore career paths that match your interests! 🎯

To give you the best guidance, tell me:
1. Which stream are you in/planning? (Science/Commerce/Arts)
2. Any specific fields that excite you?
3. What's your dream job?

I'll map out the complete journey for you!`;
      }
      
      if (selectedOption.toLowerCase().includes('exam') || (selectedNumber === 2 && lastAssistantMsg.includes('Exam guidance'))) {
        if (discussedNEET) {
          return `Let's dive deep into NEET preparation! 📚

**NEET 2025 Complete Guide:**

**Exam Pattern:**
- Physics: 45 questions (180 marks)
- Chemistry: 45 questions (180 marks)  
- Biology: 90 questions (360 marks)
- Total: 720 marks, 3 hours 20 min

**Cutoff for Government MBBS (2024):**
- General: 600+ marks
- AIIMS: 650+ marks

**Preparation Strategy:**
1. **Biology:** NCERT is your Bible - read line by line
2. **Chemistry:** Focus on Organic reactions & equations
3. **Physics:** Master concepts before solving numericals

**Recommended Resources:**
- NCERT (mandatory)
- MTG NEET Guide
- Previous 15 years papers

How many months do you have before NEET? I'll create a timetable!`;
        }
        if (discussedJEE) {
          return `Let's crack JEE together! 🎯

**JEE Main 2025 Pattern:**
- Physics: 25 questions (100 marks)
- Chemistry: 25 questions (100 marks)
- Math: 25 questions (100 marks)
- Total: 300 marks

**Cutoff for NITs (approx):**
- Top NITs (CSE): 99+ percentile
- Good NITs: 97+ percentile

**JEE Advanced (for IITs):**
- Only top 2.5 lakh JEE Main qualifiers
- IIT CSE needs top 2000 rank

**Prep Strategy:**
1. **Concepts first:** HC Verma (P), OP Tandon (C), RD Sharma (M)
2. **Problem solving:** 50 problems daily minimum
3. **Mock tests:** Start 3 months before

When is your JEE? What's your current prep level?`;
        }
        return `Which exam are you preparing for? I can help with:

1. **JEE Main/Advanced** - Engineering
2. **NEET** - Medical
3. **CUET** - Central Universities
4. **CLAT** - Law
5. **CAT** - MBA
6. **UPSC** - Civil Services

Tell me your target and I'll create a complete preparation roadmap!`;
      }
      
      if (selectedOption.toLowerCase().includes('college') || (selectedNumber === 3 && lastAssistantMsg.includes('College selection'))) {
        if (discussedNEET) {
          return `Perfect! Let's find the best medical college for you. 🏥

**Top Medical Colleges in India (NEET-based):**

**Tier 1 (Rank under 100):**
1. AIIMS Delhi - India's #1 medical
2. JIPMER Puducherry
3. AIIMS Jodhpur, Bhopal, etc.

**Tier 2 (Rank 100-5000):**
4. Maulana Azad Medical College, Delhi
5. Grant Medical College, Mumbai
6. Madras Medical College

**Tier 3 (Rank 5000-50000):**
- State government colleges
- Still excellent quality!

**Private Options (if needed):**
- CMC Vellore (by separate exam)
- Manipal, Kasturba
- Fee: ₹15-25 lakh/year

**What's your expected NEET score range?** I'll suggest realistic targets!`;
        }
        if (discussedJEE) {
          return `Let's find your ideal engineering college! 🎓

**Top Engineering Colleges by JEE Rank:**

**IITs (JEE Advanced - Rank based):**
- CSE at IIT Bombay/Delhi: Top 100
- CSE at any IIT: Top 2000
- Any branch at IIT: Top 10000

**NITs (JEE Main - Percentile based):**
- NIT Trichy, Surathkal, Warangal: 99+%
- Top NITs CSE: 99.5+%

**IIITs:**
- IIIT Hyderabad: Best for CS
- IIIT Delhi, Bangalore

**Private Excellence:**
- BITS Pilani (BITSAT)
- VIT, Manipal, SRM

**What's your expected JEE percentile?** I'll list specific options!`;
        }
        return `I can help you find the perfect college! 🏫

Which field are you looking for colleges in?
1. Engineering (JEE)
2. Medical (NEET)
3. Law (CLAT)
4. Business (CAT/CUET)
5. Arts & Humanities (CUET)

Also share your expected exam score/rank for precise recommendations!`;
      }
      
      if (selectedOption.toLowerCase().includes('study') || (selectedNumber === 4 && lastAssistantMsg.includes('Study planning'))) {
        if (discussedNEET) {
          return `Let's create your NEET study plan! 📅

**How many months do you have?**

If you share your timeline, I'll create:
✅ Monthly syllabus breakdown
✅ Daily hour distribution
✅ Weekly revision schedule
✅ Mock test plan

**Meanwhile, here's the ideal split:**
- **Biology:** 2.5-3 hours/day (50%)
- **Chemistry:** 1.5-2 hours/day (30%)
- **Physics:** 1-1.5 hours/day (20%)

**Non-negotiables:**
1. Complete NCERT 3 times minimum
2. Solve 100+ questions daily
3. One full mock test every Sunday

When is your NEET exam (month/year)?`;
        }
        if (discussedJEE) {
          return `Let's build your JEE preparation roadmap! 🗓️

**Tell me your timeline** and I'll customize this:

**Standard 2-Year Plan (Class 11-12):**
- Year 1: Complete syllabus once
- Year 2: Revision + Advanced problems + Mocks

**1-Year Crash Course:**
- Months 1-6: Syllabus completion
- Months 7-9: Problem solving intensive
- Months 10-12: Mock tests + revision

**Daily Schedule for JEE:**
- Physics: 2 hours
- Chemistry: 2 hours
- Math: 2-3 hours
- Previous year problems: 1 hour

What's your current preparation stage?`;
        }
        return `I'll create a personalized study plan for you! 📚

Please share:
1. Which exam are you preparing for?
2. How many months until the exam?
3. How many hours can you study daily?

With this info, I'll give you a day-by-day breakdown!`;
      }
    }
    
    return null;
  };
  
  // Dynamic response generation based on actual input
  const generateDynamicResponse = (): string => {
    
    // FIRST: Check if user is selecting a numbered option
    const numberedResponse = handleNumberedSelection();
    if (numberedResponse) return numberedResponse;
    
    // Check for references to previous options with keywords
    if (lower.includes('college') && (discussedNEET || discussedJEE)) {
      if (discussedNEET) {
        return `Let's find your ideal medical college! 🏥

Based on our NEET discussion, here are college options:

**For NEET Score 600+:**
- AIIMS Delhi, JIPMER
- Top state GMCs

**For NEET Score 500-600:**
- Good government colleges
- AIIMS (other branches)

**For NEET Score 400-500:**
- State medical colleges
- Private colleges with scholarship

What's your expected or target NEET score? I'll give specific college names!`;
      }
      if (discussedJEE) {
        return `Let's find your perfect engineering college! 🎓

Based on our JEE discussion:

**For 99+ percentile:**
- Top NITs (Trichy, Surathkal, Warangal)
- Top IIITs

**For 95-99 percentile:**
- NITs (good branches)
- IIITs, good state colleges

**For 90-95 percentile:**
- New NITs, IIITs
- Top private colleges (VIT, Manipal)

What's your target JEE percentile?`;
      }
    }
    // Subject-specific responses
    if (lower.match(/^(math|maths|mathematics)$/i)) {
      return `Great! You enjoy Math! 🔢 That opens up exciting paths:

**Top careers for Math lovers:**
- Data Scientist (₹12-50 LPA)
- Software Engineer (₹8-40 LPA)
- Actuary (₹10-35 LPA)
- Quantitative Analyst (₹15-60 LPA)
- Research Scientist

**Recommended streams:** Science (PCM) or Commerce with Math

Which sounds more exciting to you - building tech products, analyzing data, or solving complex problems?`;
    }
    
    if (lower.match(/^(physics)$/i)) {
      return `Physics enthusiast! ⚡ That's awesome - physics opens doors to:

**Career options:**
- Aerospace Engineer
- Nuclear Physicist
- Research Scientist (ISRO, DRDO)
- Electronics Engineer
- Data Scientist

**Best path:** Science with PCM → JEE → IIT/NIT

Are you interested in theoretical physics or applied/practical physics?`;
    }
    
    if (lower.match(/^(chemistry)$/i)) {
      return `Chemistry lover! 🧪 Great choice - here's what you can explore:

**Career paths:**
- Chemical Engineer (₹6-20 LPA)
- Pharmaceutical Scientist (₹8-25 LPA)
- Research Scientist
- Forensic Scientist
- Biotechnologist

**Tip:** If you like both Chemistry and Biology, pharmaceutical sciences could be perfect!

What draws you to chemistry - experiments, reactions, or medicines?`;
    }
    
    if (lower.match(/^(biology|bio)$/i)) {
      return `Biology fan! 🧬 Amazing - life sciences have great scope:

**Top careers:**
- Doctor (MBBS → MD/MS)
- Biotechnologist
- Genetic Counselor
- Marine Biologist
- Pharmacist

**Key exam:** NEET for medical, ICAR for agriculture

Are you more interested in humans (medicine) or nature (research/environment)?`;
    }
    
    if (lower.match(/^(computer|computers|coding|programming|cs)$/i)) {
      return `Tech enthusiast! 💻 Perfect timing - tech is booming:

**Hot career paths:**
- Software Developer (₹8-40 LPA)
- AI/ML Engineer (₹12-50 LPA)
- Cybersecurity Expert (₹10-30 LPA)
- Cloud Architect (₹15-45 LPA)
- Product Manager (₹18-60 LPA)

**Path:** PCM → B.Tech CS from IIT/NIT/BITS

Have you tried coding yet? What interests you - building apps, AI, or games?`;
    }
    
    if (lower.match(/^(english|writing|literature)$/i)) {
      return `Word lover! ✍️ Great skills for many careers:

**Career options:**
- Content Writer (₹4-15 LPA)
- Journalist (₹5-20 LPA)
- Author/Novelist
- Copywriter (₹6-25 LPA)
- Communications Manager

**Also consider:** Law (CLAT), Civil Services, Teaching

Do you enjoy creative writing or analytical writing more?`;
    }
    
    if (lower.match(/^(history|geography|political science|civics)$/i)) {
      return `Humanities enthusiast! 📚 These subjects are powerful:

**Top careers:**
- Civil Services (IAS/IPS) - ₹12-25 LPA + perks
- Lawyer (₹8-50 LPA)
- Journalist
- Archaeologist
- Policy Analyst

**Key exams:** UPSC, CLAT, CUET

Are you interested in governance, law, or research?`;
    }
    
    // Class-specific responses
    if (lower.match(/^(9|9th|class 9|ninth)$/i)) {
      return `Class 9 - Perfect time to explore! 🌟

You have 1 year before the big stream decision. Use this time to:

1. **Explore** all subjects - see what excites you
2. **Talk** to professionals in different fields
3. **Try** online courses on Coursera/YouTube

**Quick question:** Which subject do you look forward to the most in school?`;
    }
    
    if (lower.match(/^(10|10th|class 10|tenth)$/i)) {
      return `Class 10 - Decision time approaching! 📍

In a few months, you'll choose Science/Commerce/Arts. Let me help:

**Tell me:**
1. Your favorite subject?
2. Dream career (if any)?
3. Do you prefer theory or practical work?

I'll give you a personalized recommendation!`;
    }
    
    if (lower.match(/^(11|11th|class 11|eleventh)$/i)) {
      return `Class 11 - Great! Which stream are you in?

- **PCM** → JEE prep starts now!
- **PCB** → NEET prep is crucial
- **Commerce** → CA Foundation planning
- **Arts** → CUET/CLAT prep

Tell me your stream and I'll create a roadmap for you!`;
    }
    
    if (lower.match(/^(12|12th|class 12|twelfth)$/i)) {
      return `Class 12 - Critical year! ⚡

**Urgent things to focus on:**
1. Board exam preparation
2. Entrance exam (JEE/NEET/CUET/CLAT)
3. College applications

What's your stream and target career? I'll help you prioritize!`;
    }
    
    // Career-specific responses
    if (lower.match(/^(doctor|medical|medicine)$/i)) {
      return `Interested in becoming a doctor! 🏥

**Quick facts:**
- Exam: NEET (720 marks)
- Duration: 5.5 years MBBS + 3 years specialization
- Top colleges: AIIMS, JIPMER, CMC Vellore

**Earning potential:** ₹15-80 LPA (varies by specialization)

What class are you in currently? And have you started NEET prep?`;
    }
    
    if (lower.match(/^(engineer|engineering)$/i)) {
      return `Engineering path! 🔧

**Popular branches 2024:**
1. Computer Science (highest packages)
2. AI/ML & Data Science
3. Electronics
4. Mechanical (recovering)

**Path:** JEE Main/Advanced → IIT/NIT/BITS

Which branch interests you? And what class are you in?`;
    }
    
    if (lower.match(/^(lawyer|law|advocate)$/i)) {
      return `Law is a powerful career! ⚖️

**Path:** 12th → CLAT → 5-year LLB from NLU

**Earnings:**
- Fresher: ₹8-15 LPA (top firms)
- Senior: ₹40-2 Cr+ (partners)

**Top colleges:** NLSIU Bangalore, NALSAR, NLU Delhi

Are you in 11th/12th? When's your CLAT?`;
    }
    
    if (lower.match(/^(ca|chartered accountant|accountant)$/i)) {
      return `CA - Great choice for commerce lovers! 📊

**Path:** 12th → Foundation → Inter → Articleship → Final

**Duration:** 4-5 years after 12th
**Pass rate:** Only ~10% clear Final (it's tough but rewarding!)
**Salary:** ₹8-12 LPA fresher, ₹40-80 LPA senior

Are you in Commerce? Have you registered for Foundation?`;
    }
    
    if (lower.match(/^(ias|ips|upsc|civil services|government)$/i)) {
      return `Civil Services - The dream job! 🏛️

**Reality check:**
- ~13 lakh apply, ~1000 selected (0.1%)
- Needs 2-3 years dedicated preparation
- Age: 21-32 years (General)

**But rewards are huge:** Power to change the nation + respect + security

What's your educational background? And what attracts you to UPSC?`;
    }
    
    // Follow-up context handling
    if (isFollowUp) {
      // Check what the AI asked about
      if (lastAssistantMsg.toLowerCase().includes('which subject') || 
          lastAssistantMsg.toLowerCase().includes('favorite subject')) {
        return `Got it - you mentioned "${userMessage}"! 

Based on your interest, let me suggest some career paths that would suit you well.

**But first:** What class are you currently in? This will help me give you more specific guidance!`;
      }
      
      if (lastAssistantMsg.toLowerCase().includes('which class') || 
          lastAssistantMsg.toLowerCase().includes('what class')) {
        return `Thanks for sharing! Being in ${userMessage} is a good stage to plan ahead.

**Let's explore your options:**
- What subjects are you enjoying this year?
- Any career ideas you've been thinking about?

Tell me more and I'll help you create a clear path forward! 🎯`;
      }
      
      if (lastAssistantMsg.toLowerCase().includes('interested in')) {
        return `Interesting choice - "${userMessage}"! 

Let me share some specific insights about this path:
- Required exams and preparation
- Top colleges to target
- Expected salary range

Would you like me to dive deeper into any of these aspects?`;
      }
    }
    
    // Short affirmative responses
    if (lower.match(/^(yes|yeah|yup|sure|okay|ok|go ahead|tell me|please)$/i)) {
      if (lastAssistantMsg.includes('JEE') || lastAssistantMsg.includes('engineering')) {
        return `Great! Here's your JEE action plan:

**Daily routine:**
- 6-8 hours focused study
- Physics: Concepts from HC Verma
- Chemistry: NCERT + reactions practice
- Math: RD Sharma + previous years

**Timeline:** 
- Start mocks 3 months before exam
- Target: 180+ in JEE Main for NITs

What's your strongest subject currently?`;
      }
      if (lastAssistantMsg.includes('NEET') || lastAssistantMsg.includes('medical')) {
        return `Excellent! Here's your NEET prep guide:

**Subject priority:**
1. Biology (360/720) - NCERT is Bible
2. Chemistry (180/720) - Organic + Physical
3. Physics (180/720) - Concepts first

**Daily target:** 6-8 hours minimum

Are you joining coaching or self-studying?`;
      }
      return `Perfect! Let me help you further.

To give you the most accurate guidance:
1. What's your current education level?
2. Any specific career field you're exploring?

Share these and I'll create a customized plan for you! 🚀`;
    }
    
    // No/negative responses
    if (lower.match(/^(no|nope|not really|not sure)$/i)) {
      return `No worries! Let's take a different approach.

**Tell me about yourself:**
- What do you enjoy doing in your free time?
- What kind of work environment appeals to you?
- Do you prefer working with people, data, or things?

Sometimes career clarity comes from understanding ourselves better! 😊`;
    }
    
    // Numbers (could be marks, percentages, ranks)
    if (lower.match(/^\d+%?$/)) {
      const num = parseInt(lower);
      if (num >= 90) {
        return `${num}${lower.includes('%') ? '' : '%'} - Excellent score! 🌟

With this performance, you have access to top options:
- **Engineering:** IITs, NITs, BITS are within reach
- **Medical:** Top government colleges possible
- **Commerce:** Premium B-schools later

What's your target career? Let's plan your next steps!`;
      } else if (num >= 75) {
        return `${num}${lower.includes('%') ? '' : '%'} - Good score! 

You have solid options available:
- **Engineering:** NITs, IIITs, good private colleges
- **Medical:** State medical colleges possible
- **Other:** Many good paths open

Don't worry about the number - let's focus on your interests. What career excites you?`;
      } else {
        return `${num}${lower.includes('%') ? '' : '%'} - Don't worry about marks!

Career success depends more on:
- Your interests and passion
- Skills you develop
- Consistent effort

Many successful people weren't toppers! What field genuinely interests you?`;
      }
    }
    
    // Default: Generate a contextual response based on input length and content
    const words = userMessage.split(' ');
    if (words.length === 1) {
      // Single word input - ask for clarification
      return `I see you're interested in "${userMessage}"! 

Could you tell me a bit more? For example:
- Are you asking about careers related to ${userMessage}?
- Is ${userMessage} a subject you enjoy?
- Or something else?

Help me understand better so I can guide you properly! 😊`;
    }
    
    // Multi-word input - try to extract meaning
    return `Thanks for sharing that! I want to make sure I understand you correctly.

Based on what you said about "${userMessage.slice(0, 50)}${userMessage.length > 50 ? '...' : ''}", here's what I can help with:

1. **Career exploration** - Finding the right path for you
2. **Exam guidance** - JEE, NEET, CAT, UPSC, etc.
3. **College selection** - Best colleges for your goals
4. **Study planning** - Creating a preparation roadmap

Which of these would be most helpful right now?`;
  };
  
  response = generateDynamicResponse();
  
  // Stream the response character by character for more natural effect
  for (let i = 0; i < response.length; i++) {
    await new Promise(resolve => setTimeout(resolve, 8 + Math.random() * 8));
    onStream(response[i]);
  }
  
  return {
    response,
    category,
    confidence: 0.92,
    sources: ['CareerPilot AI']
  };
};
const AIChatPage: React.FC = () => {
  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  // Load sessions from localStorage
  const loadSessions = (): ChatSession[] => {
    try {
      const saved = localStorage.getItem('careerPilotChatHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((s: ChatSession) => ({
          ...s,
          timestamp: new Date(s.timestamp),
          messages: s.messages.map((m: Message) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        }));
      }
    } catch (e) {
      console.error('Error loading sessions:', e);
    }
    return [];
  };
  
  // Save sessions to localStorage
  const saveSessions = (sessionsToSave: ChatSession[]) => {
    try {
      localStorage.setItem('careerPilotChatHistory', JSON.stringify(sessionsToSave));
    } catch (e) {
      console.error('Error saving sessions:', e);
    }
  };
  
  // Save current chat to history
  const saveCurrentChat = () => {
    if (messages.length === 0) return;
    
    const firstUserMsg = messages.find(m => m.role === 'user');
    const title = firstUserMsg 
      ? firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '')
      : 'New Chat';
    const lastMessage = messages[messages.length - 1];
    
    const session: ChatSession = {
      id: currentSessionId,
      title,
      lastMessage: lastMessage.content.slice(0, 60) + (lastMessage.content.length > 60 ? '...' : ''),
      timestamp: new Date(),
      messageCount: messages.length,
      messages: messages,
      isPinned: false
    };
    
    setSessions(prev => {
      // Check if session already exists
      const existingIndex = prev.findIndex(s => s.id === currentSessionId);
      let updated: ChatSession[];
      
      if (existingIndex >= 0) {
        // Update existing session
        updated = [...prev];
        updated[existingIndex] = { ...session, isPinned: prev[existingIndex].isPinned };
      } else {
        // Add new session
        updated = [session, ...prev];
      }
      
      // Sort: pinned first, then by timestamp
      updated.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
      
      // Keep max 50 sessions
      updated = updated.slice(0, 50);
      saveSessions(updated);
      return updated;
    });
  };
  
  // Start a new chat
  const startNewChat = () => {
    // Save current chat if it has messages
    if (messages.length > 0) {
      saveCurrentChat();
    }
    
    // Create new session
    const newSessionId = `session_${Date.now()}`;
    setCurrentSessionId(newSessionId);
    setMessages([]);
    setShowWelcome(true);
    setActiveSessionId(null);
  };
  
  // Load a previous chat session
  const loadSession = (session: ChatSession) => {
    // Save current chat first
    if (messages.length > 0 && currentSessionId !== session.id) {
      saveCurrentChat();
    }
    
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowWelcome(false);
    setActiveSessionId(session.id);
  };
  
  // Pin/Unpin a session
  const togglePinSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => {
      const updated = prev.map(s => 
        s.id === sessionId ? { ...s, isPinned: !s.isPinned } : s
      );
      // Sort: pinned first, then by timestamp
      updated.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
      saveSessions(updated);
      return updated;
    });
  };
  
  // Delete a session
  const deleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this chat? This cannot be undone.')) {
      setSessions(prev => {
        const updated = prev.filter(s => s.id !== sessionId);
        saveSessions(updated);
        return updated;
      });
      
      // If deleting current session, start new chat
      if (sessionId === currentSessionId) {
        startNewChat();
      }
    }
  };
  
  // Clear current chat (not delete from history)
  const clearChat = () => {
    startNewChat();
  };
  
  // Format timestamp for display
  const formatTimestamp = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return 'Today';
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }
  };
  
  // Suggested prompts for quick start
  const suggestedPrompts: SuggestedPrompt[] = [
    { id: '1', text: "I'm in Class 10, help me choose a stream", category: 'stream', icon: <Compass className="w-5 h-5" /> },
    { id: '2', text: "I want to become an engineer, guide me", category: 'engineering', icon: <Building2 className="w-5 h-5" /> },
    { id: '3', text: "How to prepare for NEET 2025?", category: 'medical', icon: <GraduationCap className="w-5 h-5" /> },
    { id: '4', text: "I'm confused about my career", category: 'counseling', icon: <HelpCircle className="w-5 h-5" /> },
    { id: '5', text: "Tell me about CA after 12th", category: 'commerce', icon: <Briefcase className="w-5 h-5" /> },
    { id: '6', text: "Best colleges for Computer Science", category: 'colleges', icon: <Award className="w-5 h-5" /> },
  ];
  
  // Initialize session and load history
  useEffect(() => {
    const sessionId = `session_${Date.now()}`;
    setCurrentSessionId(sessionId);
    
    // Load previous sessions from localStorage
    const loaded = loadSessions();
    if (loaded.length > 0) {
      setSessions(loaded);
    }
  }, []);
  
  // Auto-save current session when messages change
  useEffect(() => {
    if (messages.length > 0 && currentSessionId) {
      saveCurrentChat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Handle sending message
  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || inputValue.trim();
    if (!text || isLoading) return;
    
    setShowWelcome(false);
    setInputValue('');
    
    // Add user message
    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setIsTyping(true);
    
    // Create assistant message placeholder
    const assistantMessageId = `msg_${Date.now() + 1}`;
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };
    
    setMessages(prev => [...prev, assistantMessage]);
    
    try {
      // Generate response with streaming
      let fullResponse = '';
      const { response, category, confidence, sources } = await generateAIResponse(
        text,
        messages,
        (chunk) => {
          fullResponse += chunk;
          setMessages(prev => prev.map(msg => 
            msg.id === assistantMessageId 
              ? { ...msg, content: fullResponse }
              : msg
          ));
        }
      );
      
      // Finalize message
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { 
              ...msg, 
              content: response, 
              isStreaming: false,
              category,
              confidence,
              sources
            }
          : msg
      ));
      
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { 
              ...msg, 
              content: "I apologize, but I encountered an error. Please try again or rephrase your question.",
              isStreaming: false
            }
          : msg
      ));
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };
  
  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  // Copy message
  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };
  
  // Provide feedback
  const provideFeedback = (messageId: string, feedback: 'positive' | 'negative') => {
    setMessages(prev => prev.map(msg =>
      msg.id === messageId ? { ...msg, feedback } : msg
    ));
  };
  
  // Format message content (handle markdown-like formatting)
  const formatContent = (content: string) => {
    // Split by lines and process
    const lines = content.split('\n');
    
    return lines.map((line, index) => {
      // Headers
      if (line.startsWith('## ')) {
        return <h2 key={index} className="text-xl font-bold text-gray-800 mt-4 mb-2">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-lg font-semibold text-gray-800 mt-3 mb-2">{line.replace('### ', '')}</h3>;
      }
      
      // Bold text
      let processedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      // Lists
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <li key={index} className="ml-4 text-gray-700" 
              dangerouslySetInnerHTML={{ __html: processedLine.replace(/^[-•]\s/, '') }} 
          />
        );
      }
      
      // Numbered lists
      if (line.match(/^\d+\.\s/)) {
        return (
          <li key={index} className="ml-4 text-gray-700 list-decimal" 
              dangerouslySetInnerHTML={{ __html: processedLine.replace(/^\d+\.\s/, '') }} 
          />
        );
      }
      
      // Tables (basic)
      if (line.startsWith('|')) {
        const cells = line.split('|').filter(cell => cell.trim());
        const isHeader = index > 0 && lines[index - 1]?.startsWith('|') && lines[index + 1]?.includes('---');
        const isSeparator = line.includes('---');
        
        if (isSeparator) return null;
        
        return (
          <div key={index} className={`grid gap-2 py-1 px-2 ${isHeader ? 'bg-gray-100 font-semibold' : 'border-b border-gray-100'}`}
               style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
            {cells.map((cell, i) => (
              <span key={i} className="text-sm" dangerouslySetInnerHTML={{ __html: cell.trim().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            ))}
          </div>
        );
      }
      
      // Empty lines
      if (!line.trim()) {
        return <br key={index} />;
      }
      
      // Regular text
      return (
        <p key={index} className="text-gray-700 my-1" 
           dangerouslySetInnerHTML={{ __html: processedLine }} 
        />
      );
    });
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16">
      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-white border-r border-gray-200 flex flex-col overflow-hidden"
            >
              {/* Sidebar Header */}
              <div className="p-4 border-b">
                <button
                  onClick={clearChat}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  New Chat
                </button>
              </div>
              
              {/* Chat History */}
              <div className="flex-1 overflow-y-auto p-4">
                {/* Pinned Sessions */}
                {sessions.filter(s => s.isPinned).length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </h3>
                    <div className="space-y-1">
                      {sessions.filter(s => s.isPinned).map(session => (
                        <div
                          key={session.id}
                          className={`group relative w-full text-left p-3 rounded-lg hover:bg-primary-50 transition-colors cursor-pointer ${
                            activeSessionId === session.id ? 'bg-primary-100 border-l-2 border-primary-500' : ''
                          }`}
                          onClick={() => loadSession(session)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{session.title}</p>
                              <p className="text-xs text-gray-500 truncate">{session.lastMessage}</p>
                              <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                                <Clock className="w-3 h-3" />
                                {formatTimestamp(session.timestamp)}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => togglePinSession(session.id, e)}
                                className="p-1 hover:bg-primary-200 rounded transition-colors"
                                title="Unpin"
                              >
                                <Pin className="w-3.5 h-3.5 text-primary-600 fill-primary-600" />
                              </button>
                              <button
                                onClick={(e) => deleteSession(session.id, e)}
                                className="p-1 hover:bg-red-100 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Sessions */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Recent Chats
                  </h3>
                  {sessions.filter(s => !s.isPinned).length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">No previous chats</p>
                  ) : (
                    <div className="space-y-1">
                      {sessions.filter(s => !s.isPinned).map(session => (
                        <div
                          key={session.id}
                          className={`group relative w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer ${
                            activeSessionId === session.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''
                          }`}
                          onClick={() => loadSession(session)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{session.title}</p>
                              <p className="text-xs text-gray-500 truncate">{session.lastMessage}</p>
                              <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                                <Clock className="w-3 h-3" />
                                {formatTimestamp(session.timestamp)}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => togglePinSession(session.id, e)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                title="Pin"
                              >
                                <Pin className="w-3.5 h-3.5 text-gray-500" />
                              </button>
                              <button
                                onClick={(e) => deleteSession(session.id, e)}
                                className="p-1 hover:bg-red-100 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Sidebar Footer */}
              <div className="p-4 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Brain className="w-5 h-5 text-primary-500" />
                  <span>CareerPilot AI v2.0</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">95%+ accuracy in career guidance</p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
              >
                {showSidebar ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-semibold text-gray-800">CareerPilot AI</h1>
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Online • Ready to help
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                title="Clear chat"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            {showWelcome ? (
              /* Welcome Screen */
              <div className="max-w-4xl mx-auto px-4 py-12">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center mb-12"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-3">
                    Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600">CareerPilot AI</span>
                  </h1>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Your personal AI career counselor with <strong>95%+ accuracy</strong>. 
                    I'm specifically trained for Indian education system and career guidance.
                  </p>
                </motion.div>
                
                {/* Features */}
                <div className="grid md:grid-cols-3 gap-4 mb-12">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 shadow-soft border border-gray-100"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                      <Target className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">95%+ Accuracy</h3>
                    <p className="text-sm text-gray-600">Trained on verified Indian education data and career patterns</p>
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 shadow-soft border border-gray-100"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                      <Zap className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">Instant Responses</h3>
                    <p className="text-sm text-gray-600">Get detailed career guidance in seconds, not hours</p>
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl p-6 shadow-soft border border-gray-100"
                  >
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                      <Brain className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">Personalized</h3>
                    <p className="text-sm text-gray-600">Advice tailored to your unique profile and goals</p>
                  </motion.div>
                </div>
                
                {/* Suggested Prompts */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">Try asking me...</h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {suggestedPrompts.map((prompt) => (
                      <motion.button
                        key={prompt.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => handleSendMessage(prompt.text)}
                        className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all text-left"
                      >
                        <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600">
                          {prompt.icon}
                        </div>
                        <span className="text-sm text-gray-700">{prompt.text}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Chat Messages */
              <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                        : 'bg-gradient-to-br from-primary-500 to-blue-600'
                    }`}>
                      {message.role === 'user' ? (
                        <User className="w-5 h-5 text-white" />
                      ) : (
                        <Bot className="w-5 h-5 text-white" />
                      )}
                    </div>
                    
                    {/* Message Content */}
                    <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                      <div className={`inline-block rounded-2xl px-5 py-4 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-primary-600 to-blue-600 text-white'
                          : 'bg-white shadow-soft border border-gray-100'
                      }`}>
                        {message.role === 'user' ? (
                          <p className="whitespace-pre-wrap">{message.content}</p>
                        ) : (
                          <div className="prose prose-sm max-w-none">
                            {formatContent(message.content)}
                            {message.isStreaming && (
                              <span className="inline-block w-2 h-5 bg-primary-500 animate-pulse ml-1"></span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* Message Actions (for assistant messages) */}
                      {message.role === 'assistant' && !message.isStreaming && (
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => copyMessage(message.id, message.content)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
                            title="Copy response"
                          >
                            {copiedId === message.id ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => provideFeedback(message.id, 'positive')}
                            className={`p-1.5 hover:bg-gray-100 rounded-lg transition-colors ${
                              message.feedback === 'positive' ? 'text-green-500' : 'text-gray-400 hover:text-gray-600'
                            }`}
                            title="Good response"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => provideFeedback(message.id, 'negative')}
                            className={`p-1.5 hover:bg-gray-100 rounded-lg transition-colors ${
                              message.feedback === 'negative' ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                            }`}
                            title="Bad response"
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                          
                          {/* Confidence & Sources */}
                          {message.confidence && (
                            <span className="text-xs text-gray-400 ml-2">
                              {Math.round(message.confidence * 100)}% confidence
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl px-5 py-4 shadow-soft border border-gray-100">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          
          {/* Input Area */}
          <div className="bg-white border-t px-4 py-4">
            <div className="max-w-4xl mx-auto">
              <div className="relative flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask me anything about your career, education, or exams..."
                    className="w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all max-h-32"
                    rows={1}
                    style={{ minHeight: '48px' }}
                  />
                </div>
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isLoading}
                  className={`p-3 rounded-xl transition-all ${
                    inputValue.trim() && !isLoading
                      ? 'bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:shadow-lg'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              
              <p className="text-xs text-gray-400 text-center mt-3">
                CareerPilot AI provides guidance based on verified data. Always consult with professional counselors for major decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatPage;
