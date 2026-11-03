/**
 * College Finder — Document Builder for Semantic Embeddings
 *
 * Implements Prompt 7 Step 3:
 *   • Builds deterministic text representations strictly from verified DB facts (NO LLM-generated facts).
 *   • Computes SHA-256 data_hash to enable incremental synchronization.
 *   • Generates standardized metadata: { college_id, state, streams, college_type, is_nirf_ranked, data_hash }.
 */

import crypto from 'crypto';

export interface CollegeDocumentInput {
  id: string;
  name: string;
  slug: string;
  state: string;
  district?: string | null;
  city?: string | null;
  college_type?: string | null;
  management?: string | null;
  institution_category?: string | null;
  streams?: string[] | null;
  aishe_code?: string | null;
  latest_nirf_rank?: number | null;
  nirf_category?: string | null;
  nirf_rank_band?: string | null;
  aicte_approved?: boolean | null;
  completeness_score?: number | null;
  annual_fee?: number | null;
  median_salary?: number | null;
  programs?: Array<{ name: string; degree_level?: string; intake?: number }> | null;
}

export interface BuiltCollegeDocument {
  college_id: string;
  document_text: string;
  data_hash: string;
  metadata: {
    college_id: string;
    state: string;
    streams: string[];
    college_type: string;
    is_nirf_ranked: boolean;
    data_hash: string;
  };
}

/**
 * Builds a deterministic, fact-grounded document string for embedding generation.
 */
export function buildCollegeEmbeddingDocument(college: CollegeDocumentInput): BuiltCollegeDocument {
  const parts: string[] = [];

  // Core Identity
  const collegeType = college.college_type || 'Higher Education';
  const management = college.management ? `${college.management} ` : '';
  const locationParts = [college.district, college.city, college.state].filter(Boolean);
  const locationStr = locationParts.length > 0 ? `in ${locationParts.join(', ')}` : '';

  parts.push(`${college.name} is a ${management}${collegeType} institution ${locationStr}.`);

  // AISHE code
  if (college.aishe_code) {
    parts.push(`AISHE Code: ${college.aishe_code}.`);
  }

  // Streams
  const streams = Array.isArray(college.streams) && college.streams.length > 0
    ? college.streams
    : ['General Higher Education'];
  parts.push(`Academic Streams Offered: ${streams.join(', ')}.`);

  // NIRF Ranking
  const isNirfRanked =
    typeof college.latest_nirf_rank === 'number' && college.latest_nirf_rank > 0;

  if (isNirfRanked) {
    const cat = college.nirf_category ? ` in ${college.nirf_category}` : '';
    parts.push(`NIRF Ranking: Rank #${college.latest_nirf_rank}${cat}.`);
  } else if (college.nirf_rank_band) {
    parts.push(`NIRF Ranking Band: ${college.nirf_rank_band}.`);
  }

  // Regulatory approvals
  if (college.aicte_approved) {
    parts.push('Approved by the All India Council for Technical Education (AICTE).');
  }

  // Placement Statistics
  if (typeof college.median_salary === 'number' && college.median_salary > 0) {
    const lpa = (college.median_salary / 100000).toFixed(1);
    parts.push(`Reported median placement salary: ₹${college.median_salary.toLocaleString('en-IN')} (${lpa} LPA).`);
  }

  // Tuition Fee
  if (typeof college.annual_fee === 'number' && college.annual_fee > 0) {
    parts.push(`Reported annual tuition fee: ₹${college.annual_fee.toLocaleString('en-IN')}.`);
  }

  // Key Programmes Offered
  if (Array.isArray(college.programs) && college.programs.length > 0) {
    const progNames = college.programs.slice(0, 8).map((p) => p.name).filter(Boolean);
    if (progNames.length > 0) {
      parts.push(`Key Programmes: ${progNames.join('; ')}.`);
    }
  }

  const documentText = parts.join(' ');
  const dataHash = crypto.createHash('sha256').update(documentText, 'utf8').digest('hex');

  const metadata = {
    college_id: college.id,
    state: college.state || '',
    streams,
    college_type: college.college_type || '',
    is_nirf_ranked: isNirfRanked,
    data_hash: dataHash,
  };

  return {
    college_id: college.id,
    document_text: documentText,
    data_hash: dataHash,
    metadata,
  };
}
