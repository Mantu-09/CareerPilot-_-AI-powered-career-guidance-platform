import publication from '../data/college-publication.json' with { type: 'json' };

// Each entry is an approved, dated public profile. The admissions fact and its
// official source are rendered verbatim on the page before it can be advertised.
export function publishedCollege(slug, enabled) {
  if (!enabled) return undefined;
  return publication.profiles.find(profile => {
    const fields = [profile.name, profile.directoryId, profile.location, profile.admissionFact, profile.sourceUrl, profile.verifiedOn];
    return profile.slug === slug && fields.filter(Boolean).length >= publication.minimumVerifiedFields
      && profile.name && profile.directoryId && profile.location && profile.admissionFact
      && /^https:\/\//.test(profile.sourceUrl) && /^\d{4}-\d{2}-\d{2}$/.test(profile.verifiedOn);
  });
}

