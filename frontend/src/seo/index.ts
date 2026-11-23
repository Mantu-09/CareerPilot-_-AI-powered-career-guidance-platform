/**
 * SEO Module Exports
 * CareerPilot — centralized SEO utilities
 */

export { default as SEOHead } from './components/SEOHead';
export { default as useSEO } from './hooks/useSEO';

export {
  getSEOMetadata,
  getCollegePageMetadata,
  getPGPageMetadata,
  getTeacherPageMetadata,
  getJobPageMetadata,
  getCounselorPageMetadata,
  getNotesStreamMetadata,
  getCareerHubMetadata,
  type SEOMetadata
} from './metadata/seoConfig';

export {
  getOrganizationSchema,
  getWebsiteSchema,
  getFAQSchema,
  getBreadcrumbSchema,
  getEducationalOrganizationSchema,
  getJobPostingSchema,
  getCourseSchema,
  getCollegeSchema,
  getLocalBusinessSchema,
  getPersonSchema,
  getAggregateOfferSchema,
  getItemListSchema,
  getHowToSchema,
  getSoftwareApplicationSchema,
  getExamEventSchema,
  getArticleSchema
} from './schemas/schemaGenerators';
