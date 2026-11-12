/**
 * College Finder — Claim-Your-College Service (Phase 6 Task 6)
 *
 * Implements official institutional domain validation, claim queuing,
 * and admin verification with "institute-submitted, matched to AICTE letter" provenance.
 */

import { Sequelize } from 'sequelize';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { processEoaDocument, EoaExtractionResult } from './eoaExtractor';
import { v4 as uuidv4 } from 'uuid';

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'yahoo.co.in', 'outlook.com', 'hotmail.com',
  'rediffmail.com', 'icloud.com', 'aol.com', 'mail.com', 'zoho.com',
  'protonmail.com', 'yandex.com', 'live.com',
]);

export function extractDomain(urlOrEmail: string): string {
  if (!urlOrEmail) return '';
  let str = urlOrEmail.trim().toLowerCase();
  if (str.includes('@')) {
    str = str.split('@')[1];
  }
  str = str.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '');
  str = str.split('/')[0].split(':')[0];
  return str;
}

export function validateInstitutionalDomain(email: string, collegeWebsite: string | null): {
  isValid: boolean;
  domain: string;
  reason?: string;
} {
  const emailDomain = extractDomain(email);

  if (!emailDomain || !emailDomain.includes('.')) {
    return { isValid: false, domain: emailDomain, reason: 'Invalid email address.' };
  }

  // Reject generic / public domains
  if (FREE_EMAIL_DOMAINS.has(emailDomain)) {
    return {
      isValid: false,
      domain: emailDomain,
      reason: 'Public/free email domains (such as Gmail, Yahoo, Outlook) are not allowed. Please use your official institutional email.',
    };
  }

  // Match against college website if present
  if (collegeWebsite) {
    const webDomain = extractDomain(collegeWebsite);
    if (webDomain && (emailDomain === webDomain || emailDomain.endsWith(`.${webDomain}`) || webDomain.endsWith(`.${emailDomain}`))) {
      return { isValid: true, domain: emailDomain };
    }
  }

  // Accept valid academic TLDs (.edu.in, .ac.in, .org.in, .res.in, .edu, .ac)
  const isAcademicTld = /\.(edu\.in|ac\.in|org\.in|res\.in|edu|ac)$/i.test(emailDomain);
  if (isAcademicTld) {
    return { isValid: true, domain: emailDomain };
  }

  // If website provided but domain completely unrelated
  if (collegeWebsite) {
    return {
      isValid: false,
      domain: emailDomain,
      reason: `Email domain "${emailDomain}" does not match the official college website domain (${extractDomain(collegeWebsite)}).`,
    };
  }

  return { isValid: true, domain: emailDomain };
}

export interface SubmitClaimInput {
  collegeId: string;
  submitterName: string;
  submitterEmail: string;
  submitterDesignation: string;
  submitterPhone?: string;
  eoaDocumentUrl: string;
  eoaDocHash: string;
  academicYear: string;
  eoaFilePath?: string;
  extractedData?: Record<string, any>;
}

export async function submitCollegeClaim(
  input: SubmitClaimInput,
  seq: Sequelize,
): Promise<{
  claimId: string;
  verificationStatus: string;
  officialDomain: string;
  extractedCoursesCount: number;
}> {
  // 1. Fetch college
  const colleges = await selectRows<{ id: string; name: string; website: string | null }>(
    seq,
    `SELECT id, name, website FROM cf_colleges WHERE id = :id LIMIT 1;`,
    { id: input.collegeId },
  );

  if (colleges.length === 0) {
    throw new Error(`College not found with ID ${input.collegeId}`);
  }
  const college = colleges[0];

  // 2. Validate institutional domain
  const domainCheck = validateInstitutionalDomain(input.submitterEmail, college.website);
  if (!domainCheck.isValid) {
    throw new Error(domainCheck.reason || 'Institutional domain verification failed.');
  }

  // 3. Extract or validate EoA document data
  let extracted: Record<string, any> = input.extractedData || {};
  if (input.eoaFilePath) {
    try {
      const eoaRes: EoaExtractionResult = await processEoaDocument(input.eoaFilePath, seq);
      extracted = {
        metadata: eoaRes.metadata,
        academicYears: eoaRes.academicYears,
        footnotes: eoaRes.footnotes,
        courses: eoaRes.courses,
        totalCourses: eoaRes.totalCourses,
        doublePassAgreementRate: eoaRes.doublePassAgreementRate,
      };
    } catch (err: any) {
      console.warn(`[WARN] EoA auto-extraction on claim upload: ${err.message}`);
    }
  }

  const claimId = uuidv4();

  // 4. Insert into cf_college_claims
  await execStatement(
    seq,
    `INSERT INTO cf_college_claims (
       id, college_id, submitter_name, submitter_email, submitter_designation,
       submitter_phone, official_domain, eoa_document_url, eoa_doc_hash,
       academic_year, extracted_data, verification_status, provenance_label,
       created_at, updated_at
     ) VALUES (
       :id, :college_id, :submitter_name, :submitter_email, :submitter_designation,
       :submitter_phone, :official_domain, :eoa_document_url, :eoa_doc_hash,
       :academic_year, :extracted_data, 'pending', 'institute-submitted, matched to AICTE letter',
       NOW(), NOW()
     );`,
    {
      id: claimId,
      college_id: college.id,
      submitter_name: input.submitterName,
      submitter_email: input.submitterEmail,
      submitter_designation: input.submitterDesignation,
      submitter_phone: input.submitterPhone || null,
      official_domain: domainCheck.domain,
      eoa_document_url: input.eoaDocumentUrl,
      eoa_doc_hash: input.eoaDocHash,
      academic_year: input.academicYear,
      extracted_data: JSON.stringify(extracted),
    },
  );

  return {
    claimId,
    verificationStatus: 'pending',
    officialDomain: domainCheck.domain,
    extractedCoursesCount: extracted.courses ? extracted.courses.length : 0,
  };
}

