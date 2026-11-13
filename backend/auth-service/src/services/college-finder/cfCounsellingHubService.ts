/**
 * College Finder — Counselling Hub Service (Phase 11 Task 2)
 *
 * Provides authoritative hub data for JoSAA, NEET, CLAT, DU CSAS, and Phase 9 State systems:
 * - Official portal links and verified helpdesk contacts
 * - Mandatory document checklists with statutory validity rules
 * - Dynamic calendar events linked from cf_counselling_events
 * - Direct predictor pre-configured launch parameters
 */

import { CfCounsellingEvent } from '../../models/college-finder/CfCounsellingEvent.model';
import { Op } from 'sequelize';

export interface DocumentChecklistItem {
  documentName: string;
  category: 'Mandatory for All' | 'Category / Reservation' | 'Quota / Domicile' | 'Medical / Special';
  requirementRule: string;
  issuingAuthority: string;
  validityClause?: string;
}

export interface CounsellingHubData {
  slug: string;
  name: string;
  shortName: string;
  governingAuthority: string;
  examCodes: string[];
  stream: string;
  officialPortalUrl: string;
  informationBrochureUrl?: string;
  helpdeskEmail?: string;
  helpdeskPhone?: string;
  description: string;
  documentChecklist: DocumentChecklistItem[];
  predictorConfig: {
    examCode: string;
    stream: string;
    defaultQuota?: string;
    description: string;
  };
  events: any[];
}

