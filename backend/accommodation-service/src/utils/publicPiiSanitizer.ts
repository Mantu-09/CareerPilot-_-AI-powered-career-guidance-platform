/**
 * Public-safe PII response shaping utilities for accommodation-service public GET endpoints.
 *
 * Ensures unauthenticated/non-owner/non-admin callers receive only whitelisted
 * public fields: no personal phone, alternate_phone, whatsapp_number, email,
 * Aadhar/PAN/GST tax IDs, owner street addresses, or student/booking UUIDs.
 */

export interface AccommodationViewerContext {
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

export function isAccommodationAdmin(viewer?: AccommodationViewerContext): boolean {
  return Boolean(viewer?.role && ADMIN_ROLES.has(String(viewer.role).toLowerCase()));
}

export function isPrivilegedAccommodationViewer(
  viewer?: AccommodationViewerContext,
  ownerUserId?: string | null,
): boolean {
  if (!viewer?.userId) return false;
  if (isAccommodationAdmin(viewer)) return true;
  if (ownerUserId && viewer.userId === ownerUserId) return true;
  return false;
}

function toPlain(record: any): Record<string, any> {
  if (!record || typeof record !== 'object') return {};
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
}

function pick(source: Record<string, any>, fields: readonly string[]): Record<string, any> {
  const out: Record<string, any> = {};
  for (const key of fields) {
    if (key in source && source[key] !== undefined) {
      out[key] = source[key];
    }
  }
  return out;
}

/** Public-safe PropertyOwner fields embedded inside property listings/details. */
export const PUBLIC_OWNER_EMBEDDED_FIELDS = [
  'id',
  'owner_name',
  'owner_type',
  'is_verified',
  'rating',
  'total_reviews',
  'response_rate',
  'response_time_hours',
  'profile_image',
  'bio',
  'languages',
] as const;

/** Public-safe PropertyOwner fields returned on GET /owners/:id. */
export const PUBLIC_OWNER_PROFILE_FIELDS = [
  ...PUBLIC_OWNER_EMBEDDED_FIELDS,
  'company_name',
  'city',
  'state',
  'verified_at',
  'total_properties',
  'is_active',
  'properties',
] as const;

export function shapePublicPropertyOwner(
  ownerRecord: any,
  viewer?: AccommodationViewerContext,
  mode: 'embedded' | 'profile' = 'embedded',
): Record<string, any> {
  const raw = toPlain(ownerRecord);
  if (isPrivilegedAccommodationViewer(viewer, raw.user_id)) {
    return raw;
  }
  const fields = mode === 'profile' ? PUBLIC_OWNER_PROFILE_FIELDS : PUBLIC_OWNER_EMBEDDED_FIELDS;
  return pick(raw, fields);
}

/** Public-safe PropertyReview fields (excludes student_id and booking_id). */
export const PUBLIC_PROPERTY_REVIEW_FIELDS = [
  'id',
  'property_id',
  'overall_rating',
  'cleanliness_rating',
  'food_rating',
  'location_rating',
  'value_rating',
  'safety_rating',
  'amenities_rating',
  'owner_rating',
  'review_title',
  'review_text',
  'pros',
  'cons',
  'images',
  'is_verified_stay',
  'stay_duration_months',
  'stayed_from',
  'stayed_until',
  'helpful_count',
  'not_helpful_count',
  'owner_response',
  'owner_responded_at',
  'is_approved',
  'is_flagged',
  'created_at',
  'updated_at',
  'createdAt',
  'updatedAt',
] as const;

export function shapePublicPropertyReview(
  reviewRecord: any,
  viewer?: AccommodationViewerContext,
): Record<string, any> {
  const raw = toPlain(reviewRecord);
  if (isPrivilegedAccommodationViewer(viewer, raw.student_id)) {
    return raw;
  }
  return pick(raw, PUBLIC_PROPERTY_REVIEW_FIELDS);
}

/**
 * Shapes a Property record and its nested owner (and optional reviews) for public output.
 */
export function shapePublicProperty(
  propertyRecord: any,
  viewer?: AccommodationViewerContext,
): Record<string, any> {
  const raw = toPlain(propertyRecord);
  const ownerUserId = raw.owner?.user_id;
  if (raw.owner && typeof raw.owner === 'object') {
    raw.owner = shapePublicPropertyOwner(raw.owner, viewer, 'embedded');
  }
  if (!isPrivilegedAccommodationViewer(viewer, ownerUserId)) {
    delete raw.owner_id;
  }
  return raw;
}

/**
 * Shapes PropertyInquiry records for GET /inquiries/owner/:ownerId when called
 * without owner/admin credentials.
 */
export function shapePublicOwnerInquiry(
  inquiryRecord: any,
  viewer?: AccommodationViewerContext,
  ownerUserId?: string | null,
): Record<string, any> {
  const raw = toPlain(inquiryRecord);
  if (isPrivilegedAccommodationViewer(viewer, ownerUserId)) {
    return raw;
  }
  const {
    student_id: _omitStudentId,
    guest_name: _omitGuestName,
    guest_email: _omitGuestEmail,
    guest_phone: _omitGuestPhone,
    student_email: _omitStudentEmail,
    student_phone: _omitStudentPhone,
    ...rest
  } = raw;
  return rest;
}

/**
 * Shapes RoommateProfile for GET /rentmate/discover when unauthenticated vs authenticated.
 * Unauthenticated callers never receive internal user_id.
 */
export function shapePublicRoommateDiscoverProfile(
  profileData: Record<string, any>,
  viewer?: AccommodationViewerContext,
): Record<string, any> {
  const raw = { ...profileData };
  if (viewer?.userId) {
    return raw;
  }
  delete raw.user_id;
  return raw;
}
