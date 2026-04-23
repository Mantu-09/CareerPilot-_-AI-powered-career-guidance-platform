/**
 * SEO Module Exports
 */

export { default as SEOHead } from './components/SEOHead';
export { default as useSEO } from './hooks/useSEO';

export {
  getSEOMetadata,
  getCollegePageMetadata,
  getPGPageMetadata,
  getTeacherPageMetadata,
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
  getAggregateOfferSchema
} from './schemas/schemaGenerators';
