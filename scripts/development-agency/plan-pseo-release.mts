import { agencyReleaseCandidates } from '../../content/development-agency/publishing-releases';
import { agencyHub, legacyAgencyPages } from '../../lib/development-agency/catalog';
import { agencyHref } from '../../lib/development-agency/types';
import { decidePseoReleases } from '../../lib/seo-quality-gate';

const asOf = process.argv[2] ? new Date(process.argv[2]) : new Date();
const releases = decidePseoReleases([agencyHub, ...legacyAgencyPages], agencyReleaseCandidates, asOf);
console.log(JSON.stringify({
  asOf: asOf.toISOString(),
  legacyPages: legacyAgencyPages.length,
  entries: releases.map(({ page, status, reasons }) => ({
    path: agencyHref(page), status, phase: page.release.phase,
    publishAt: page.release.publishedAt, reasons,
  })),
}, null, 2));
