export type PseoPhase = 'seed' | 'expansion' | 'scale';

export interface PseoRelease {
  parentHubSlug: string;
  phase: PseoPhase;
  /** First planned publication in ISO 8601 with a UTC offset. */
  publishedAt: string;
  reviewedAt: string;
  approved: boolean;
  /** Public first-party artifacts also linked in the article's source list. */
  proofUrls: readonly [string, ...string[]];
  checklist: readonly [string, string, string, ...string[]];
}

export type PseoStatus = 'published' | 'scheduled' | 'pending-review' | 'noindex';