export async function approveCollegeClaim(
  claimId: string,
  adminUserId: string,
  seq: Sequelize,
): Promise<{ success: boolean; programsLoaded: number }> {
  const claims = await selectRows<{
    id: string;
    college_id: string;
    academic_year: string;
    eoa_doc_hash: string;
    extracted_data: Record<string, any>;
    verification_status: string;
  }>(
    seq,
    `SELECT id, college_id, academic_year, eoa_doc_hash, extracted_data, verification_status
     FROM cf_college_claims
     WHERE id = :id LIMIT 1;`,
    { id: claimId },
  );

  if (claims.length === 0) {
    throw new Error(`Claim not found with ID ${claimId}`);
  }

  const claim = claims[0];
  if (claim.verification_status === 'approved') {
    return { success: true, programsLoaded: 0 };
  }

  const courses = claim.extracted_data?.courses || [];
  let programsLoaded = 0;

  for (const c of courses) {
    const intakeCurrentValue = c.status === 'closed' ? null : c.intakeCurrent;

    const existing = await selectRows<{ id: string }>(
      seq,
      `SELECT id FROM cf_programs
       WHERE college_id = :college_id AND program_name = :program_name
       LIMIT 1;`,
      { college_id: claim.college_id, program_name: c.courseName },
    );

    let programId: string;
    const flags = {
      ...(c.flags || {}),
      provenance_label: 'institute-submitted, matched to AICTE letter',
      claim_id: claim.id,
    };

    if (existing.length > 0) {
      programId = existing[0].id;
      await execStatement(
        seq,
        `UPDATE cf_programs SET
           canonical_name = :canonical_name,
           degree_level = :degree_level,
           stream = 'engineering',
           intake = :intake_current,
           intake_current = :intake_current,
           intake_previous = :intake_previous,
           affiliating_body = :affiliating_body,
           status = :status,
           flags = :flags,
           academic_year = :academic_year,
           verified_status = 'verified',
           updated_at = NOW()
         WHERE id = :id;`,
        {
          id: programId,
          canonical_name: c.courseName,
          degree_level: c.level || 'ug',
          intake_current: intakeCurrentValue,
          intake_previous: c.intakePrevious || null,
          affiliating_body: c.affiliatingBody || null,
          status: c.status || 'approved',
          flags: JSON.stringify(flags),
          academic_year: claim.academic_year,
        },
      );
    } else {
      programId = uuidv4();
      await execStatement(
        seq,
        `INSERT INTO cf_programs (
           id, college_id, program_name, canonical_name,
           degree_level, stream, specialization, duration_years,
           intake, intake_current, intake_previous, affiliating_body,
           status, flags, entrance_exams, academic_year, verified_status, created_at, updated_at
         ) VALUES (
           :id, :college_id, :program_name, :canonical_name,
           :degree_level, 'engineering', :specialization, 4.0,
           :intake_current, :intake_current, :intake_previous, :affiliating_body,
           :status, :flags, ARRAY['JEE Main'], :academic_year, 'verified', NOW(), NOW()
         );`,
        {
          id: programId,
          college_id: claim.college_id,
          program_name: c.courseName,
          canonical_name: c.courseName,
          degree_level: c.level || 'ug',
          specialization: c.courseName,
          intake_current: intakeCurrentValue,
          intake_previous: c.intakePrevious || null,
          affiliating_body: c.affiliatingBody || null,
          status: c.status || 'approved',
          flags: JSON.stringify(flags),
          academic_year: claim.academic_year,
        },
      );
    }
    programsLoaded++;

    // Insert history
    await execStatement(
      seq,
      `INSERT INTO cf_program_intake_history (
         id, program_id, college_id, academic_year, intake, intake_previous,
         status, flags, doc_hash, method, verified_status, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), :program_id, :college_id, :academic_year, :intake, :intake_previous,
         :status, :flags, :doc_hash, 'claim_submission', 'verified', NOW(), NOW()
       )
       ON CONFLICT (program_id, academic_year) DO UPDATE SET
         intake = EXCLUDED.intake,
         intake_previous = EXCLUDED.intake_previous,
         status = EXCLUDED.status,
         flags = EXCLUDED.flags,
         updated_at = NOW();`,
      {
        program_id: programId,
        college_id: claim.college_id,
        academic_year: claim.academic_year,
        intake: c.intakeCurrent || 0,
        intake_previous: c.intakePrevious || null,
        status: c.status || 'approved',
        flags: JSON.stringify(flags),
        doc_hash: claim.eoa_doc_hash,
      },
    );
  }

  // Update claim status
  await execStatement(
    seq,
    `UPDATE cf_college_claims SET
       verification_status = 'approved',
       verified_by = :verified_by,
       verified_at = NOW(),
       updated_at = NOW()
     WHERE id = :id;`,
    {
      id: claimId,
      verified_by: adminUserId || null,
    },
  );

  return { success: true, programsLoaded };
}

export async function rejectCollegeClaim(
  claimId: string,
  reason: string,
  adminUserId: string,
  seq: Sequelize,
): Promise<{ success: boolean }> {
  await execStatement(
    seq,
    `UPDATE cf_college_claims SET
       verification_status = 'rejected',
       rejection_reason = :reason,
       verified_by = :verified_by,
       verified_at = NOW(),
       updated_at = NOW()
     WHERE id = :id;`,
    {
      id: claimId,
      reason,
      verified_by: adminUserId || null,
    },
  );

  return { success: true };
}
