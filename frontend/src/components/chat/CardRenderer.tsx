import React from 'react';
import CollegeCard, { CollegeCardProps } from './cards/CollegeCard';
import TeacherCard, { TeacherCardProps } from './cards/TeacherCard';
import ExamCard, { ExamCardProps } from './cards/ExamCard';
import RoadmapCard, { RoadmapCardProps } from './cards/RoadmapCard';
import InterviewReportCard from './cards/InterviewReportCard';

/**
 * CardRenderer
 *
 * Receives raw JSON text from a ```card code block in the AI markdown stream.
 * Parses it, detects the `type` field, and renders the matching visual card.
 *
 * Safety: if JSON is malformed or the type is unrecognised, falls back to a
 * styled raw code block — never crashes.
 */

interface CardRendererProps {
  /** The raw string content inside the ```card ... ``` fence */
  rawJson: string;
}

interface CardData {
  type: string;
  [key: string]: unknown;
}

const CardRenderer: React.FC<CardRendererProps> = ({ rawJson }) => {
  // Handle multi-card blocks (one JSON object per line)
  const lines = rawJson
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const cards: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let data: CardData;

    try {
      data = JSON.parse(line);
    } catch {
      // If we can't parse a line, render the whole block as fallback
      return <FallbackCodeBlock content={rawJson} />;
    }

    if (!data || typeof data !== 'object' || !data.type) {
      return <FallbackCodeBlock content={rawJson} />;
    }

    const node = renderCard(data, i);
    if (node) {
      cards.push(node);
    } else {
      // Unknown type → fallback
      return <FallbackCodeBlock content={rawJson} />;
    }
  }

  if (cards.length === 0) {
    return <FallbackCodeBlock content={rawJson} />;
  }

  return <>{cards}</>;
};

function renderCard(data: CardData, index: number): React.ReactNode | null {
  switch (data.type) {
    case 'college_card':
      return (
        <CollegeCard
          key={`card-${index}`}
          name={String(data.name || '')}
          location={String(data.location || '')}
          fees={String(data.fees || '')}
          nirf_rank={typeof data.nirf_rank === 'number' ? data.nirf_rank : undefined}
          seats={typeof data.seats === 'number' ? data.seats : undefined}
          apply_link={typeof data.apply_link === 'string' ? data.apply_link : undefined}
        />
      );

    case 'teacher_card':
      return (
        <TeacherCard
          key={`card-${index}`}
          name={String(data.name || '')}
          subject={String(data.subject || '')}
          experience_years={typeof data.experience_years === 'number' ? data.experience_years : undefined}
          rating={typeof data.rating === 'number' ? data.rating : undefined}
          booking_link={typeof data.booking_link === 'string' ? data.booking_link : undefined}
        />
      );

    case 'exam_card': {
      const rawDate = data.exam_date;
      const safeDate =
        rawDate === null || rawDate === undefined || String(rawDate).trim() === ''
          ? null
          : String(rawDate).trim();
      const rawSeats = typeof data.seats === 'string' ? data.seats.trim() : undefined;
      const safeSeats =
        rawSeats && !/(applicant|candidate|aspirant|appeared|registered|lakh|million|crore)/i.test(rawSeats)
          ? rawSeats
          : undefined;
      const rawLink = typeof data.calendar_link === 'string' ? data.calendar_link.trim() : undefined;
      const safeLink =
        rawLink && /^\/(exams\/[a-z0-9-]+|exam-calendar(\?[^#\s]*)?|colleges(\/[^\s]*)?|guides(\/[^\s]*)?|notes(\/[^\s]*)?|papers(\/[^\s]*)?)$/i.test(rawLink)
          ? rawLink
          : (rawLink === undefined ? '/exam-calendar' : '/exam-calendar');

      return (
        <ExamCard
          key={`card-${index}`}
          exam_name={String(data.exam_name || '')}
          exam_date={safeDate}
          registration_deadline={typeof data.registration_deadline === 'string' ? data.registration_deadline : undefined}
          status={typeof data.status === 'string' ? data.status : undefined}
          official_source={typeof data.official_source === 'string' ? data.official_source : undefined}
          fee={typeof data.fee === 'string' ? data.fee : undefined}
          late_fee={typeof data.late_fee === 'string' ? data.late_fee : undefined}
          admit_card_date={typeof data.admit_card_date === 'string' ? data.admit_card_date : undefined}
          result_date={typeof data.result_date === 'string' ? data.result_date : undefined}
          eligibility={typeof data.eligibility === 'string' ? data.eligibility : undefined}
          seats={safeSeats}
          calendar_link={safeLink}
        />
      );
    }

    case 'roadmap_card':
      return (
        <RoadmapCard
          key={`card-${index}`}
          title={String(data.title || 'Your Roadmap')}
          steps={Array.isArray(data.steps) ? data.steps.map((s: any) => ({
            step: String(s.step || ''),
            duration: String(s.duration || ''),
            action: typeof s.action === 'string' ? s.action : undefined,
          })) : []}
          exam_date={typeof data.exam_date === 'string' ? data.exam_date : undefined}
          weeks={Array.isArray(data.weeks) ? data.weeks : undefined}
        />
      );

    case 'interview_report':
      return (
        <InterviewReportCard
          key={`card-${index}`}
          scores={typeof data.scores === 'object' && data.scores !== null ? {
            communication: Number((data.scores as any).communication ?? 5),
            subject_knowledge: Number((data.scores as any).subject_knowledge ?? 5),
            confidence: Number((data.scores as any).confidence ?? 5),
            overall: Number((data.scores as any).overall ?? 5),
          } : { communication: 5, subject_knowledge: 5, confidence: 5, overall: 5 }}
          strengths={Array.isArray(data.strengths) ? data.strengths.map(String) : []}
          improvements={Array.isArray(data.improvements) ? data.improvements.map(String) : []}
          next_steps={Array.isArray(data.next_steps) ? data.next_steps.map(String) : []}
        />
      );

    default:
      return null;
  }
}

/**
 * Fallback: render the raw JSON as a styled code block
 * so users at least see the data even if parsing fails
 */
const FallbackCodeBlock: React.FC<{ content: string }> = ({ content }) => (
  <pre className="my-3 p-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs text-gray-700 dark:text-gray-300 overflow-x-auto font-mono border dark:border-gray-700 border-gray-200 dark:border-gray-600">
    <code>{content}</code>
  </pre>
);

export default CardRenderer;
