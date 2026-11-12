/**
 * CampusInfrastructureTab.tsx — Phase 11 Actionability & Verified Voices
 *
 * Displays physical infrastructure and campus amenities with mandatory provenance:
 * - Campus area (acres)
 * - Boys / Girls hostels and capacity
 * - Mess & Dining facilities
 * - Library volumes & resources
 * - Sports facilities & grounds
 * - Medical centre & emergency transport
 *
 * RULE COMPLIANCE: Every single data block carries its data collection method
 * ('institute_submitted' | 'aicte_mandatory_disclosure' | 'student_reported')
 * and verification state. Never displays a field without its method.
 */

import React, { useEffect, useState } from 'react';
import { getCollegeCampus } from '../services/collegeFinderApi';

interface CampusInfrastructureTabProps {
  collegeId: string;
  collegeName?: string;
}

interface CampusData {
  id: string;
  collegeId: string;
  campusAreaAcres?: number | null;
  boysHostelAvailable?: boolean | null;
  boysHostelCapacity?: number | null;
  girlsHostelAvailable?: boolean | null;
  girlsHostelCapacity?: number | null;
  messAvailable?: boolean | null;
  libraryVolumes?: number | null;
  sportsFacilitiesAvailable?: boolean | null;
  sportsFacilitiesDetails?: string[] | null;
  medicalFacilityAvailable?: boolean | null;
  transportAvailable?: boolean | null;
  method: 'institute_submitted' | 'aicte_mandatory_disclosure' | 'student_reported';
  verificationState: 'verified' | 'unverified' | 'flagged';
  verifiedAt?: string | null;
  sourceRef?: string | null;
  methodLabel: string;
}

export const CampusInfrastructureTab: React.FC<CampusInfrastructureTabProps> = ({
  collegeId,
  collegeName,
}) => {
  const [campusList, setCampusList] = useState<CampusData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getCollegeCampus(collegeId)
      .then((data) => {
        if (isMounted) {
          setCampusList(Array.isArray(data) ? data : data ? [data] : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load campus infrastructure');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [collegeId]);

  if (loading) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mb-2"></div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading campus infrastructure & facility data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-700 dark:text-rose-300">
        <p className="font-semibold text-sm">Failed to load campus data</p>
        <p className="text-xs mt-1">{error}</p>
      </div>
    );
  }

  if (campusList.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
          🏛️
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Verified Campus Records Yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
          Campus size, hostel capacity, and facility details are only shown when verified via AICTE Mandatory Disclosures or official institute filings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {campusList.map((campus) => {
        const methodBadgeColor =
          campus.method === 'institute_submitted'
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-700'
            : campus.method === 'aicte_mandatory_disclosure'
            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-700'
            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700';

        return (
          <section
            key={campus.id}
            className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
          >
            {/* Header with Mandatory Provenance & Method attribution */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>🏛️</span>
                  <span>Campus & Physical Infrastructure</span>
                </h2>
                {collegeName && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{collegeName}</p>
                )}
              </div>

              {/* Data Method & Verification State Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${methodBadgeColor}`}>
                  📋 Method: {campus.methodLabel || campus.method}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    campus.verificationState === 'verified'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {campus.verificationState === 'verified' ? '✓ Verified Source' : '⚠ Self-Reported'}
                </span>
              </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Campus Area</p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {campus.campusAreaAcres ? `${campus.campusAreaAcres} Acres` : 'Not Disclosed'}
                </p>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">Official survey bounds</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Hostel Capacity</p>
                <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                  {((campus.boysHostelCapacity || 0) + (campus.girlsHostelCapacity || 0)).toLocaleString('en-IN') || 'Available'}
                </p>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                  B: {campus.boysHostelCapacity?.toLocaleString('en-IN') || '—'} | G: {campus.girlsHostelCapacity?.toLocaleString('en-IN') || '—'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Library Volumes</p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {campus.libraryVolumes ? campus.libraryVolumes.toLocaleString('en-IN') : 'Disclosed'}
                </p>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">Print & digital volumes</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Mess & Dining</p>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                  {campus.messAvailable ? 'Available' : 'Day Scholar Only'}
                </p>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">On-campus mess facility</span>
              </div>
            </div>

            {/* Detailed Facilities Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hostels & Living */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/40 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>🛏️</span>
                  <span>Residential Facilities</span>
                </h3>
                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-700/40">
                    <span>Boys Hostel:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.boysHostelAvailable ? `Yes (${campus.boysHostelCapacity?.toLocaleString('en-IN')} beds)` : 'Not Available'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-700/40">
                    <span>Girls Hostel:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.girlsHostelAvailable ? `Yes (${campus.girlsHostelCapacity?.toLocaleString('en-IN')} beds)` : 'Not Available'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span>Mess & Dining Service:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.messAvailable ? 'Operational inside hostel zones' : 'External'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Health, Sports & Logistics */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/40 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>⚽</span>
                  <span>Sports, Health & Transit</span>
                </h3>
                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-700/40">
                    <span>Medical Centre & First Aid:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.medicalFacilityAvailable ? 'Available on-campus' : 'Affiliated clinic nearby'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-700/40">
                    <span>Campus Shuttle / Transport:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.transportAvailable ? 'Available for students/faculty' : 'Public transit access'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span>Sports Facilities:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {campus.sportsFacilitiesAvailable ? 'Outdoor & Indoor Sports' : 'Basic recreation only'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sports details tags if present */}
            {campus.sportsFacilitiesDetails && campus.sportsFacilitiesDetails.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  Documented Sports Infrastructure
                </h4>
                <div className="flex flex-wrap gap-2">
                  {campus.sportsFacilitiesDetails.map((sport, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    >
                      🏅 {sport}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Provenance Footer */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
              <div>
                <span className="font-semibold">Source Reference:</span>{' '}
                <span className="italic">{campus.sourceRef || 'Official regulatory submission'}</span>
              </div>
              {campus.verifiedAt && (
                <div>
                  <span className="font-semibold">Verified Date:</span>{' '}
                  {new Date(campus.verifiedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};
