interface PublishedCollege {
  slug: string;
  name: string;
  directoryId: string;
  location: string;
  admissionFact: string;
  sourceUrl: string;
  verifiedOn: string;
}
export function publishedCollege(slug: string, enabled: boolean): PublishedCollege | undefined;
