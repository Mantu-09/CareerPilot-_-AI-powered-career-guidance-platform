/**
 * CounsellingHubPage.tsx — Phase 11 Actionability & Verified Voices
 *
 * Dedicated counselling authority hub pages for:
 * - JoSAA (IITs, NITs, IIITs, GFTIs)
 * - NEET UG (MCC AIQ + State Quotas)
 * - MHT-CET (Maharashtra Engineering CAP)
 * - KCET (Karnataka Examination Authority)
 * - TNEA (Tamil Nadu Engineering Admissions)
 * - WBJEE (West Bengal Joint Entrance Examinations)
 * - UPTAC (Uttar Pradesh Technical Admissions)
 * - CLAT (Consortium of National Law Universities)
 * - DU CSAS (Delhi University Common Seat Allocation System)
 *
 * Provides:
 * - Verified official portal links & helplines
 * - Statutory document checklist with category filters and legal validity rules
 * - Live events calendar from cf_counselling_events
 * - One-tap predictor entry point
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getCounsellingHubs,
  getCounsellingHubBySystem,
} from '../services/collegeFinderApi';

interface DocumentItem {
  name: string;
  category: string;
  mandatory: boolean;
  notes?: string;
  validityCaveat?: string;
}

interface HubDetail {
  slug: string;
  name: string;
  authority: string;
  authorityFullName: string;
  officialPortalUrl: string;
  admissionsPortalUrl?: string;
  helplineEmail?: string;
  helplinePhone?: string;
  category: 'central_engineering' | 'central_medical' | 'state_engineering' | 'law' | 'central_university';
  supportedPrograms: string[];
  documentChecklist: DocumentItem[];
  events: Array<{
    id: string;
    roundNumber?: number;
    eventName: string;
    eventDate: string;
    eventEndDate?: string;
    status: string;
    sourceUrl?: string;
  }>;
  predictorPreset?: {
    exam: string;
    counselling: string;
    label: string;
  };
}

export interface CounsellingDirectoryHub {
  slug: string;
  name: string;
  authority: string;
  authorityFullName: string;
  officialPortalUrl: string;
  supportedPrograms: string[];
  [key: string]: any;
}

export const STATIC_COUNSELLING_HUBS: CounsellingDirectoryHub[] = [
  {
    slug: 'josaa',
    name: 'Joint Seat Allocation Authority (JoSAA)',
    authority: 'Ministry of Education & JoSAA Board',
    authorityFullName: 'Ministry of Education & JoSAA Board',
    officialPortalUrl: 'https://josaa.nic.in',
    supportedPrograms: ['B.Tech', 'B.E.', 'B.Arch', 'Dual Degree'],
  },
  {
    slug: 'neet',
    name: 'Medical Counselling Committee (MCC NEET UG)',
    authority: 'Directorate General of Health Services (DGHS), MoHFW',
    authorityFullName: 'Directorate General of Health Services (DGHS), MoHFW',
    officialPortalUrl: 'https://mcc.nic.in',
    supportedPrograms: ['MBBS', 'BDS', 'B.Sc Nursing'],
  },
  {
    slug: 'mht-cet',
    name: 'Maharashtra State CET Cell (Engineering & Pharmacy CAP)',
    authority: 'State Common Entrance Test Cell, Maharashtra',
    authorityFullName: 'State Common Entrance Test Cell, Maharashtra',
    officialPortalUrl: 'https://cetcell.mahacet.org',
    supportedPrograms: ['B.E./B.Tech', 'B.Pharm', 'MBA/MMS'],
  },
  {
    slug: 'kcet',
    name: 'Karnataka Examinations Authority (KCET Engineering)',
    authority: 'Karnataka Examinations Authority (KEA)',
    authorityFullName: 'Karnataka Examinations Authority (KEA)',
    officialPortalUrl: 'https://cetonline.karnataka.gov.in/kea/',
    supportedPrograms: ['B.E./B.Tech', 'B.Arch', 'Agriculture & Allied'],
  },
  {
    slug: 'tnea',
    name: 'Tamil Nadu Engineering Admissions (TNEA)',
    authority: 'Directorate of Technical Education (DoTE), Tamil Nadu',
    authorityFullName: 'Directorate of Technical Education (DoTE), Tamil Nadu',
    officialPortalUrl: 'https://www.tneaonline.org',
    supportedPrograms: ['B.E./B.Tech', 'B.Arch'],
  },
  {
    slug: 'wbjee',
    name: 'West Bengal Joint Entrance Examinations Board (WBJEE)',
    authority: 'WBJEEB, West Bengal',
    authorityFullName: 'WBJEEB, West Bengal',
    officialPortalUrl: 'https://wbjeeb.nic.in',
    supportedPrograms: ['B.E./B.Tech', 'B.Pharm', 'B.Arch'],
  },
  {
    slug: 'uptac',
    name: 'Uttar Pradesh Technical Admission Counselling (UPTAC)',
    authority: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    authorityFullName: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    officialPortalUrl: 'https://uptac.admissions.nic.in',
    supportedPrograms: ['B.Tech', 'B.Arch', 'B.Pharm', 'MBA/MCA'],
  },
  {
    slug: 'clat',
    name: 'Consortium of National Law Universities (CLAT)',
    authority: 'Consortium of NLUs',
    authorityFullName: 'Consortium of NLUs',
    officialPortalUrl: 'https://consortiumofnlus.ac.in',
    supportedPrograms: ['5-Year Integrated LL.B.', 'LL.M.'],
  },
  {
    slug: 'du-csas',
    name: 'University of Delhi Common Seat Allocation System (DU CSAS)',
    authority: 'University of Delhi',
    authorityFullName: 'University of Delhi',
    officialPortalUrl: 'https://admission.uod.ac.in',
    supportedPrograms: ['B.A.', 'B.Com', 'B.Sc', 'BMS/BBA'],
  },
  {
    slug: 'dasa-ciwg',
    name: 'Direct Admission of Students Abroad (DASA & CIWG Scheme)',
    authority: 'Ministry of Education & DASA Coordination Board',
    authorityFullName: 'Ministry of Education & DASA Coordination Board',
    officialPortalUrl: 'https://dasanit.org',
    supportedPrograms: ['B.Tech', 'B.Arch (NITs, IIITs, SPA)'],
  },
];

/**
 * Merges live API hubs onto canonical static hubs in deterministic slot order,
 * preserving display metadata (authorityFullName, supportedPrograms) so async
 * hydration never reorders cards or collapses card heights (CLS prevention).
 */
