/**
 * Holland Code (RIASEC) Career Interest Test
 * 
 * This file contains questions for the Holland Code assessment, which measures
 * career interests across six dimensions:
 * - R (Realistic): Practical, hands-on work with objects/tools
 * - I (Investigative): Analytical, scientific, intellectual activities
 * - A (Artistic): Creative, expressive, innovative work
 * - S (Social): Helping, teaching, serving others
 * - E (Enterprising): Leadership, persuading, business ventures
 * - C (Conventional): Organized, detailed, structured work
 * 
 * Each dimension is measured with 10 questions (60 total).
 * 
 * @fileoverview Holland Code (RIASEC) assessment questions and scoring logic
 * @author CareerPilot Development Team
 * @version 1.0.0
 * @created 2025-11-13
 */

export interface HollandQuestion {
  id: string;
  question: string;
  type: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
  category: string;
}

/**
 * Holland Code Questions (60 questions - 10 per dimension)
 * Students rate each activity on a scale:
 * 1 = Strongly Dislike
 * 2 = Dislike
 * 3 = Neutral
 * 4 = Like
 * 5 = Strongly Like
 */
export const hollandCodeQuestions: HollandQuestion[] = [
  // REALISTIC (R) - 10 questions
  {
    id: 'R1',
    question: 'Build kitchen cabinets',
    type: 'R',
    category: 'Construction/Building'
  },
  {
    id: 'R2',
    question: 'Repair household appliances',
    type: 'R',
    category: 'Technical Skills'
  },
  {
    id: 'R3',
    question: 'Drive a truck or heavy equipment',
    type: 'R',
    category: 'Operation'
  },
  {
    id: 'R4',
    question: 'Work on a farm or ranch',
    type: 'R',
    category: 'Agriculture'
  },
  {
    id: 'R5',
    question: 'Assemble electronic parts',
    type: 'R',
    category: 'Electronics'
  },
  {
    id: 'R6',
    question: 'Operate power tools',
    type: 'R',
    category: 'Tools'
  },
  {
    id: 'R7',
    question: 'Install software or hardware',
    type: 'R',
    category: 'Technology'
  },
  {
    id: 'R8',
    question: 'Landscape gardens',
    type: 'R',
    category: 'Outdoor Work'
  },
  {
    id: 'R9',
    question: 'Work with animals',
    type: 'R',
    category: 'Animals'
  },
  {
    id: 'R10',
    question: 'Build websites or apps',
    type: 'R',
    category: 'Programming'
  },

  // INVESTIGATIVE (I) - 10 questions
  {
    id: 'I1',
    question: 'Conduct scientific experiments',
    type: 'I',
    category: 'Research'
  },
  {
    id: 'I2',
    question: 'Study the behavior of animals',
    type: 'I',
    category: 'Biology'
  },
  {
    id: 'I3',
    question: 'Analyze data using statistics',
    type: 'I',
    category: 'Analytics'
  },
  {
    id: 'I4',
    question: 'Read scientific journals',
    type: 'I',
    category: 'Learning'
  },
  {
    id: 'I5',
    question: 'Solve complex mathematical problems',
    type: 'I',
    category: 'Mathematics'
  },
  {
    id: 'I6',
    question: 'Develop new medical treatments',
    type: 'I',
    category: 'Healthcare Research'
  },
  {
    id: 'I7',
    question: 'Study chemistry formulas',
    type: 'I',
    category: 'Chemistry'
  },
  {
    id: 'I8',
    question: 'Investigate historical facts',
    type: 'I',
    category: 'History'
  },
  {
    id: 'I9',
    question: 'Work in a research laboratory',
    type: 'I',
    category: 'Laboratory'
  },
  {
    id: 'I10',
    question: 'Develop theories to explain phenomena',
    type: 'I',
    category: 'Theoretical'
  },

  // ARTISTIC (A) - 10 questions
  {
    id: 'A1',
    question: 'Design clothing or jewelry',
    type: 'A',
    category: 'Fashion Design'
  },
  {
    id: 'A2',
    question: 'Write novels, plays, or poetry',
    type: 'A',
    category: 'Writing'
  },
  {
    id: 'A3',
    question: 'Play a musical instrument',
    type: 'A',
    category: 'Music'
  },
  {
    id: 'A4',
    question: 'Draw, paint, or sculpt',
    type: 'A',
    category: 'Visual Arts'
  },
  {
    id: 'A5',
    question: 'Perform in a play or dance',
    type: 'A',
    category: 'Performing Arts'
  },
  {
    id: 'A6',
    question: 'Design logos or graphics',
    type: 'A',
    category: 'Graphic Design'
  },
  {
    id: 'A7',
    question: 'Create videos or films',
    type: 'A',
    category: 'Film Making'
  },
  {
    id: 'A8',
    question: 'Compose music',
    type: 'A',
    category: 'Music Composition'
  },
  {
    id: 'A9',
    question: 'Decorate interior spaces',
    type: 'A',
    category: 'Interior Design'
  },
  {
    id: 'A10',
    question: 'Develop advertising campaigns',
    type: 'A',
    category: 'Creative Marketing'
  },

  // SOCIAL (S) - 10 questions
  {
    id: 'S1',
    question: 'Teach people new skills',
    type: 'S',
    category: 'Teaching'
  },
  {
    id: 'S2',
    question: 'Counsel people with problems',
    type: 'S',
    category: 'Counseling'
  },
  {
    id: 'S3',
    question: 'Help sick or injured people',
    type: 'S',
    category: 'Healthcare'
  },
  {
    id: 'S4',
    question: 'Work with children or elderly',
    type: 'S',
    category: 'Care Work'
  },
  {
    id: 'S5',
    question: 'Organize community events',
    type: 'S',
    category: 'Community Service'
  },
  {
    id: 'S6',
    question: 'Resolve conflicts between people',
    type: 'S',
    category: 'Mediation'
  },
  {
    id: 'S7',
    question: 'Mentor or coach others',
    type: 'S',
    category: 'Mentoring'
  },
  {
    id: 'S8',
    question: 'Plan social welfare programs',
    type: 'S',
    category: 'Social Work'
  },
  {
    id: 'S9',
    question: 'Train employees',
    type: 'S',
    category: 'Training'
  },
  {
    id: 'S10',
    question: 'Work in a nonprofit organization',
    type: 'S',
    category: 'Non-Profit'
  },

  // ENTERPRISING (E) - 10 questions
  {
    id: 'E1',
    question: 'Start your own business',
    type: 'E',
    category: 'Entrepreneurship'
  },
  {
    id: 'E2',
    question: 'Sell products or services',
    type: 'E',
    category: 'Sales'
  },
  {
    id: 'E3',
    question: 'Lead a team or group',
    type: 'E',
    category: 'Leadership'
  },
  {
    id: 'E4',
    question: 'Give presentations to large audiences',
    type: 'E',
    category: 'Public Speaking'
  },
  {
    id: 'E5',
    question: 'Negotiate business deals',
    type: 'E',
    category: 'Negotiation'
  },
  {
    id: 'E6',
    question: 'Manage a company or department',
    type: 'E',
    category: 'Management'
  },
  {
    id: 'E7',
    question: 'Develop marketing strategies',
    type: 'E',
    category: 'Marketing'
  },
  {
    id: 'E8',
    question: 'Run for political office',
    type: 'E',
    category: 'Politics'
  },
  {
    id: 'E9',
    question: 'Persuade others to buy ideas',
    type: 'E',
    category: 'Persuasion'
  },
  {
    id: 'E10',
    question: 'Take financial risks for profit',
    type: 'E',
    category: 'Risk Taking'
  },

  // CONVENTIONAL (C) - 10 questions
  {
    id: 'C1',
    question: 'Keep detailed records',
    type: 'C',
    category: 'Record Keeping'
  },
  {
    id: 'C2',
    question: 'Work with numbers or data',
    type: 'C',
    category: 'Data Entry'
  },
  {
    id: 'C3',
    question: 'Follow established procedures',
    type: 'C',
    category: 'Compliance'
  },
  {
    id: 'C4',
    question: 'Organize files and documents',
    type: 'C',
    category: 'Organization'
  },
  {
    id: 'C5',
    question: 'Prepare financial reports',
    type: 'C',
    category: 'Accounting'
  },
  {
    id: 'C6',
    question: 'Operate office machines',
    type: 'C',
    category: 'Administration'
  },
  {
    id: 'C7',
    question: 'Proofread documents for errors',
    type: 'C',
    category: 'Quality Control'
  },
  {
    id: 'C8',
    question: 'Create spreadsheets and databases',
    type: 'C',
    category: 'Data Management'
  },
  {
    id: 'C9',
    question: 'Follow a strict schedule',
    type: 'C',
    category: 'Time Management'
  },
  {
    id: 'C10',
    question: 'Ensure regulatory compliance',
    type: 'C',
    category: 'Regulation'
  }
];

