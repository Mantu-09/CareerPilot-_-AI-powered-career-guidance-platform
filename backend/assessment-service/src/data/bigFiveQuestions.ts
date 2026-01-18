/**
 * Big Five Personality Test Questions
 * Measures: Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism
 * 50 Questions - 10 per trait
 */

export interface AssessmentQuestion {
  id: string;
  text: string;
  trait: 'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'neuroticism';
  reverse: boolean; // If true, reverse scoring (5 becomes 1, 4 becomes 2, etc.)
}

export const bigFiveQuestions: AssessmentQuestion[] = [
  // OPENNESS (10 questions)
  {
    id: 'O1',
    text: 'I have a vivid imagination',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O2',
    text: 'I am interested in abstract ideas',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O3',
    text: 'I have difficulty understanding abstract concepts',
    trait: 'openness',
    reverse: true
  },
  {
    id: 'O4',
    text: 'I enjoy creative activities (art, music, writing)',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O5',
    text: 'I prefer routine and familiar experiences',
    trait: 'openness',
    reverse: true
  },
  {
    id: 'O6',
    text: 'I enjoy trying new and different things',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O7',
    text: 'I am curious about many different things',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O8',
    text: 'I avoid philosophical discussions',
    trait: 'openness',
    reverse: true
  },
  {
    id: 'O9',
    text: 'I appreciate art and beauty',
    trait: 'openness',
    reverse: false
  },
  {
    id: 'O10',
    text: 'I have a rich vocabulary',
    trait: 'openness',
    reverse: false
  },

  // CONSCIENTIOUSNESS (10 questions)
  {
    id: 'C1',
    text: 'I am always prepared',
    trait: 'conscientiousness',
    reverse: false
  },
  {
    id: 'C2',
    text: 'I pay attention to details',
    trait: 'conscientiousness',
    reverse: false
  },
  {
    id: 'C3',
    text: 'I often leave my belongings lying around',
    trait: 'conscientiousness',
    reverse: true
  },
  {
    id: 'C4',
    text: 'I make plans and stick to them',
    trait: 'conscientiousness',
    reverse: false
  },
  {
    id: 'C5',
    text: 'I find it difficult to get down to work',
    trait: 'conscientiousness',
    reverse: true
  },
  {
    id: 'C6',
    text: 'I complete tasks successfully',
    trait: 'conscientiousness',
    reverse: false
  },
  {
    id: 'C7',
    text: 'I am easily distracted',
    trait: 'conscientiousness',
    reverse: true
  },
  {
    id: 'C8',
    text: 'I follow a schedule',
    trait: 'conscientiousness',
    reverse: false
  },
  {
    id: 'C9',
    text: 'I waste my time',
    trait: 'conscientiousness',
    reverse: true
  },
  {
    id: 'C10',
    text: 'I am exacting in my work',
    trait: 'conscientiousness',
    reverse: false
  },

  // EXTRAVERSION (10 questions)
  {
    id: 'E1',
    text: 'I am the life of the party',
    trait: 'extraversion',
    reverse: false
  },
  {
    id: 'E2',
    text: 'I feel comfortable around people',
    trait: 'extraversion',
    reverse: false
  },
  {
    id: 'E3',
    text: 'I keep in the background at social gatherings',
    trait: 'extraversion',
    reverse: true
  },
  {
    id: 'E4',
    text: 'I start conversations with strangers',
    trait: 'extraversion',
    reverse: false
  },
  {
    id: 'E5',
    text: 'I prefer to be alone',
    trait: 'extraversion',
    reverse: true
  },
  {
    id: 'E6',
    text: 'I talk to a lot of different people at parties',
    trait: 'extraversion',
    reverse: false
  },
  {
    id: 'E7',
    text: 'I find it difficult to approach others',
    trait: 'extraversion',
    reverse: true
  },
  {
    id: 'E8',
    text: 'I make friends easily',
    trait: 'extraversion',
    reverse: false
  },
  {
    id: 'E9',
    text: 'I am quiet around strangers',
    trait: 'extraversion',
    reverse: true
  },
  {
    id: 'E10',
    text: 'I take charge in group activities',
    trait: 'extraversion',
    reverse: false
  },

  // AGREEABLENESS (10 questions)
  {
    id: 'A1',
    text: 'I am interested in other people\'s feelings',
    trait: 'agreeableness',
    reverse: false
  },
  {
    id: 'A2',
    text: 'I sympathize with others\' feelings',
    trait: 'agreeableness',
    reverse: false
  },
  {
    id: 'A3',
    text: 'I am not really interested in others',
    trait: 'agreeableness',
    reverse: true
  },
  {
    id: 'A4',
    text: 'I make people feel at ease',
    trait: 'agreeableness',
    reverse: false
  },
  {
    id: 'A5',
    text: 'I insult people',
    trait: 'agreeableness',
    reverse: true
  },
  {
    id: 'A6',
    text: 'I have a soft heart',
    trait: 'agreeableness',
    reverse: false
  },
  {
    id: 'A7',
    text: 'I am not interested in other people\'s problems',
    trait: 'agreeableness',
    reverse: true
  },
  {
    id: 'A8',
    text: 'I take time out for others',
    trait: 'agreeableness',
    reverse: false
  },
  {
    id: 'A9',
    text: 'I feel little concern for others',
    trait: 'agreeableness',
    reverse: true
  },
  {
    id: 'A10',
    text: 'I am respectful to others',
    trait: 'agreeableness',
    reverse: false
  },

  // NEUROTICISM (10 questions)
  {
    id: 'N1',
    text: 'I get stressed out easily',
    trait: 'neuroticism',
    reverse: false
  },
  {
    id: 'N2',
    text: 'I worry about things',
    trait: 'neuroticism',
    reverse: false
  },
  {
    id: 'N3',
    text: 'I am relaxed most of the time',
    trait: 'neuroticism',
    reverse: true
  },
  {
    id: 'N4',
    text: 'I get upset easily',
    trait: 'neuroticism',
    reverse: false
  },
  {
    id: 'N5',
    text: 'I seldom feel blue',
    trait: 'neuroticism',
    reverse: true
  },
  {
    id: 'N6',
    text: 'I am easily disturbed',
    trait: 'neuroticism',
    reverse: false
  },
  {
    id: 'N7',
    text: 'I remain calm in tense situations',
    trait: 'neuroticism',
    reverse: true
  },
  {
    id: 'N8',
    text: 'I get irritated easily',
    trait: 'neuroticism',
    reverse: false
  },
  {
    id: 'N9',
    text: 'I rarely feel anxious or afraid',
    trait: 'neuroticism',
    reverse: true
  },
  {
    id: 'N10',
    text: 'I often feel sad',
    trait: 'neuroticism',
    reverse: false
  }
];