export function mergeCounsellingHubs(
  staticHubs: CounsellingDirectoryHub[],
  liveHubs: Array<Record<string, any>>
): CounsellingDirectoryHub[] {
  if (!Array.isArray(liveHubs) || liveHubs.length === 0) {
    return staticHubs;
  }

  const liveBySlug = new Map<string, Record<string, any>>();
  for (const item of liveHubs) {
    if (item && typeof item.slug === 'string') {
      liveBySlug.set(item.slug, item);
    }
  }

  const seenSlugs = new Set<string>();
  const merged = staticHubs.map((base) => {
    seenSlugs.add(base.slug);
    const live = liveBySlug.get(base.slug);
    if (!live) return base;
    return {
      ...base,
      ...live,
      authority: live.authority || live.governingAuthority || base.authority,
      authorityFullName: live.authorityFullName || live.governingAuthority || base.authorityFullName,
      supportedPrograms:
        Array.isArray(live.supportedPrograms) && live.supportedPrograms.length > 0
          ? live.supportedPrograms
          : base.supportedPrograms,
    };
  });

  // Append any new backend-only hubs at the bottom so top slots never shift
  for (const live of liveHubs) {
    if (!live || typeof live.slug !== 'string' || seenSlugs.has(live.slug)) continue;
    merged.push({
      slug: live.slug,
      name: live.name || live.slug,
      authority: live.authority || live.governingAuthority || live.shortName || '',
      authorityFullName: live.authorityFullName || live.governingAuthority || '',
      officialPortalUrl: live.officialPortalUrl || '',
      supportedPrograms:
        Array.isArray(live.supportedPrograms) && live.supportedPrograms.length > 0
          ? live.supportedPrograms
          : Array.isArray(live.examCodes) && live.examCodes.length > 0
            ? live.examCodes
            : [live.stream].filter(Boolean),
      ...live,
    });
  }

  return merged;
}

