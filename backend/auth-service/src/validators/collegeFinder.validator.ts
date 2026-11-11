/**
 * College Finder — Validation Schemas and Middleware (Part B.7)
 *
 * Enforces strict input validation on query, params, and body for all College Finder routes:
 *   • page (min 1)
 *   • limit (min 1, max 30, default 20)
 *   • q (max 100 chars, empty allowed)
 *   • state / category / stream restricted to canonical allowed values
 *   • rank range validation (numeric, min_rank >= 1, max_rank >= min_rank)
 *   • compare ids: 2 to 4 unique items, each max 200 chars
 *   • slugOrId: max 200 chars
 *   • admin college create / update: state in canonical list; aishe_code cannot be changed on update
 *
 * Formats invalid input into 400 with existing project error format.
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import {
  INDIAN_STATES_UTS,
  CF_INSTITUTION_CATEGORIES,
  CF_STREAMS,
  CF_FEE_TYPES,
  CF_STUDENT_CATEGORIES,
  CF_DEGREE_LEVELS,
  CF_VERIFIED_STATUSES,
  normalizeStateName,
} from '../models/college-finder/constants';

// ── Reusable Validation Middleware ────────────────────────────────────────────

interface SchemaMap {
  body?: Joi.ObjectSchema | Joi.ArraySchema;
  query?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
}

export function validate(schemaMap: SchemaMap) {
  return (req: Request, res: Response, next: NextFunction) => {
    const errorDetails: Array<{ field: string; message: string }> = [];

    if (schemaMap.params) {
      const { error, value } = schemaMap.params.validate(req.params, {
        abortEarly: false,
        stripUnknown: false,
      });
      if (error) {
        error.details.forEach((d) => {
          const field = d.path.length > 0 ? d.path.join('.') : ((d.context as any)?.peers?.[0] || (d.context as any)?.missing?.[0] || 'ids');
          errorDetails.push({ field, message: d.message });
        });
      } else {
        req.params = value;
      }
    }

    if (schemaMap.query) {
      const { error, value } = schemaMap.query.validate(req.query, {
        abortEarly: false,
        stripUnknown: false,
      });
      if (error) {
        error.details.forEach((d) => {
          const field = d.path.length > 0 ? d.path.join('.') : ((d.context as any)?.peers?.[0] || (d.context as any)?.missing?.[0] || 'ids');
          errorDetails.push({ field, message: d.message });
        });
      } else {
        req.query = value;
      }
    }

    if (schemaMap.body) {
      const { error, value } = schemaMap.body.validate(req.body, {
        abortEarly: false,
        stripUnknown: false,
      });
      if (error) {
        error.details.forEach((d) => {
          const field = d.path.length > 0 ? d.path.join('.') : ((d.context as any)?.peers?.[0] || (d.context as any)?.missing?.[0] || 'ids');
          errorDetails.push({ field, message: d.message });
        });
      } else {
        req.body = value;
      }
    }

    if (errorDetails.length > 0) {
      const combinedMessage = errorDetails.map((e) => e.message).join('. ');
      return res.status(400).json({
        success: false,
        message: combinedMessage,
        errors: errorDetails,
      });
    }

    next();
  };
}

// ── 1. Suggest Autocomplete Query Schema ───────────────────────────────────────

export const suggestQuerySchema = Joi.object({
  q: Joi.string().max(100).allow('').optional().messages({
    'string.max': '"q" must not exceed 100 characters',
  }),
  limit: Joi.number().integer().min(1).max(30).default(8).optional().messages({
    'number.min': '"limit" must be at least 1',
    'number.max': '"limit" must not exceed 30',
  }),
}).unknown(false);

// ── 2. Search Query Schema ────────────────────────────────────────────────────

export const searchQuerySchema = Joi.object({
  q: Joi.string().max(100).allow('').optional().messages({
    'string.max': '"q" must not exceed 100 characters',
  }),
  page: Joi.number().integer().min(1).default(1).optional().messages({
    'number.min': '"page" must be at least 1',
  }),
  limit: Joi.number().integer().min(1).max(30).default(20).optional().messages({
    'number.min': '"limit" must be at least 1',
    'number.max': '"limit" must not exceed 30',
  }),
  state: Joi.string()
    .custom((val, helpers) => {
      const norm = normalizeStateName(val);
      if (!norm) {
        return helpers.error('any.invalid');
      }
      return norm;
    })
    .optional()
    .messages({
      'any.invalid': '"state" must be a valid Indian state or union territory',
    }),
  category: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional()
    .messages({
      'any.only': `"category" must be one of [${CF_INSTITUTION_CATEGORIES.join(', ')}]`,
    }),
  type: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional()
    .messages({
      'any.only': `"type" must be one of [${CF_INSTITUTION_CATEGORIES.join(', ')}]`,
    }),
  stream: Joi.string()
    .custom((val, helpers) => {
      const streams = val.split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean);
      for (const st of streams) {
        if (!CF_STREAMS.includes(st as any)) {
          return helpers.error('any.invalid');
        }
      }
      return val;
    })
    .optional()
    .messages({
      'any.invalid': `"stream" must contain valid streams from [${CF_STREAMS.join(', ')}]`,
    }),
  min_rank: Joi.number().integer().min(1).optional().messages({
    'number.min': '"min_rank" must be at least 1',
  }),
  max_rank: Joi.number()
    .integer()
    .min(1)
    .when('min_rank', {
      is: Joi.exist(),
      then: Joi.number().min(Joi.ref('min_rank')).messages({
        'number.min': '"max_rank" must be greater than or equal to "min_rank"',
      }),
    })
    .optional()
    .messages({
      'number.min': '"max_rank" must be at least 1',
    }),
  nirf_ranked: Joi.string().valid('true', 'false', '1', '0').optional(),
  nirfRankedOnly: Joi.string().valid('true', 'false', '1', '0').optional(),
  aicte_approved: Joi.string().valid('true', 'false', '1', '0').optional(),
  aicteApproved: Joi.string().valid('true', 'false', '1', '0').optional(),
  nirf_category: Joi.string().max(100).optional(),
  min_completeness: Joi.number().min(0).max(100).optional(),
  minCompleteness: Joi.number().min(0).max(100).optional(),
  sort: Joi.string().valid('nirf', 'nirf_rank', 'completeness', 'name', 'name_asc', 'name_desc', 'relevance').optional(),
  city: Joi.string().max(100).optional(),
  district: Joi.string().max(100).optional(),
  management: Joi.string().max(100).optional(),
}).unknown(false);

// ── 3. Detail Params Schema ───────────────────────────────────────────────────

export const detailParamSchema = Joi.object({
  slugOrId: Joi.string().trim().min(1).max(200).optional().messages({
    'string.empty': '"slugOrId" cannot be empty',
    'string.max': '"slugOrId" must not exceed 200 characters',
  }),
  slug: Joi.string().trim().min(1).max(200).optional().messages({
    'string.empty': '"slug" cannot be empty',
    'string.max': '"slug" must not exceed 200 characters',
  }),
}).or('slugOrId', 'slug').unknown(false);

// ── 4. Compare Schemas (Query and Body) ─────────────────────────────────────────

const validateCompareCsv = (val: string, helpers: any) => {
  const parts = val.split(',').map((s: string) => s.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 4) {
    return helpers.error('compare.count');
  }
  for (const p of parts) {
    if (p.length > 200) return helpers.error('string.max');
  }
  const unique = new Set(parts);
  if (unique.size !== parts.length) {
    return helpers.error('array.unique');
  }
  return val;
};

export const compareQuerySchema = Joi.object({
  ids: Joi.string().custom(validateCompareCsv).optional().messages({
    'compare.count': 'Comparison requires between 2 and 4 college identifiers',
    'array.unique': 'Comparison identifiers must be unique',
    'string.max': 'Each college identifier must not exceed 200 characters',
  }),
  slugs: Joi.string().custom(validateCompareCsv).optional().messages({
    'compare.count': 'Comparison requires between 2 and 4 college identifiers',
    'array.unique': 'Comparison identifiers must be unique',
    'string.max': 'Each college identifier must not exceed 200 characters',
  }),
}).or('ids', 'slugs').messages({
  'object.missing': 'Comparison requires "ids" or "slugs" query parameter',
}).unknown(false);

export const compareBodySchema = Joi.object({
  ids: Joi.array()
    .items(Joi.string().trim().min(1).max(200))
    .min(2)
    .max(4)
    .unique()
    .optional()
    .messages({
      'array.min': 'Comparison requires between 2 and 4 college identifiers',
      'array.max': 'Comparison requires between 2 and 4 college identifiers',
      'array.unique': 'Comparison identifiers must be unique',
    }),
  slugs: Joi.array()
    .items(Joi.string().trim().min(1).max(200))
    .min(2)
    .max(4)
    .unique()
    .optional()
    .messages({
      'array.min': 'Comparison requires between 2 and 4 college identifiers',
      'array.max': 'Comparison requires between 2 and 4 college identifiers',
      'array.unique': 'Comparison identifiers must be unique',
    }),
}).or('ids', 'slugs').messages({
  'object.missing': 'Comparison requires "ids" or "slugs" in request body',
}).unknown(false);

// ── 5. Shortlist Param Schema ─────────────────────────────────────────────────

export const shortlistParamSchema = Joi.object({
  collegeId: Joi.string().trim().min(1).max(200).optional().messages({
    'string.empty': '"collegeId" cannot be empty',
    'string.max': '"collegeId" must not exceed 200 characters',
  }),
}).unknown(false);

export const shortlistBodySchema = Joi.object({
  collegeId: Joi.string().trim().min(1).max(200).optional().messages({
    'string.empty': '"collegeId" cannot be empty',
    'string.max': '"collegeId" must not exceed 200 characters',
  }),
  note: Joi.string().max(1000).allow('').optional(),
  notes: Joi.string().max(1000).allow('').optional(),
}).unknown(false);

// ── 6. Admin Create College Schema ────────────────────────────────────────────

export const adminCreateCollegeSchema = Joi.object({
  name: Joi.string().trim().min(2).max(500).required().messages({
    'string.empty': '"name" is required',
    'string.max': '"name" must not exceed 500 characters',
  }),
  state: Joi.string()
    .trim()
    .required()
    .custom((val, helpers) => {
      const norm = normalizeStateName(val);
      if (!norm) return helpers.error('any.invalid');
      return norm;
    })
    .messages({
      'any.invalid': '"state" must be in the canonical list of 36 Indian states and UTs',
      'string.empty': '"state" is required',
    }),
  institution_category: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional()
    .messages({
      'any.only': `"institution_category" must be one of [${CF_INSTITUTION_CATEGORIES.join(', ')}]`,
    }),
  institutionCategory: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional(),
  aishe_code: Joi.string().trim().max(50).optional(),
  aisheCode: Joi.string().trim().max(50).optional(),
  district: Joi.string().trim().max(100).allow(null, '').optional(),
  city: Joi.string().trim().max(100).allow(null, '').optional(),
  pincode: Joi.string().trim().max(20).allow(null, '').optional(),
  college_type: Joi.string().trim().max(100).allow(null, '').optional(),
  collegeType: Joi.string().trim().max(100).allow(null, '').optional(),
  management: Joi.string().trim().max(100).allow(null, '').optional(),
  year_established: Joi.number().integer().min(1800).max(2100).allow(null).optional(),
  yearEstablished: Joi.number().integer().min(1800).max(2100).allow(null).optional(),
  website_url: Joi.string().trim().max(500).allow(null, '').optional(),
  websiteUrl: Joi.string().trim().max(500).allow(null, '').optional(),
  status: Joi.string().valid('active', 'hidden').default('active').optional(),
  streams: Joi.array().items(Joi.string().valid(...CF_STREAMS)).optional(),
})
  .or('institution_category', 'institutionCategory')
  .unknown(false);

// ── 7. Admin Update College Schema ────────────────────────────────────────────

export const adminUpdateCollegeSchema = Joi.object({
  aishe_code: Joi.any().forbidden().messages({
    'any.unknown': 'aishe_code cannot be changed by update',
  }),
  aisheCode: Joi.any().forbidden().messages({
    'any.unknown': 'aishe_code cannot be changed by update',
  }),
  name: Joi.string().trim().min(2).max(500).optional(),
  state: Joi.string()
    .trim()
    .custom((val, helpers) => {
      const norm = normalizeStateName(val);
      if (!norm) return helpers.error('any.invalid');
      return norm;
    })
    .optional()
    .messages({
      'any.invalid': '"state" must be in the canonical list of 36 Indian states and UTs',
    }),
  institution_category: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional(),
  institutionCategory: Joi.string()
    .valid(...CF_INSTITUTION_CATEGORIES)
    .optional(),
  district: Joi.string().trim().max(100).allow(null, '').optional(),
  city: Joi.string().trim().max(100).allow(null, '').optional(),
  pincode: Joi.string().trim().max(20).allow(null, '').optional(),
  college_type: Joi.string().trim().max(100).allow(null, '').optional(),
  collegeType: Joi.string().trim().max(100).allow(null, '').optional(),
  management: Joi.string().trim().max(100).allow(null, '').optional(),
  year_established: Joi.number().integer().min(1800).max(2100).allow(null).optional(),
  yearEstablished: Joi.number().integer().min(1800).max(2100).allow(null).optional(),
  website_url: Joi.string().trim().max(500).allow(null, '').optional(),
  websiteUrl: Joi.string().trim().max(500).allow(null, '').optional(),
  status: Joi.string().valid('active', 'hidden').optional(),
  streams: Joi.array().items(Joi.string().valid(...CF_STREAMS)).optional(),
}).unknown(false);

// ── 8. Admin Bulk Import & Candidate Schemas ──────────────────────────────────

export const importTypeParamSchema = Joi.object({
  type: Joi.string()
    .valid('fees', 'placements', 'cutoffs', 'programmes', 'programs')
    .required()
    .messages({
      'any.only': '"type" must be one of: fees, placements, cutoffs, programmes',
    }),
});

export const confirmImportBodySchema = Joi.object({
  previewToken: Joi.string().uuid().required().messages({
    'string.guid': '"previewToken" must be a valid UUID',
    'any.required': '"previewToken" is required',
  }),
});

export const candidateApproveBodySchema = Joi.object({
  collegeId: Joi.string().uuid().optional().messages({
    'string.guid': '"collegeId" must be a valid UUID',
  }),
});

// ── 9. Single-Record CRUD Schemas ─────────────────────────────────────────────

export const singleFeeCreateSchema = Joi.object({
  collegeId: Joi.string().uuid().required(),
  programId: Joi.string().uuid().allow(null).optional(),
  academicYear: Joi.string().trim().max(20).required(),
  feeType: Joi.string().valid(...CF_FEE_TYPES).required(),
  amountInr: Joi.number().integer().min(0).required(),
  studentCategory: Joi.string().valid(...CF_STUDENT_CATEGORIES).default('all').optional(),
  sourceName: Joi.string().trim().max(255).required(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).default('unverified').optional(),
});

export const singleFeeUpdateSchema = Joi.object({
  programId: Joi.string().uuid().allow(null).optional(),
  academicYear: Joi.string().trim().max(20).optional(),
  feeType: Joi.string().valid(...CF_FEE_TYPES).optional(),
  amountInr: Joi.number().integer().min(0).optional(),
  studentCategory: Joi.string().valid(...CF_STUDENT_CATEGORIES).optional(),
  sourceName: Joi.string().trim().max(255).optional(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).optional(),
}).min(1);

export const singlePlacementCreateSchema = Joi.object({
  collegeId: Joi.string().uuid().required(),
  programId: Joi.string().uuid().allow(null).optional(),
  academicYear: Joi.string().trim().max(20).required(),
  medianPackageInr: Joi.number().integer().min(0).allow(null).optional(),
  averagePackageInr: Joi.number().integer().min(0).allow(null).optional(),
  highestPackageInr: Joi.number().integer().min(0).allow(null).optional(),
  studentsPlaced: Joi.number().integer().min(0).allow(null).optional(),
  studentsGraduated: Joi.number().integer().min(0).allow(null).optional(),
  placementRatePct: Joi.number().min(0).max(100).allow(null).optional(),
  sourceName: Joi.string().trim().max(255).required(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).default('unverified').optional(),
});

export const singlePlacementUpdateSchema = Joi.object({
  programId: Joi.string().uuid().allow(null).optional(),
  academicYear: Joi.string().trim().max(20).optional(),
  medianPackageInr: Joi.number().integer().min(0).allow(null).optional(),
  averagePackageInr: Joi.number().integer().min(0).allow(null).optional(),
  highestPackageInr: Joi.number().integer().min(0).allow(null).optional(),
  studentsPlaced: Joi.number().integer().min(0).allow(null).optional(),
  studentsGraduated: Joi.number().integer().min(0).allow(null).optional(),
  placementRatePct: Joi.number().min(0).max(100).allow(null).optional(),
  sourceName: Joi.string().trim().max(255).optional(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).optional(),
}).min(1);

export const singleCutoffCreateSchema = Joi.object({
  collegeId: Joi.string().uuid().required(),
  programId: Joi.string().uuid().allow(null).optional(),
  programNameRaw: Joi.string().trim().max(500).required(),
  exam: Joi.string().trim().max(100).required(),
  counsellingBody: Joi.string().trim().max(100).allow(null, '').optional(),
  year: Joi.number().integer().min(2000).max(2100).required(),
  round: Joi.string().trim().max(50).allow(null, '').optional(),
  quota: Joi.string().trim().max(50).allow(null, '').optional(),
  seatCategory: Joi.string().trim().max(50).allow(null, '').optional(),
  genderPool: Joi.string().trim().max(50).allow(null, '').optional(),
  openingRank: Joi.number().integer().min(1).allow(null).optional(),
  closingRank: Joi.number().integer().min(1).allow(null).optional(),
  sourceName: Joi.string().trim().max(255).required(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).default('unverified').optional(),
});

export const singleCutoffUpdateSchema = Joi.object({
  programId: Joi.string().uuid().allow(null).optional(),
  programNameRaw: Joi.string().trim().max(500).optional(),
  exam: Joi.string().trim().max(100).optional(),
  counsellingBody: Joi.string().trim().max(100).allow(null, '').optional(),
  year: Joi.number().integer().min(2000).max(2100).optional(),
  round: Joi.string().trim().max(50).allow(null, '').optional(),
  quota: Joi.string().trim().max(50).allow(null, '').optional(),
  seatCategory: Joi.string().trim().max(50).allow(null, '').optional(),
  genderPool: Joi.string().trim().max(50).allow(null, '').optional(),
  openingRank: Joi.number().integer().min(1).allow(null).optional(),
  closingRank: Joi.number().integer().min(1).allow(null).optional(),
  sourceName: Joi.string().trim().max(255).optional(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
  verifiedStatus: Joi.string().valid(...CF_VERIFIED_STATUSES).optional(),
}).min(1);

export const singleProgramCreateSchema = Joi.object({
  collegeId: Joi.string().uuid().required(),
  programName: Joi.string().trim().max(500).required(),
  degreeLevel: Joi.string().valid(...CF_DEGREE_LEVELS).required(),
  stream: Joi.string().trim().max(50).allow(null, '').optional(),
  specialization: Joi.string().trim().max(300).allow(null, '').optional(),
  durationYears: Joi.number().min(0.5).max(10).allow(null).optional(),
  intake: Joi.number().integer().min(1).allow(null).optional(),
  entranceExams: Joi.array().items(Joi.string().trim()).default([]).optional(),
  eligibilityText: Joi.string().allow(null, '').optional(),
  academicYear: Joi.string().trim().max(20).allow(null, '').optional(),
  sourceName: Joi.string().trim().max(255).required(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
});

export const singleProgramUpdateSchema = Joi.object({
  programName: Joi.string().trim().max(500).optional(),
  degreeLevel: Joi.string().valid(...CF_DEGREE_LEVELS).optional(),
  stream: Joi.string().trim().max(50).allow(null, '').optional(),
  specialization: Joi.string().trim().max(300).allow(null, '').optional(),
  durationYears: Joi.number().min(0.5).max(10).allow(null).optional(),
  intake: Joi.number().integer().min(1).allow(null).optional(),
  entranceExams: Joi.array().items(Joi.string().trim()).optional(),
  eligibilityText: Joi.string().allow(null, '').optional(),
  academicYear: Joi.string().trim().max(20).allow(null, '').optional(),
  sourceName: Joi.string().trim().max(255).optional(),
  sourceUrl: Joi.string().uri().allow(null, '').optional(),
}).min(1);

// ── 8. AI Advisor Student Profile & Preferences Schemas ───────────────────────

export const priorityWeightsSchema = Joi.object({
  placements: Joi.number().integer().min(0).max(5).default(4),
  ranking: Joi.number().integer().min(0).max(5).default(3),
  affordability: Joi.number().integer().min(0).max(5).default(3),
  location: Joi.number().integer().min(0).max(5).default(2),
  brand: Joi.number().integer().min(0).max(5).default(3),
}).default();

export const studentProfileSchema = Joi.object({
  stream: Joi.string().trim().max(100).allow(null, '').optional(),
  course: Joi.string().trim().max(150).allow(null, '').optional(),
  entrance_exam: Joi.string().trim().max(100).allow(null, '').optional(),
  exam_score: Joi.number().min(0).max(1000).allow(null).optional(),
  exam_percentile: Joi.number().min(0).max(100).allow(null).optional(),
  exam_rank: Joi.number().integer().min(1).max(5000000).allow(null).optional(),
  category: Joi.string()
    .trim()
    .valid('general', 'obc', 'sc', 'st', 'ews', 'General', 'OBC', 'SC', 'ST', 'EWS')
    .default('general')
    .optional(),
  home_state: Joi.string().trim().max(100).allow(null, '').optional(),
  preferred_states: Joi.array().items(Joi.string().trim().max(100)).default([]).optional(),
  max_budget_inr: Joi.number().integer().min(0).allow(null).optional(),
  hostel_needed: Joi.boolean().default(false).optional(),
  priority_weights: priorityWeightsSchema.optional(),
  career_goals: Joi.string().trim().max(500).allow(null, '').optional(),
  prefill_opt_in: Joi.boolean().default(false).optional(),
});

export const advisorPreferencesSchema = Joi.object({
  stream: Joi.string().trim().max(100).allow(null, '').optional(),
  course: Joi.string().trim().max(150).allow(null, '').optional(),
  entrance_exam: Joi.string().trim().max(100).allow(null, '').optional(),
  exam_score: Joi.number().min(0).max(1000).allow(null).optional(),
  exam_percentile: Joi.number().min(0).max(100).allow(null).optional(),
  exam_rank: Joi.number().integer().min(1).max(5000000).allow(null).optional(),
  category: Joi.string()
    .trim()
    .valid('general', 'obc', 'sc', 'st', 'ews', 'General', 'OBC', 'SC', 'ST', 'EWS')
    .default('general')
    .optional(),
  home_state: Joi.string().trim().max(100).allow(null, '').optional(),
  preferred_states: Joi.array().items(Joi.string().trim().max(100)).default([]).optional(),
  max_budget_inr: Joi.number().integer().min(0).allow(null).optional(),
  hostel_needed: Joi.boolean().default(false).optional(),
  priority_weights: priorityWeightsSchema.optional(),
  career_goals: Joi.string().trim().max(500).allow(null, '').optional(),
});

// ── 9. Smart Search Query Schemas (Prompt 7) ──────────────────────────────────

export const smartSearchQuerySchema = Joi.object({
  q: Joi.string().trim().min(1).max(300).required().messages({
    'string.empty': 'Search query "q" cannot be empty.',
    'any.required': 'Search query "q" is required.',
  }),
  limit: Joi.number().integer().min(1).max(300).default(20).optional(),
});

export const parsedQueryFilterSchema = Joi.object({
  stream: Joi.string().trim().allow(null, '').optional(),
  states: Joi.array().items(Joi.string().trim()).default([]).optional(),
  city: Joi.string().trim().allow(null, '').optional(),
  budgetMaxInr: Joi.number().integer().min(0).allow(null).optional(),
  exam: Joi.string().trim().allow(null, '').optional(),
  rank: Joi.number().integer().min(1).allow(null).optional(),
  collegeType: Joi.string().valid('Government', 'Private').allow(null).optional(),
  management: Joi.string().trim().allow(null, '').optional(),
  keywords: Joi.array().items(Joi.string().trim()).default([]).optional(),
  intent: Joi.string()
    .valid('find_colleges', 'compare', 'check_cutoff', 'check_fees', 'general')
    .default('find_colleges')
    .optional(),
});

// ── 10. College Predictor Input Schema (Prompt 8) ───────────────────────────

export const predictorInputSchema = Joi.object({
  exam: Joi.string().trim().min(1).max(100).required().messages({
    'string.empty': 'Entrance exam name is required.',
    'any.required': 'Entrance exam name is required.',
  }),
  rank: Joi.number().integer().min(1).max(5000000).optional().messages({
    'number.min': 'Rank must be a positive integer >= 1.',
    'number.base': 'Rank must be a valid integer.',
  }),
  score: Joi.number().min(0).max(1000).allow(null).optional(),
  rankKind: Joi.string().valid('rank', 'score', 'percentile').default('rank').optional(),
  counsellingBody: Joi.string().trim().max(100).allow(null, '').optional(),
  categoryRank: Joi.number().integer().min(1).max(5000000).allow(null).optional().messages({
    'number.min': 'Category rank must be a positive integer >= 1.',
    'number.base': 'Category rank must be a valid integer.',
  }),
  category: Joi.string().trim().max(50).required().messages({
    'string.empty': 'Seat category is required.',
    'any.required': 'Seat category is required.',
  }),
  homeState: Joi.string().trim().min(1).max(100).required().messages({
    'string.empty': 'Home state is required.',
    'any.required': 'Home state is required.',
  }),
  stateQuota: Joi.string().trim().max(100).allow(null, '').optional(),
  homeUniversity: Joi.string().trim().max(100).allow(null, '').optional(),
  subReservations: Joi.array().items(Joi.string().trim()).default([]).optional(),
  genderPool: Joi.string().trim().max(50).default('Gender-Neutral').optional(),
  quota: Joi.string().trim().max(50).allow(null, '').optional(),
  preferredStreams: Joi.array().items(Joi.string().trim()).default([]).optional(),
  preferredStates: Joi.array().items(Joi.string().trim()).default([]).optional(),
  branchKeywords: Joi.array().items(Joi.string().trim()).default([]).optional(),
  collegeId: Joi.string().uuid().allow(null, '').optional(),
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(50).default(20).optional(),
}).or('rank', 'score').messages({
  'object.missing': 'Either rank or score is required.',
});

export const predictorScenarioSchema = Joi.object({
  exam: Joi.string().trim().min(1).max(100).required().messages({
    'string.empty': 'Entrance exam name is required.',
  }),
  rank: Joi.number().integer().min(1).max(5000000).required().messages({
    'number.min': 'Rank must be a positive integer >= 1.',
  }),
  categoryRank: Joi.number().integer().min(1).max(5000000).allow(null).optional(),
  category: Joi.string().trim().max(50).required().messages({
    'string.empty': 'Seat category is required.',
  }),
  homeState: Joi.string().trim().min(1).max(100).required().messages({
    'string.empty': 'Home state is required.',
  }),
  genderPool: Joi.string().trim().max(50).default('Gender-Neutral').optional(),
  collegeId: Joi.string().uuid().required().messages({
    'string.guid': 'Valid college UUID is required.',
  }),
  programNameRaw: Joi.string().trim().min(1).max(500).required().messages({
    'string.empty': 'Program name is required.',
  }),
  quota: Joi.string().trim().max(100).default('AI').optional(),
  seatType: Joi.string().trim().max(100).default('OPEN').optional(),
  round: Joi.string().trim().max(30).default('final').optional(),
  deltas: Joi.array().items(Joi.number().integer()).default([-2000, -1000, -500, +500, +1000, +2000]).optional(),
  alternativeCategories: Joi.array().items(Joi.string().trim()).default(['OPEN', 'OBC-NCL', 'EWS']).optional(),
  alternativeStates: Joi.array().items(Joi.string().trim()).default([]).optional(),
});

// ── 11. Advisor Chat Input Schemas (Prompt 9) ───────────────────────────────

export const advisorChatSchema = Joi.object({
  conversationId: Joi.string().uuid().allow(null, '').optional(),
  message: Joi.string().trim().min(1).max(2000).required().messages({
    'string.empty': 'Message cannot be empty.',
    'any.required': 'Message is required.',
  }),
  context: Joi.object({
    collegeSlug: Joi.string().trim().max(200).allow(null, '').optional(),
  }).optional(),
});

export const conversationParamSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    'string.guid': 'Invalid conversation ID format.',
    'any.required': 'Conversation ID is required.',
  }),
});





