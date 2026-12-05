/**
 * Public-safe PII response shaping utilities for auth-service public GET endpoints.
 *
 * Unauthenticated callers and non-owner/non-admin users receive strictly
 * whitelisted public fields (no email, phone, DOB, exact street address,
 * identity documents, raw IPs, or internal user UUIDs that expose individuals).
 * Authenticated record owners and platform administrators retain full fields.
 */

export interface ViewerContext {
  userId?: string;
  role?: string;
}

const ADMIN_ROLES = new Set([
  'admin',
  'super_admin',
  'platform_admin',
  'moderator',
  'content_manager',
  'support',
]);

export function isAdminViewer(viewer?: ViewerContext): boolean {
  return Boolean(viewer?.role && ADMIN_ROLES.has(String(viewer.role).toLowerCase()));
}

export function isAuthenticatedViewer(viewer?: ViewerContext): boolean {
  return Boolean(viewer?.userId);
}

export function isPrivilegedViewer(
  viewer?: ViewerContext,
  ownerUserId?: string | null,
): boolean {
  if (!viewer?.userId) return false;
  if (isAdminViewer(viewer)) return true;
  if (ownerUserId && viewer.userId === ownerUserId) return true;
  return false;
}

function toPlainObject(record: any): Record<string, any> {
  if (!record || typeof record !== 'object') return {};
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
}

function pickFields(source: Record<string, any>, fields: readonly string[]): Record<string, any> {
  const out: Record<string, any> = {};
  for (const key of fields) {
    if (key in source && source[key] !== undefined) {
      out[key] = source[key];
    }
  }
  return out;
}

/**
 * Strict public whitelist for HomeTutor records returned on /search and /profile/:id.
 * Excludes: user_id, email, phone, alternate_phone, date_of_birth, full_address,
 * latitude, longitude, id_proof_*, education_proof_image, address_proof_image,
 * verified_by, verified_at, rejection_reason, admin_notes, user.
 */
export const PUBLIC_HOME_TUTOR_FIELDS = [
  'id',
  'full_name',
  'gender',
  'profile_image',
  'tutor_type',
  'current_occupation',
  'institution_name',
  'city',
  'state',
  'area',
  'pincode',
  'service_radius_km',
  'subjects',
  'classes',
  'boards',
  'languages',
  'experience_years',
  'total_students_taught',
  'highest_qualification',
  'qualification_details',
  'specializations',
  'achievements',
  'hourly_rate',
  'monthly_rate',
  'is_negotiable',
  'demo_class_free',
  'available_days',
  'available_time_slots',
  'max_students',
  'current_students',
  'bio',
  'teaching_methodology',
  'why_choose_me',
  'verification_status',
  'rating',
  'total_reviews',
  'is_active',
  'is_available',
  'last_active_at',
  'profile_views',
  'contact_requests',
  'created_at',
  'updated_at',
] as const;

export function shapePublicHomeTutor(
  tutorRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(tutorRecord);
  if (isPrivilegedViewer(viewer, raw.user_id)) {
    return raw;
  }
  const shaped = pickFields(raw, PUBLIC_HOME_TUTOR_FIELDS);
  // Authenticated users can view direct phone to initiate calls; anonymous callers cannot.
  if (isAuthenticatedViewer(viewer) && 'phone' in raw && raw.phone !== undefined) {
    shaped.phone = raw.phone;
  }
  return shaped;
}

/**
 * Strict public whitelist for TutorReview records.
 * Excludes: user_id, reviewer.id, reviewer.email.
 */
export const PUBLIC_TUTOR_REVIEW_FIELDS = [
  'id',
  'tutor_id',
  'rating',
  'review_text',
  'is_verified',
  'created_at',
  'updated_at',
] as const;

export function shapePublicTutorReview(
  reviewRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(reviewRecord);
  if (isPrivilegedViewer(viewer, raw.user_id)) {
    return raw;
  }
  const shaped = pickFields(raw, PUBLIC_TUTOR_REVIEW_FIELDS);
  if (raw.reviewer && typeof raw.reviewer === 'object') {
    shaped.reviewer = {
      name: raw.reviewer.name || 'Anonymous',
    };
  }
  return shaped;
}

/**
 * Shapes CoachingReview for public consumption (omits userId unless admin or author).
 */