export const CounsellingHubPage: React.FC = () => {
  const { system } = useParams<{ system?: string }>();
  const navigate = useNavigate();

  const [allHubs, setAllHubs] = useState<CounsellingDirectoryHub[]>(STATIC_COUNSELLING_HUBS);
  const [hub, setHub] = useState<HubDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(system));
  const [error, setError] = useState<string | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  useEffect(() => {
    let isMounted = true;
    setError(null);

    if (!system) {
      setLoading(false);
      // Merge live hubs into static directory slots so card positions and heights stay invariant
      getCounsellingHubs()
        .then((data) => {
          if (isMounted && Array.isArray(data) && data.length > 0) {
            setAllHubs((prev) => mergeCounsellingHubs(prev, data));
          }
        })
        .catch(() => {
          // Keep STATIC_COUNSELLING_HUBS fallback cleanly
        });
    } else {
      setLoading(true);
      // Load specific hub detail
      getCounsellingHubBySystem(system)
        .then((data) => {
          if (isMounted) {
            if (!data) {
              setError(`Counselling hub "${system}" not found`);
            } else {
              setHub(data);
            }
            setLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err.message || 'Failed to load counselling hub');
            setLoading(false);
          }
        });
    }

    return () => {
      isMounted = false;
    };
  }, [system]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto p-12 text-center bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent mb-3"></div>
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
            Loading official counselling hub data...
          </p>
        </div>
      </div>
    );
  }

  // ── HUB DIRECTORY VIEW ────────────────────────────────────────────────────────
  if (!system) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
              Official Counselling Portals & Documentation
            </span>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Counselling Action Hubs
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Official counselling portals, statutory document checklists, and timelines across central and state admission authorities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allHubs.map((h) => (
              <div
                key={h.slug}
                onClick={() => navigate(`/colleges/counselling/${h.slug}`)}
                className="cursor-pointer p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm transition-all hover:shadow-md flex flex-col justify-between min-h-[268px]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 min-h-[2rem]">
                    <span className="text-2xl shrink-0">🏛️</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 truncate max-w-[75%]" title={h.authority}>
                      {h.authority}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2 min-h-[3rem]">
                      {h.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 min-h-[2rem]">
                      {h.authorityFullName}
                    </p>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 min-h-[2rem]">
                    <span className="font-semibold">Programs:</span>{' '}
                    {h.supportedPrograms?.join(', ')}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>View Checklist & Events</span>
                  <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── API-UNAVAILABLE / HUB ERROR VIEW ─────────────────────────────────────────
  if (error || !hub) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4 sm:px-6">
        <div className="max-w-xl mx-auto p-8 bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Counselling Schedule Temporarily Unavailable
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Live round dates and checklist records for this counselling portal could not be fetched from our backend API right now. Browse the official authority links on our directory or confirm directly with the conducting portal.
          </p>
          <button
            onClick={() => navigate('/colleges/counselling')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
          >
            ← View Official Counselling Portals
          </button>
        </div>
      </div>
    );
  }

  // Filter documents by category
  const categories = ['all', ...Array.from(new Set(hub.documentChecklist.map((d) => d.category)))];
  const filteredDocs =
    selectedCategoryFilter === 'all'
      ? hub.documentChecklist
      : hub.documentChecklist.filter((d) => d.category === selectedCategoryFilter);

  // ── SPECIFIC HUB DETAIL VIEW ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/colleges" className="hover:text-indigo-600">
            Colleges
          </Link>
          <span>/</span>
          <Link to="/colleges/counselling" className="hover:text-indigo-600">
            Counselling Hubs
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-semibold">{hub.name}</span>
        </div>

        {/* Hero Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  {hub.authority}
                </span>
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  ✓ Official Authority
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{hub.name}</h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {hub.authorityFullName}
              </p>
            </div>

            {/* Predictor CTA Button */}
            {hub.predictorPreset && (
              <div className="flex-shrink-0">
                <button
                  onClick={() =>
                    navigate(
                      `/colleges/predict?exam=${encodeURIComponent(
                        hub.predictorPreset?.exam || ''
                      )}&counselling=${encodeURIComponent(hub.predictorPreset?.counselling || '')}`
                    )
                  }
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <span>🎯</span>
                  <span>{hub.predictorPreset.label}</span>
                </button>
              </div>
            )}
          </div>

          {/* Official Portals & Contact Links */}
          <div className="pt-4 border-t border-slate-700/80 flex flex-wrap gap-4 text-xs">
            <a
              href={hub.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
            >
              <span>🌐 Official Portal</span>
              <span>↗</span>
            </a>

            {hub.admissionsPortalUrl && (
              <a
                href={hub.admissionsPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
              >
                <span>📝 Online Counselling Portal</span>
                <span>↗</span>
              </a>
            )}

            {hub.helplineEmail && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-slate-300">
                <span>✉️ {hub.helplineEmail}</span>
              </span>
            )}

            {hub.helplinePhone && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-slate-300">
                <span>📞 {hub.helplinePhone}</span>
              </span>
            )}
          </div>
        </div>

        {/* ── 1. Statutory Document Checklist ─────────────────────────────────── */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700/60">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>📑</span>
                <span>Statutory Document Verification Checklist</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Required originals and self-attested photocopies during reporting and document verification.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                    selectedCategoryFilter === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDocs.map((doc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/40 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {doc.name}
                    </h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex-shrink-0 ${
                        doc.mandatory
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {doc.mandatory ? 'Mandatory' : 'Conditional'}
                    </span>
                  </div>

                  {doc.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {doc.notes}
                    </p>
                  )}
                </div>

                {doc.validityCaveat && (
                  <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                    <span>⚠️</span>
                    <span>
                      <strong>Legal Validity Clause:</strong> {doc.validityCaveat}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── 2. Live Calendar & Events ───────────────────────────────────────── */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-700/60">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>🗓️</span>
              <span>Official Counselling Schedule & Timeline</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live updates synced with official notifications and seat allocation announcements.
            </p>
          </div>

          {hub.events.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Official Schedule Awaiting Publication
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                The admission authority has not yet published the round-wise calendar for the upcoming cycle.
              </p>
            </div>
          ) : (
            <div className="relative border-l-2 border-indigo-200 dark:border-indigo-800 ml-4 pl-6 space-y-6">
              {hub.events.map((ev) => (
                <div key={ev.id} className="relative space-y-1">
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white dark:border-slate-900"></div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {ev.eventName}
                    </h4>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {new Date(ev.eventDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      {ev.eventEndDate &&
                        ` – ${new Date(ev.eventEndDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}`}
                    </span>
                  </div>

                  {ev.roundNumber && (
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Round {ev.roundNumber}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
export default CounsellingHubPage;