export const COUNSELLING_HUBS: Record<string, Omit<CounsellingHubData, 'events'>> = {
  josaa: {
    slug: 'josaa',
    name: 'Joint Seat Allocation Authority (JoSAA)',
    shortName: 'JoSAA',
    governingAuthority: 'Ministry of Education & JoSAA Board',
    examCodes: ['JEE-Main', 'JEE-Advanced'],
    stream: 'Engineering',
    officialPortalUrl: 'https://josaa.nic.in',
    informationBrochureUrl: 'https://josaa.nic.in/business-rules/',
    helpdeskEmail: 'josaa@iitb.ac.in',
    helpdeskPhone: '+91-22-2576-7090',
    description: 'Centralised seat allocation for 125 AISHE-linked institutes of national importance: 23 IITs, 32 NITs/IIEST, 26 IIITs, and 44 GFTIs.',
    documentChecklist: [
      {
        documentName: 'Provisional Seat Allotment Letter',
        category: 'Mandatory for All',
        requirementRule: 'Downloaded from candidate JoSAA portal after fee payment and choice acceptance.',
        issuingAuthority: 'JoSAA Online Portal',
      },
      {
        documentName: 'Class 10 Certificate / Marksheet',
        category: 'Mandatory for All',
        requirementRule: 'Proof of Date of Birth and candidate name.',
        issuingAuthority: 'Recognised School Board (CBSE, ICSE, State Boards)',
      },
      {
        documentName: 'Class 12 Marksheet & Passing Certificate',
        category: 'Mandatory for All',
        requirementRule: 'Proof of top 20 percentile or 75% aggregate marks (65% for SC/ST/PwD).',
        issuingAuthority: 'Recognised School Board',
      },
      {
        documentName: 'Medical Fitness Certificate (Annexure 7)',
        category: 'Medical / Special',
        requirementRule: 'Standard JoSAA format signed by a registered medical practitioner (MBBS or above).',
        issuingAuthority: 'Registered Medical Practitioner',
      },
      {
        documentName: 'OBC-NCL Certificate (Central List Format)',
        category: 'Category / Reservation',
        requirementRule: 'Mandatorily issued on or after April 1 of the admission academic year.',
        issuingAuthority: 'Competent Revenue Authority (Tahsildar / Sub-Divisional Magistrate)',
        validityClause: 'Must be on Central OBC List and issued on or after April 1.',
      },
      {
        documentName: 'EWS Certificate (Income and Asset Certificate)',
        category: 'Category / Reservation',
        requirementRule: 'Based on gross annual family income below ₹8 Lakh for the preceding financial year.',
        issuingAuthority: 'District Magistrate / Additional DM / Sub-Divisional Magistrate',
        validityClause: 'Valid for current financial year.',
      },
      {
        documentName: 'SC / ST Caste Certificate',
        category: 'Category / Reservation',
        requirementRule: 'Permanent caste certificate in Government of India prescribed format.',
        issuingAuthority: 'Sub-Divisional Magistrate / District Magistrate',
      },
      {
        documentName: 'PwD Disability Certificate',
        category: 'Medical / Special',
        requirementRule: 'Disability $\\ge 40\\%$ verified physically at designated JoSAA verifying centres.',
        issuingAuthority: 'Government Medical Board / JoSAA PwD Reporting Centre',
        validityClause: 'Must be verified physically at designated JoSAA disability verification centre.',
      },
    ],
    predictorConfig: {
      examCode: 'JEE-Main',
      stream: 'Engineering',
      defaultQuota: 'AI',
      description: 'Check probable IIT, NIT, IIIT, and GFTI allotments based on CRL or Category Rank.',
    },
  },
  neet: {
    slug: 'neet',
    name: 'Medical Counselling Committee (MCC NEET UG)',
    shortName: 'MCC NEET UG',
    governingAuthority: 'Directorate General of Health Services (DGHS), MoHFW',
    examCodes: ['NEET-UG'],
    stream: 'Medical',
    officialPortalUrl: 'https://mcc.nic.in',
    informationBrochureUrl: 'https://mcc.nic.in/ug-counselling/',
    helpdeskEmail: 'contact.mcc@mohfw.gov.in',
    helpdeskPhone: '+91-11-2306-1473',
    description: 'Centralised online counselling for 15% All India Quota MBBS/BDS seats, 100% Deemed/Central Universities, ESIC, AIIMS, and JIPMER.',
    documentChecklist: [
      {
        documentName: 'NEET UG Admit Card & Rank Letter',
        category: 'Mandatory for All',
        requirementRule: 'Original hall ticket and score card issued by NTA with photo and thumb impression.',
        issuingAuthority: 'National Testing Agency (NTA)',
      },
      {
        documentName: 'Class 10 Certificate & Marksheet',
        category: 'Mandatory for All',
        requirementRule: 'For age and name verification.',
        issuingAuthority: 'School Board',
      },
      {
        documentName: 'Class 12 Marksheet & Certificate',
        category: 'Mandatory for All',
        requirementRule: 'Proof of qualifying Physics, Chemistry, Biology/Biotech, and English with $\\ge 50\\%$ (40% SC/ST/OBC).',
        issuingAuthority: 'School Board',
      },
      {
        documentName: 'Eight Passport Sized Photographs',
        category: 'Mandatory for All',
        requirementRule: 'Identical to the photograph uploaded on the NEET UG application form.',
        issuingAuthority: 'Candidate',
      },
      {
        documentName: 'Category Certificate (SC/ST/OBC-NCL/EWS)',
        category: 'Category / Reservation',
        requirementRule: 'Per MoHFW prescribed formats. OBC-NCL and EWS must be issued for the current financial year.',
        issuingAuthority: 'Competent Revenue Officer (Tahsildar / Sub-Divisional Magistrate)',
      },
      {
        documentName: 'Disability Certificate for PwD Candidates',
        category: 'Medical / Special',
        requirementRule: 'Issued strictly by one of the 16 designated Disability Assessment Boards appointed by MCC.',
        issuingAuthority: 'Designated MCC Disability Assessment Board',
      },
    ],
    predictorConfig: {
      examCode: 'NEET-UG',
      stream: 'Medical',
      defaultQuota: 'AIQ',
      description: 'Check probable MBBS/BDS allotments across AIQ 15%, AIIMS, and Central Universities.',
    },
  },
  'mht-cet': {
    slug: 'mht-cet',
    name: 'Maharashtra State CET Cell (Engineering & Pharmacy CAP)',
    shortName: 'MHT-CET CAP',
    governingAuthority: 'State Common Entrance Test Cell, Maharashtra',
    examCodes: ['MHT-CET', 'JEE-Main'],
    stream: 'Engineering',
    officialPortalUrl: 'https://cetcell.mahacet.org',
    helpdeskEmail: 'maharashtra.cetcell@gmail.com',
    helpdeskPhone: '+91-22-2201-6157',
    description: 'Centralised Admission Process (CAP) for B.E./B.Tech programmes across government, university-managed, and autonomous colleges in Maharashtra.',
    documentChecklist: [
      {
        documentName: 'MHT-CET Score Card & Admit Card',
        category: 'Mandatory for All',
        requirementRule: 'Candidate scorecard displaying percentile score.',
        issuingAuthority: 'State CET Cell Maharashtra',
      },
      {
        documentName: 'Maharashtra State Domicile Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Required for claiming Home University (HU) or Other than Home University (OHU) state seats.',
        issuingAuthority: 'Tahsildar / Executive Magistrate, Maharashtra',
      },
      {
        documentName: 'Caste Certificate & Caste Validity Certificate',
        category: 'Category / Reservation',
        requirementRule: 'Mandatory for SC, ST, VJ/DT, NT, and OBC candidates under Maharashtra Act No. XXIII of 2001.',
        issuingAuthority: 'Divisional Caste Scrutiny Committee, Maharashtra',
        validityClause: 'Caste validity certificate is mandatory for confirming admission.',
      },
      {
        documentName: 'Non-Creamy Layer (NCL) Certificate',
        category: 'Category / Reservation',
        requirementRule: 'Mandatory for VJ/DT, NT, and OBC categories; must be valid up to March 31 of following year.',
        issuingAuthority: 'Sub-Divisional Officer / Tahsildar',
      },
    ],
    predictorConfig: {
      examCode: 'MHT-CET',
      stream: 'Engineering',
      defaultQuota: 'HU',
      description: 'Predict COEP, VJTI, and Maharashtra CAP engineering seats by percentile.',
    },
  },
  kcet: {
    slug: 'kcet',
    name: 'Karnataka Examinations Authority (KCET Engineering)',
    shortName: 'KEA KCET',
    governingAuthority: 'Karnataka Examinations Authority (KEA)',
    examCodes: ['KCET'],
    stream: 'Engineering',
    officialPortalUrl: 'https://cetonline.karnataka.gov.in/kea/',
    helpdeskEmail: 'keauthority-ka@nic.in',
    helpdeskPhone: '+91-80-2346-0460',
    description: 'State quota counselling for government, private aided, and unaided engineering colleges across Karnataka.',
    documentChecklist: [
      {
        documentName: 'KCET Admit Card & Verification Slip',
        category: 'Mandatory for All',
        requirementRule: 'Generated after document verification at KEA reporting centres.',
        issuingAuthority: 'Karnataka Examinations Authority',
      },
      {
        documentName: '7 Years Karnataka Study Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Study certificate of minimum 7 continuous academic years in Karnataka countersigned by BEO/DDPU.',
        issuingAuthority: 'Block Education Officer (BEO) / Deputy Director of PU',
      },
      {
        documentName: 'Article 371-J Hyderabad-Karnataka Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Annexure-A eligibility certificate for local candidates of 6 HK districts.',
        issuingAuthority: 'Assistant Commissioner of Revenue',
      },
      {
        documentName: 'Income & Caste Certificate (Form D/E/F)',
        category: 'Category / Reservation',
        requirementRule: 'Required for claiming 2A, 2B, 3A, 3B, SC, and ST reservations.',
        issuingAuthority: 'Tahsildar, Karnataka',
      },
    ],
    predictorConfig: {
      examCode: 'KCET',
      stream: 'Engineering',
      defaultQuota: 'GM',
      description: 'Predict RVCE, BMSCE, and Karnataka engineering seats by KCET merit rank.',
    },
  },
  tnea: {
    slug: 'tnea',
    name: 'Tamil Nadu Engineering Admissions (TNEA)',
    shortName: 'TNEA',
    governingAuthority: 'Directorate of Technical Education (DoTE), Tamil Nadu',
    examCodes: ['TNEA'],
    stream: 'Engineering',
    officialPortalUrl: 'https://www.tneaonline.org',
    helpdeskEmail: 'tneacare@gmail.com',
    helpdeskPhone: '+91-44-2235-1014',
    description: 'Marks-based engineering admissions for Anna University campuses, government colleges, and self-financing engineering colleges in Tamil Nadu.',
    documentChecklist: [
      {
        documentName: 'Class 12 Marks Statement (HSC)',
        category: 'Mandatory for All',
        requirementRule: 'Maths, Physics, and Chemistry marks normalized to an aggregate out of 200.',
        issuingAuthority: 'Directorate of Government Examinations, Tamil Nadu',
      },
      {
        documentName: 'Tamil Nadu Nativity Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Required for candidates who studied VIII to XII outside Tamil Nadu but have TN nativity.',
        issuingAuthority: 'Revenue Authority, Tamil Nadu',
      },
      {
        documentName: 'Permanent Community Certificate Card',
        category: 'Category / Reservation',
        requirementRule: 'Mandatory for BC, BCM, MBC & DNC, SC, SCA, and ST under 69% reservation policy.',
        issuingAuthority: 'Zonal Deputy Tahsildar / Revenue Divisional Officer (for ST)',
      },
      {
        documentName: '7.5% Government School Quota Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Proof of studying from Class 6 to 12 in Tamil Nadu government schools under Act 34 of 2020.',
        issuingAuthority: 'Headmaster & Chief Educational Officer (CEO)',
      },
    ],
    predictorConfig: {
      examCode: 'TNEA',
      stream: 'Engineering',
      defaultQuota: 'OC',
      description: 'Predict Anna University CEG, MIT, and PSG Tech seats by cutoff marks out of 200.',
    },
  },
  wbjee: {
    slug: 'wbjee',
    name: 'West Bengal Joint Entrance Examinations Board (WBJEE)',
    shortName: 'WBJEE',
    governingAuthority: 'WBJEEB, West Bengal',
    examCodes: ['WBJEE', 'JEE-Main'],
    stream: 'Engineering',
    officialPortalUrl: 'https://wbjeeb.nic.in',
    helpdeskEmail: 'helpdesk@wbjeeb.in',
    helpdeskPhone: '+91-33-2367-1159',
    description: 'Centralised admission for engineering, technology, and pharmacy courses in West Bengal universities and colleges.',
    documentChecklist: [
      {
        documentName: 'WBJEE Rank Card & Confirmation Page',
        category: 'Mandatory for All',
        requirementRule: 'Official rank card with GMR/PMR rank.',
        issuingAuthority: 'WBJEEB',
      },
      {
        documentName: 'West Bengal Domicile Certificate (Proforma a1, a2, or b)',
        category: 'Quota / Domicile',
        requirementRule: 'Proof of 10 years continuous residence in West Bengal.',
        issuingAuthority: 'DM / ADM / SDO / BDO / School Head',
      },
      {
        documentName: 'SC/ST/OBC-A/OBC-B Certificate',
        category: 'Category / Reservation',
        requirementRule: 'West Bengal State reservation certificate issued by competent authority.',
        issuingAuthority: 'Sub-Divisional Officer, West Bengal',
      },
    ],
    predictorConfig: {
      examCode: 'WBJEE',
      stream: 'Engineering',
      defaultQuota: 'Home State',
      description: 'Predict Jadavpur University, KGEC, and West Bengal engineering colleges by GMR.',
    },
  },
  uptac: {
    slug: 'uptac',
    name: 'Uttar Pradesh Technical Admission Counselling (UPTAC)',
    shortName: 'UPTAC',
    governingAuthority: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    examCodes: ['JEE-Main', 'CUET'],
    stream: 'Engineering',
    officialPortalUrl: 'https://uptac.admissions.nic.in',
    helpdeskEmail: 'uptac.helpdesk@aktu.ac.in',
    helpdeskPhone: '+91-522-233-6805',
    description: 'State counselling for engineering and management colleges affiliated with AKTU and other state universities in Uttar Pradesh.',
    documentChecklist: [
      {
        documentName: 'JEE Main Score Card',
        category: 'Mandatory for All',
        requirementRule: 'Valid NTA scorecard for B.Tech counselling.',
        issuingAuthority: 'NTA',
      },
      {
        documentName: 'UP Domicile Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Required if qualifying examination was passed outside Uttar Pradesh.',
        issuingAuthority: 'Tahsildar / Sub-Divisional Magistrate, UP',
      },
      {
        documentName: 'OBC/SC/ST/EWS Certificate',
        category: 'Category / Reservation',
        requirementRule: 'OBC certificate must be issued on or after April 1 of the admission year.',
        issuingAuthority: 'Competent District Authority, UP',
      },
    ],
    predictorConfig: {
      examCode: 'JEE-Main',
      stream: 'Engineering',
      defaultQuota: 'Home State',
      description: 'Predict IET Lucknow, BIET Jhansi, and KNIT Sultanpur seats by JEE Main rank.',
    },
  },
  clat: {
    slug: 'clat',
    name: 'Consortium of National Law Universities (CLAT)',
    shortName: 'CLAT CAP',
    governingAuthority: 'Consortium of NLUs',
    examCodes: ['CLAT'],
    stream: 'Law',
    officialPortalUrl: 'https://consortiumofnlus.ac.in',
    helpdeskEmail: 'clat@consortiumofnlus.ac.in',
    helpdeskPhone: '+91-80-4716-2020',
    description: 'Centralised admission process for 5-year integrated B.A. LL.B., B.B.A. LL.B., and LL.M. across 24 National Law Universities.',
    documentChecklist: [
      {
        documentName: 'CLAT Score Card & Admit Card',
        category: 'Mandatory for All',
        requirementRule: 'Downloaded from candidate portal.',
        issuingAuthority: 'Consortium of NLUs',
      },
      {
        documentName: 'Class 10 & 12 Marksheets and Certificates',
        category: 'Mandatory for All',
        requirementRule: 'Minimum 45% marks in 10+2 (40% for SC/ST).',
        issuingAuthority: 'School Board',
      },
      {
        documentName: 'State Domicile Certificate',
        category: 'Quota / Domicile',
        requirementRule: 'Required for claiming state reservation at specific NLUs (e.g. NLSIU Karnataka 25%, WBNUJS West Bengal).',
        issuingAuthority: 'State Revenue Authority',
      },
      {
        documentName: 'Category / PwD Certificate',
        category: 'Category / Reservation',
        requirementRule: 'Per central/state reservation rules as specified in NLU brochure.',
        issuingAuthority: 'Competent Authority',
      },
    ],
    predictorConfig: {
      examCode: 'CLAT',
      stream: 'Law',
      defaultQuota: 'All India',
      description: 'Predict NLSIU, NALSAR, and NLU seats by CLAT All India Rank.',
    },
  },
  'du-csas': {
    slug: 'du-csas',
    name: 'University of Delhi Common Seat Allocation System (DU CSAS)',
    shortName: 'DU CSAS',
    governingAuthority: 'University of Delhi',
    examCodes: ['CUET'],
    stream: 'Central Universities',
    officialPortalUrl: 'https://admission.uod.ac.in',
    helpdeskEmail: 'ug@admission.du.ac.in',
    helpdeskPhone: '+91-11-2766-7092',
    description: 'Seat allocation system for undergraduate courses across all colleges of University of Delhi based on CUET UG normalised scores.',
    documentChecklist: [
      {
        documentName: 'CUET UG Scorecard',
        category: 'Mandatory for All',
        requirementRule: 'Scorecard issued by NTA with normalized subject scores.',
        issuingAuthority: 'NTA',
      },
      {
        documentName: 'Class 10 Certificate (DoB Proof)',
        category: 'Mandatory for All',
        requirementRule: 'For age and name verification.',
        issuingAuthority: 'School Board',
      },
      {
        documentName: 'Class 12 Marksheet',
        category: 'Mandatory for All',
        requirementRule: 'Proof of subjects studied in Class 12 matching CUET subject selection.',
        issuingAuthority: 'School Board',
      },
      {
        documentName: 'Category Certificate (SC/ST/OBC-NCL/EWS/ECA/Sports)',
        category: 'Category / Reservation',
        requirementRule: 'OBC-NCL and EWS must be issued in candidate name after March 31.',
        issuingAuthority: 'Competent Authority',
      },
    ],
    predictorConfig: {
      examCode: 'CUET',
      stream: 'Central Universities',
      defaultQuota: 'All India',
      description: 'Predict DU North Campus, South Campus, and off-campus colleges by CUET score.',
    },
  },
  'dasa-ciwg': {
    slug: 'dasa-ciwg',
    name: 'Direct Admission of Students Abroad (DASA & CIWG Scheme)',
    shortName: 'DASA / CIWG',
    governingAuthority: 'Ministry of Education & DASA Coordination Board',
    examCodes: ['JEE-Main'],
    stream: 'Engineering & Architecture',
    officialPortalUrl: 'https://dasanit.org',
    helpdeskEmail: 'dasa@dasanit.org',
    helpdeskPhone: '+91-471-259-8122',
    description: 'Centralised admission scheme for Foreign Nationals, Persons of Indian Origin (PIO), Overseas Citizens of India (OCI), and Non-Resident Indians (NRI) into undergraduate engineering and architecture programs at premier Indian institutions (NITs, IIITs, SPAs, and Centrally Funded Technical Institutions). Under CIWG, 5% of supernumerary seats are reserved for children of Indian workers in Gulf countries at subsidized Indian tuition fees.',
    documentChecklist: [
      {
        documentName: 'Valid Passport & Visa Copy',
        category: 'Mandatory for All',
        requirementRule: 'Original valid passport of the candidate and parents proving citizenship/residence abroad.',
        issuingAuthority: 'Competent Passport Authority of respective nation / MEA',
      },
      {
        documentName: 'JEE (Main) Rank Card',
        category: 'Mandatory for All',
        requirementRule: 'Official NTA scorecard. Admissions under DASA/CIWG are strictly based on JEE Main CRL / Rank.',
        issuingAuthority: 'National Testing Agency (NTA)',
      },
      {
        documentName: 'Proof of 2 Years of Schooling Abroad (11th & 12th)',
        category: 'Mandatory for All',
        requirementRule: 'Marksheets / school bona fide certificate proving the candidate has completed Class 11 and 12 (or equivalent) abroad.',
        issuingAuthority: 'Accredited International School / Association of Indian Universities (AIU)',
        validityClause: 'Must be equivalent to 10+2 system with Mathematics, Physics, and one optional subject.',
      },
      {
        documentName: 'Embassy Certificate / Work Permit (For CIWG Category Only)',
        category: 'Quota / Domicile',
        requirementRule: 'Parent working in a Gulf Country must submit an employment certificate verified by the Indian Embassy/Consulate in that country.',
        issuingAuthority: 'Indian Embassy / Consulate in Gulf nation (UAE, Saudi Arabia, Oman, Qatar, Bahrain, Kuwait)',
        validityClause: 'Certificate must confirm minimum 2 years continuous parent employment in the Gulf country.',
      },
      {
        documentName: 'Proof of Parent NRI / OCI / PIO Status',
        category: 'Quota / Domicile',
        requirementRule: 'Valid OCI/PIO card or parent NRI status certificate issued by the Indian Mission abroad.',
        issuingAuthority: 'Ministry of External Affairs / Indian Diplomatic Mission',
      },
    ],
    predictorConfig: {
      examCode: 'JEE-Main',
      stream: 'Engineering',
      defaultQuota: 'DASA/CIWG',
      description: 'Predict NIT Trichy, NIT Surathkal, NIT Warangal, and IIIT seats under DASA & CIWG quotas by JEE Main rank.',
    },
  },
};

