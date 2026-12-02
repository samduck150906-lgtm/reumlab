import repaired from '../content/search-description-repairs.json';

/** Individually edited summaries for observed Bing issue URLs. No length-based mass rewrite. */
export const SEARCH_DESCRIPTION_REPAIRS: Readonly<Record<string, string>> = repaired;
export function searchDescription(path: string, fallback: string): string {
  return SEARCH_DESCRIPTION_REPAIRS[path] ?? fallback;
}
