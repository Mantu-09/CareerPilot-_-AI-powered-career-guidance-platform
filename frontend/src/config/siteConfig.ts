/**
 * Central site configuration for CareerPilot
 * Single source of truth for entity identity, contact info, and legal metadata.
 * Read by Contact, Privacy Policy, Terms, DMCA, Footer, SEO schemas, and postbuild.js.
 */

export const SITE_CONFIG = {
  brandName: 'CareerPilot',
  legalOwner: 'Mantu Kumar',
  legalType: 'Sole Proprietor',
  entityName: 'CareerPilot, operated by Mantu Kumar (Sole Proprietor)',
  fullEntityString: 'CareerPilot, operated by Mantu Kumar (Sole Proprietor), Near Lovely Professional University, Phagwara, Punjab 144411, India',
  address: {
    line1: 'Near Lovely Professional University',
    city: 'Phagwara',
    state: 'Punjab',
    postalCode: '144411',
    country: 'India',
    full: 'Near Lovely Professional University, Phagwara, Punjab 144411, India',
  },
  phone: '+91 7366832058',
  phoneRaw: '+917366832058',
  emails: {
    primary: 'mantu@careerpilot.software',
    support: 'support@careerpilot.software',
    privacy: 'privacy@careerpilot.software',
    grievance: 'mantu@careerpilot.software',
    copyright: 'mantu@careerpilot.software',
    legal: 'legal@careerpilot.software',
    billing: 'billing@careerpilot.software',
  },
  grievanceOfficer: {
    name: 'Mantu Kumar',
    role: 'Grievance Officer',
    title: 'Grievance Officer',
    email: 'mantu@careerpilot.software',
    address: 'Near Lovely Professional University, Phagwara, Punjab 144411, India',
  },
  copyrightAgent: {
    name: 'Mantu Kumar',
    title: 'Designated Copyright Agent',
    email: 'mantu@careerpilot.software',
    address: 'Near Lovely Professional University, Phagwara, Punjab 144411, India',
  },
  policyLastUpdated: '28 November 2026',
  policyLastUpdatedIso: '2026-11-28',
  effectiveDate: '26 October 2026',
  minAge: 16,
  baseUrl: 'https://careerpilot.software',
  social: {
    linkedin: 'https://www.linkedin.com/in/mantu-kumar2004/',
    instagram: 'https://www.instagram.com/careerpilot_in',
  },
} as const;

export type SiteConfig = typeof SITE_CONFIG;
export default SITE_CONFIG;
