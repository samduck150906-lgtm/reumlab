import test from 'node:test';
import assert from 'node:assert/strict';
import { agencyReleaseCandidates } from '../../content/development-agency/publishing-releases';
import { decidePseoReleases } from '../../lib/seo-quality-gate';

const [page] = agencyReleaseCandidates;
const before = new Date('2026-12-09T08:59:59+09:00');
const due = new Date('2026-12-09T09:00:00+09:00');

test('pSEO release uses an exact timezone-aware publication boundary', () => {
  assert.equal(decidePseoReleases([], [page], before)[0].status, 'scheduled');
  assert.equal(decidePseoReleases([], [page], due)[0].status, 'published');
  const unreleased = { ...page, release: { ...page.release, approved: false } };
  assert.equal(decidePseoReleases([], [unreleased], due)[0].status, 'pending-review');
  const revised = { ...page, updatedAt: '2026-12-10', release: { ...page.release, reviewedAt: '2026-12-11' } };
  assert.equal(decidePseoReleases([], [revised], new Date('2026-12-11T12:00:00+09:00'))[0].status, 'published');
});

test('an approved but insufficient article receives the noindex decision', () => {
  const incomplete = { ...page, evidenceSources: [], acceptanceExamples: undefined };
  const decision = decidePseoReleases([], [incomplete], due)[0];
  assert.equal(decision.status, 'noindex');
  assert.ok(decision.reasons.includes('missing-linked-first-party-proof'));
  assert.ok(decision.reasons.includes('missing-acceptance-data'));
});

test('title collisions fail the build and substantially copied content stays out of the sitemap', () => {
  const newIdentity = { ...page, slug: 'website/second-qa', primaryKeyword: 'second qa',
    title: 'second qa title', h1: 'second qa heading', searchIntent: 'second qa intent' };
  assert.throws(() => decidePseoReleases([page], [{ ...newIdentity, title: page.title }], due), /Duplicate pSEO title/);
  const decision = decidePseoReleases([page], [newIdentity], due)[0];
  assert.equal(decision.status, 'noindex');
  assert.ok(decision.reasons.includes('repeated-content'));
});

test('a scale batch exceeding 25 approvals on the same Korean calendar day fails closed', () => {
  const batch = Array.from({ length: 26 }, (_, index) => ({
    ...page,
    slug: 'website/batch-' + index, primaryKeyword: 'keyword ' + index, title: 'title ' + index,
    h1: 'heading ' + index, searchIntent: 'intent ' + index,
    release: { ...page.release, phase: 'scale' as const },
  }));
  assert.throws(() => decidePseoReleases([], batch, before), /capacity exceeded for scale:2026-12-09/);
});