export function shapePublicCoachingReview(
  reviewRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(reviewRecord);
  if (isPrivilegedViewer(viewer, raw.userId)) {
    return raw;
  }
  const { userId: _omitUserId, ...rest } = raw;
  return rest;
}

/**
 * Shapes Coaching detail for public consumption (omits internal admin/verifier notes
 * and shapes nested reviews).
 */
export function shapePublicCoachingDetail(
  coachingRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(coachingRecord);
  if (isAdminViewer(viewer)) {
    return raw;
  }
  const { adminNotes: _omitAdminNotes, verifiedBy: _omitVerifiedBy, ...rest } = raw;
  if (Array.isArray(rest.reviews)) {
    rest.reviews = rest.reviews.map((rev: any) => shapePublicCoachingReview(rev, viewer));
  }
  return rest;
}

/**
 * Shapes Job listing for public vs authenticated consumption.
 * - Admin: full record.
 * - Authenticated user / creator: includes contactEmail and contactPhone for HR contact;
 *   still excludes internal creator metadata unless admin.
 * - Anonymous caller: excludes contactEmail, contactPhone, createdById, and createdByName.
 */
const TRACKING_QUERY_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'ref',
  'referralcode',
  'referral_code',
  'fbclid',
  'gclid',
]);

export function sanitizeExternalJobUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl ?? null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const toDelete: string[] = [];
    parsed.searchParams.forEach((_val, key) => {
      if (TRACKING_QUERY_PARAMS.has(key.toLowerCase())) {
        toDelete.push(key);
      }
    });
    for (const k of toDelete) {
      parsed.searchParams.delete(k);
    }
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export function shapePublicJob(
  jobRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(jobRecord);
  const applyLinkClean = sanitizeExternalJobUrl(raw.applyLink);
  const companySiteClean = sanitizeExternalJobUrl(raw.companyWebsite);
  if (isAdminViewer(viewer)) {
    return {
      ...raw,
      ...(applyLinkClean !== undefined ? { applyLink: applyLinkClean } : {}),
      ...(companySiteClean !== undefined ? { companyWebsite: companySiteClean } : {}),
    };
  }
  const {
    createdById: _omitCreatedById,
    createdByName: _omitCreatedByName,
    contactEmail: _omitContactEmail,
    contactPhone: _omitContactPhone,
    ...rest
  } = raw;
  if ('applyLink' in raw) rest.applyLink = applyLinkClean;
  if ('companyWebsite' in raw) rest.companyWebsite = companySiteClean;
  if (isAuthenticatedViewer(viewer)) {
    if ('contactEmail' in raw && raw.contactEmail !== undefined) {
      rest.contactEmail = raw.contactEmail;
    }
    if ('contactPhone' in raw && raw.contactPhone !== undefined) {
      rest.contactPhone = raw.contactPhone;
    }
  }
  return rest;
}

/**
 * Shapes PaperRequest for public consumption.
 * Excludes requesterEmail, requestedBy UUID, and upvotedBy array (contains user IDs/IPs).
 */
export function shapePublicPaperRequest(
  requestRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(requestRecord);
  if (isPrivilegedViewer(viewer, raw.requestedBy)) {
    return raw;
  }
  const {
    requestedBy: _omitRequestedBy,
    requesterEmail: _omitRequesterEmail,
    upvotedBy: _omitUpvotedBy,
    ...rest
  } = raw;
  return rest;
}

/**
 * Shapes Paper for public consumption (omits createdBy internal UUID unless admin).
 */
export function shapePublicPaper(
  paperRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(paperRecord);
  if (isAdminViewer(viewer)) {
    return raw;
  }
  const { createdBy: _omitCreatedBy, ...rest } = raw;
  return rest;
}

/**
 * Shapes CollegeReview for public consumption (omits userId and approvedBy unless admin or author).
 */
export function shapePublicCollegeReview(
  reviewRecord: any,
  viewer?: ViewerContext,
): Record<string, any> {
  const raw = toPlainObject(reviewRecord);
  if (isPrivilegedViewer(viewer, raw.userId)) {
    return raw;
  }
  const { userId: _omitUserId, approvedBy: _omitApprovedBy, ...rest } = raw;
  return rest;
}