/**
 * Scoring function for Holland Code assessment
 * @param responses Object with question IDs as keys and ratings (1-5) as values
 * @returns Object with scores for each Holland type (0-50 scale)
 */
export function calculateHollandScores(responses: Record<string, number>): {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
} {
  const scores = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0
  };

  // Sum up scores for each type
  hollandCodeQuestions.forEach(question => {
    const response = responses[question.id];
    if (response >= 1 && response <= 5) {
      scores[question.type] += response;
    }
  });

  return scores;
}

/**
 * Determine the Holland Code (top 3 types)
 * @param scores Object with scores for each Holland type
 * @returns String representing the Holland Code (e.g., "RIA", "SEC")
 */
export function getHollandCode(scores: {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}): string {
  const sortedTypes = (Object.entries(scores) as [string, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([type]) => type)
    .slice(0, 3);

  return sortedTypes.join('');
}

/**
 * Career suggestions based on Holland Code
 */
export const hollandCareerMapping: Record<string, {
  name: string;
  description: string;
  careers: string[];
  workEnvironment: string;
  traits: string[];
}> = {
  R: {
    name: 'Realistic',
    description: 'You prefer practical, hands-on work with tangible results. You enjoy working with tools, machines, and physical materials.',
    careers: [
      'Mechanical Engineer',
      'Civil Engineer',
      'Carpenter',
      'Electrician',
      'Architect',
      'Software Developer',
      'Automotive Technician',
      'Agricultural Scientist',
      'Pilot',
      'Surveyor'
    ],
    workEnvironment: 'Structured environments with hands-on work, outdoor settings, or technical workshops',
    traits: ['Practical', 'Independent', 'Mechanical', 'Athletic', 'Realistic']
  },
  I: {
    name: 'Investigative',
    description: 'You enjoy solving complex problems through analysis and research. You value knowledge and scientific thinking.',
    careers: [
      'Data Scientist',
      'Biologist',
      'Chemist',
      'Physicist',
      'Research Analyst',
      'Medical Scientist',
      'Psychologist',
      'Mathematician',
      'Economist',
      'Archaeologist'
    ],
    workEnvironment: 'Research labs, academic institutions, think tanks, or analytical environments',
    traits: ['Analytical', 'Intellectual', 'Curious', 'Methodical', 'Independent']
  },
  A: {
    name: 'Artistic',
    description: 'You are creative and expressive, preferring unstructured environments where you can innovate and create.',
    careers: [
      'Graphic Designer',
      'Writer/Author',
      'Musician',
      'Artist',
      'Film Director',
      'Interior Designer',
      'Fashion Designer',
      'Advertising Creative',
      'Photographer',
      'Animator'
    ],
    workEnvironment: 'Creative studios, flexible workspaces, or freelance settings',
    traits: ['Creative', 'Expressive', 'Original', 'Intuitive', 'Independent']
  },
  S: {
    name: 'Social',
    description: 'You enjoy helping and serving others. You value relationships and prefer collaborative environments.',
    careers: [
      'Teacher',
      'Counselor',
      'Nurse',
      'Social Worker',
      'HR Manager',
      'Therapist',
      'Coach',
      'Community Manager',
      'Pediatrician',
      'Rehabilitation Specialist'
    ],
    workEnvironment: 'Schools, hospitals, community centers, or people-focused organizations',
    traits: ['Helpful', 'Empathetic', 'Cooperative', 'Patient', 'Friendly']
  },
  E: {
    name: 'Enterprising',
    description: 'You are ambitious and persuasive, preferring leadership roles where you can influence and manage others.',
    careers: [
      'Entrepreneur',
      'Sales Manager',
      'Marketing Director',
      'Business Consultant',
      'Lawyer',
      'Politician',
      'CEO/Executive',
      'Real Estate Agent',
      'Investment Banker',
      'Public Relations Manager'
    ],
    workEnvironment: 'Corporate offices, startups, or dynamic business settings',
    traits: ['Ambitious', 'Persuasive', 'Confident', 'Energetic', 'Leader']
  },
  C: {
    name: 'Conventional',
    description: 'You value order and precision, preferring structured environments with clear procedures and expectations.',
    careers: [
      'Accountant',
      'Financial Analyst',
      'Administrative Assistant',
      'Database Administrator',
      'Auditor',
      'Librarian',
      'Office Manager',
      'Tax Consultant',
      'Quality Assurance Specialist',
      'Court Reporter'
    ],
    workEnvironment: 'Organized offices, financial institutions, or structured corporate environments',
    traits: ['Organized', 'Detail-oriented', 'Reliable', 'Efficient', 'Practical']
  }
};

/**
 * Get detailed interpretation based on Holland Code
 * @param code Three-letter Holland Code (e.g., "RIA")
 * @returns Detailed interpretation with career suggestions
 */
export function interpretHollandCode(code: string): {
  primary: string;
  secondary: string;
  tertiary: string;
  description: string;
  careerSuggestions: string[];
  developmentAreas: string[];
} {
  const [primary, secondary, tertiary] = code.split('');
  
  const primaryInfo = hollandCareerMapping[primary];
  const secondaryInfo = hollandCareerMapping[secondary];
  const tertiaryInfo = hollandCareerMapping[tertiary];

  // Combine career suggestions from all three types
  const careerSuggestions = [
    ...primaryInfo.careers.slice(0, 5),
    ...secondaryInfo.careers.slice(0, 3),
    ...tertiaryInfo.careers.slice(0, 2)
  ];

  const description = `Your Holland Code is ${code}, which means you have a strong preference for ${primaryInfo.name} activities, followed by ${secondaryInfo.name} and ${tertiaryInfo.name} interests. This combination suggests you would thrive in careers that combine ${primaryInfo.name.toLowerCase()}, ${secondaryInfo.name.toLowerCase()}, and ${tertiaryInfo.name.toLowerCase()} elements.`;

  const developmentAreas = [
    `Strengthen your ${primaryInfo.name.toLowerCase()} skills through ${primaryInfo.workEnvironment.toLowerCase()}`,
    `Explore opportunities that allow you to use your ${secondaryInfo.name.toLowerCase()} abilities`,
    `Consider roles that incorporate ${tertiaryInfo.name.toLowerCase()} aspects`
  ];

  return {
    primary: primaryInfo.name,
    secondary: secondaryInfo.name,
    tertiary: tertiaryInfo.name,
    description,
    careerSuggestions,
    developmentAreas
  };
}

/**
 * Export types for use in other modules
 */
export type HollandType = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export type HollandScores = {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
};
