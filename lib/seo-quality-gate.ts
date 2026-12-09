import type { PseoPhase, PseoStatus } from '@/types/pseo';
import { AGENCY_DOMAIN, assertAgencyPages, type AgencyPage } from './development-agency/types';

export type PseoCandidate = AgencyPage & { release: NonNullable<AgencyPage['release']> };
export type PseoDecision = { page: PseoCandidate; status: PseoStatus; reasons: string[] };

const clean = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const identity = ['slug', 'primaryKeyword', 'title', 'h1', 'searchIntent'] as const;
const phaseLimit: Record<PseoPhase, number> = { seed: 30, expansion: 170, scale: Infinity };
const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const calendarDate = /^\d{4}-\d{2}-\d{2}$/;

function validDay(value: string) {
  if (!calendarDate.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isWebsiteArtifact(value: string) {
  try {
    const url = new URL(value);
    return url.origin === AGENCY_DOMAIN && url.pathname !== '/' && !url.username && !url.password;
  } catch { return false; }
}

function contentUnits(page: AgencyPage) {
  return [...page.sections.flatMap(section => section.fields.flatMap(field => page[field] ?? [])),
    ...page.faq.map(entry => entry.answer)].map(clean).filter(text => text.length >= 28);
}

export function decidePseoReleases(legacy: readonly AgencyPage[], candidates: readonly PseoCandidate[], asOf: Date): PseoDecision[] {
  if (!Number.isFinite(asOf.getTime())) throw new Error('Invalid pSEO build clock');
  const buildDay = new Date(asOf.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
  const existing = new Map(identity.map(key => [key, new Set(legacy.map(page => clean(page[key])))]));
  const knownContent = new Set(legacy.flatMap(contentUnits));
  const usage = new Map<string, number>();
  return candidates.map(page => {
    if (!/^[a-z0-9가-힣-]+(?:\/[a-z0-9가-힣-]+)+$/.test(page.slug)) {
      throw new Error(`Invalid pSEO slug: ${page.slug}`);
    }
    for (const key of identity) {
      const value = clean(page[key]);
      const seen = existing.get(key)!;
      if (value && seen.has(value)) throw new Error(`Duplicate pSEO ${key}: ${page.slug}`);
      seen.add(value);
    }
    const { release } = page;
    const reasons: string[] = [];
    const scheduled = new Date(release.publishedAt);
    const dateValid = timestamp.test(release.publishedAt) && validDay(release.publishedAt.slice(0, 10)) && Number.isFinite(scheduled.getTime());
    if (!dateValid) reasons.push('invalid-publication-time');
    if (!validDay(release.reviewedAt) || !validDay(page.updatedAt)
        || page.updatedAt > release.reviewedAt || release.reviewedAt > buildDay) reasons.push('invalid-editorial-dates');
    if (!release.parentHubSlug || !page.slug.startsWith(release.parentHubSlug + '/')) reasons.push('invalid-parent-hub');
    try { assertAgencyPages([page]); } catch { reasons.push('incomplete-agency-content'); }
    if (!identity.every(key => page[key].trim()) || !page.summary.trim()) reasons.push('missing-intent-or-summary');
    const rows = page.acceptanceExamples?.rows ?? [];
    if (rows.length < 3 || new Set(rows.map(row => clean(row.scenario))).size !== rows.length
        || rows.some(row => !row.scenario.trim() || !row.input.trim() || !row.expected.trim())) reasons.push('missing-acceptance-data');
    if (new Set(page.faq.map(entry => clean(entry.question))).size < 3
        || page.faq.some(entry => !entry.question.trim() || !entry.answer.trim())) reasons.push('insufficient-distinct-faq');
    if (!release.proofUrls.length || !release.proofUrls.every(url => isWebsiteArtifact(url) && page.evidenceSources.some(source => source.url === url))) {
      reasons.push('missing-linked-first-party-proof');
    }
    if (new Set(release.checklist.map(clean).filter(Boolean)).size < 3) reasons.push('missing-specific-checklist');
    const units = contentUnits(page);
    const distinct = new Set(units.filter(unit => !knownContent.has(unit)));
    if (!units.length || distinct.size / units.length < 0.65) reasons.push('repeated-content');
    for (const unit of units) knownContent.add(unit);

    if (release.approved && dateValid) {
      // Count all approved slots, including future dates, so adding a row never unpublishes an earlier one.
      if (!Object.hasOwn(phaseLimit, release.phase)) throw new Error(`Unknown pSEO phase: ${page.slug}`);
      const keys: string[] = [release.phase];
      const kst = new Date(scheduled.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
      if (release.phase === 'scale') keys.push('scale:' + kst);
      if (release.phase === 'expansion') {
        const monday = new Date(kst + 'T00:00:00Z');
        monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
        keys.push('week:' + monday.toISOString().slice(0, 10));
      }
      for (const key of keys) {
        const used = (usage.get(key) ?? 0) + 1;
        usage.set(key, used);
        const limit = key.startsWith('scale:') ? 25 : key.startsWith('week:') ? 80 : phaseLimit[release.phase];
        if (used > limit) {
          throw new Error(`pSEO release capacity exceeded for ${key}`);
        }
      }
    }
    const status = !release.approved ? 'pending-review'
      : dateValid && scheduled > asOf ? 'scheduled'
        : reasons.length ? 'noindex' : 'published';
    return { page, status, reasons };
  });
}