export class CfCounsellingHubService {
  /**
   * Retrieves full counselling hub information by system slug, with live calendar events.
   */
  async getHubBySlug(slug: string): Promise<any | null> {
    const normSlug = slug.toLowerCase().trim();
    const config = COUNSELLING_HUBS[normSlug];
    if (!config) return null;

    // Dynamically retrieve upcoming/live counselling events from cf_counselling_events
    const examFilter = config.predictorConfig?.examCode || config.shortName;
    const events = await CfCounsellingEvent.findAll({
      where: {
        examCode: { [Op.iLike]: `%${examFilter}%` },
      },
      order: [['startsAt', 'ASC']],
      limit: 20,
    }).catch(() => []);

    const mappedChecklist = config.documentChecklist.map((d) => ({
      ...d,
      name: d.documentName,
      validityCaveat: d.validityClause || d.requirementRule,
      mandatory: d.category === 'Mandatory for All',
    }));

    return {
      ...config,
      authority: config.shortName.includes('JoSAA') ? 'JoSAA / CSAB' : config.governingAuthority || config.shortName,
      authorityFullName: config.governingAuthority,
      supportedPrograms: [config.stream],
      documentChecklist: mappedChecklist,
      events: events.map((e) => ({
        id: e.id,
        eventName: `${e.examCode} Round ${e.round ?? 1} ${e.eventType}`,
        eventDate: e.startsAt ? String(e.startsAt) : '',
        eventEndDate: e.endsAt ? String(e.endsAt) : undefined,
        startDate: e.startsAt,
        endDate: e.endsAt,
        roundNumber: e.round,
        round: e.round,
        eventType: e.eventType,
        status: e.endsAt && new Date(e.endsAt) < new Date() ? 'completed' : 'active',
        sourceUrl: e.url,
      })),
      predictorPreset: {
        exam: config.predictorConfig.examCode,
        counselling: config.slug,
        label: `Predict for ${config.shortName}`,
      },
    };
  }

  /**
   * Lists all available counselling hubs with summary statistics.
   */
  async listAllHubs(): Promise<Array<Omit<CounsellingHubData, 'documentChecklist' | 'events'> & { checklistCount: number; authority: string }>> {
    return Object.values(COUNSELLING_HUBS).map((h) => ({
      slug: h.slug,
      name: h.name,
      shortName: h.shortName,
      authority: h.governingAuthority || h.shortName,
      governingAuthority: h.governingAuthority,
      examCodes: h.examCodes,
      stream: h.stream,
      officialPortalUrl: h.officialPortalUrl,
      informationBrochureUrl: h.informationBrochureUrl,
      helpdeskEmail: h.helpdeskEmail,
      helpdeskPhone: h.helpdeskPhone,
      description: h.description,
      predictorConfig: h.predictorConfig,
      checklistCount: h.documentChecklist.length,
    }));
  }

  async getAllHubs() {
    return this.listAllHubs();
  }
}

export const cfCounsellingHubService = new CfCounsellingHubService();