/**
 * Score interpretation for Big Five traits
 */
export const bigFiveInterpretation = {
  openness: {
    high: 'You are imaginative, creative, and open to new experiences. You enjoy exploring abstract ideas and artistic activities.',
    medium: 'You balance practical thinking with creative exploration. You are open to new ideas but also appreciate structure.',
    low: 'You prefer concrete facts and familiar experiences. You are practical and down-to-earth in your approach.'
  },
  conscientiousness: {
    high: 'You are organized, disciplined, and reliable. You plan ahead and follow through on commitments.',
    medium: 'You balance organization with flexibility. You can be structured when needed but also spontaneous.',
    low: 'You prefer spontaneity over planning. You are flexible and adaptable to changing situations.'
  },
  extraversion: {
    high: 'You are outgoing, energetic, and enjoy social interactions. You thrive in group settings and seek social stimulation.',
    medium: 'You enjoy both social activities and alone time. You are comfortable in various social situations.',
    low: 'You prefer solitude and quiet environments. You are thoughtful and reserved in social settings.'
  },
  agreeableness: {
    high: 'You are compassionate, cooperative, and helpful. You value harmony and are considerate of others\' feelings.',
    medium: 'You balance cooperation with assertiveness. You are generally friendly but can be firm when needed.',
    low: 'You are direct and competitive. You prioritize truth over harmony and can be skeptical of others.'
  },
  neuroticism: {
    high: 'You experience emotions intensely and may worry frequently. You are sensitive to stress and emotional challenges.',
    medium: 'You experience normal emotional ups and downs. You can manage stress reasonably well.',
    low: 'You are emotionally stable and calm. You handle stress well and rarely feel anxious or upset.'
  }
};

/**
 * Calculate Big Five personality scores from responses
 */
export function calculateBigFiveScore(responses: Record<string, number>): {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
} {
  const scores = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0
  };

  const counts = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0
  };

  // Calculate scores for each trait
  bigFiveQuestions.forEach((question) => {
    const response = responses[question.id];
    if (response !== undefined) {
      const score = question.reverse ? 6 - response : response;
      scores[question.trait] += score;
      counts[question.trait]++;
    }
  });

  // Average the scores (convert to 0-100 scale)
  return {
    openness: counts.openness > 0 ? (scores.openness / (counts.openness * 5)) * 100 : 0,
    conscientiousness: counts.conscientiousness > 0 ? (scores.conscientiousness / (counts.conscientiousness * 5)) * 100 : 0,
    extraversion: counts.extraversion > 0 ? (scores.extraversion / (counts.extraversion * 5)) * 100 : 0,
    agreeableness: counts.agreeableness > 0 ? (scores.agreeableness / (counts.agreeableness * 5)) * 100 : 0,
    neuroticism: counts.neuroticism > 0 ? (scores.neuroticism / (counts.neuroticism * 5)) * 100 : 0
  };
}

/**
 * Interpret Big Five scores into level categories
 */
export function interpretBigFiveScore(scores: ReturnType<typeof calculateBigFiveScore>): {
  openness: 'high' | 'medium' | 'low';
  conscientiousness: 'high' | 'medium' | 'low';
  extraversion: 'high' | 'medium' | 'low';
  agreeableness: 'high' | 'medium' | 'low';
  neuroticism: 'high' | 'medium' | 'low';
} {
  const getLevel = (score: number): 'high' | 'medium' | 'low' => {
    if (score >= 67) return 'high';
    if (score >= 33) return 'medium';
    return 'low';
  };

  return {
    openness: getLevel(scores.openness),
    conscientiousness: getLevel(scores.conscientiousness),
    extraversion: getLevel(scores.extraversion),
    agreeableness: getLevel(scores.agreeableness),
    neuroticism: getLevel(scores.neuroticism)
  };
}

/**
 * Export types
 */
export type BigFiveTrait = 'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'neuroticism';
