# F08 dependency remediation — 2026-12-04

Baseline: `2ad40c07d2f0dd36b0803d36346b54aa9c5a46dd`. Scope is dependency security and the compatibility changes needed to retain the existing static export. No claim is made about search ranking, indexing, or production deployment from this dependency work.

## Framework decision and primary evidence

The [official Next.js support policy](https://nextjs.org/support-policy), checked on 2026-12-04, lists Next 14 as unsupported and Next 15 as Maintenance LTS, with security releases extended through **2027-01-31**. Next 16 is Active LTS. We chose the latest 15.5 maintenance patch, `15.5.29`, to minimize the migration needed for the current static site. A move to a supported successor must be planned before that maintenance window ends.

The [official Next 15 App Router upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-15) requires React/React DOM 19 and documents asynchronous route `params`. Consequently React/DOM are `19.3.1` and all 19 dynamic route modules await `params` in their metadata and page functions. The existing sitemap route already declares `dynamic = 'force-static'`; it was preserved without editing. `output: 'export'`, trailing slashes, static params, all metadata values, route bodies and forms were retained.

The [official npm registry](https://registry.npmjs.org/) versions, engines, peers and integrity values are captured in `registry-evidence-2026-12-04.json`, with exact per-version registry URLs. These checks identified Next 15.5.29, React/DOM 19.3.1, Netlify CLI 27.23.0, PostCSS 8.5.34, React Router DOM 7.18.7, autoprefixer 10.7.1, tsx 4.23.15 and node-html-parser 9.0.10. React types were aligned to 19.3.3/19.3.0. TypeScript 5.9.3 and Tailwind 3.4.19 were retained within their existing majors.

Next 15.5.29 pins PostCSS 8.4.31. A scoped npm override, `next.postcss: $postcss`, replaces that package with the direct patched PostCSS 8.5.34 while retaining PostCSS major 8. Package lock resolution also refreshed compatible transitive dependency versions. No legacy peer-dependency or force-install bypass was used.

## Audit result and remaining upstream risk

The initial complete audit recorded 70 affected dependency nodes: critical 8, high 38, moderate 24. The updated lockfile audit records **12 affected nodes: critical 0, high 1, moderate 11**. The production dependency audit (`npm audit --omit=dev --json`) records **0 affected nodes**, exit code 0. Full JSON responses are retained alongside this document. Node counts include packages affected through their dependencies; they are not counts of demonstrated exploits on the deployed website.

The remaining full-audit findings are under the latest Netlify CLI and its build/Functions/edge tooling. The high finding is `tar` 7, required by `@netlify/edge-bundler` and `@mapbox/node-pre-gyp`. The remaining moderate nodes trace to `minimatch` and `glob`, with Netlify packages also marked affected through their dependencies. The audit suggests a Netlify CLI downgrade to 13.0.0 for some findings; this was not applied because it is a broad downgrade of deployment tooling.

A forced transitive major override was not applied. The upstream [tar changelog](https://github.com/isaacs/node-tar/blob/main/CHANGELOG.md) documents that tar 8 removes callbacks, Node streams and the `sync` option, and requires Node 22. These API changes conflict with assumptions that may exist in consumers requesting tar 7. The upstream [minimatch changelog](https://github.com/isaacs/minimatch/blob/main/changelog.md) similarly documents removal of `makeRe`, AST and other APIs in major 11. A successful lock resolution alone would not validate those consumers. Remediation of these CLI-only findings requires an upstream compatible update or an independently tested isolation/replacement of the deployment tool; it remains open and is not marked complete.

The deployed site is static export. No Next server, Server Actions endpoint, image optimizer, or Netlify Functions service is introduced by this change. Build/development tools still warrant their own security controls. The upgraded Netlify CLI requires **Node >=22.13.0**; the local verified toolchain is Node 24.16.0/npm 11.13.0. The deployment build Node version must also meet that requirement.

## Validation completed and pending

Completed without installing node_modules: package-lock-only install/update succeeded; both audit responses were saved; `git diff --check` passed. `route-compatibility-evidence-2026-12-04.json` verifies all 19 route modules exactly match the baseline after only Promise typing, async signatures and await bindings. The two existing route-render test files were adapted to await server components and pass Promise params, keeping their assertions.

After the parent completed a fresh isolated `npm ci --ignore-scripts`, `npm run typecheck` passed (exit 0). The two migrated source-render test files passed **7/7 tests**, retaining their metadata, canonical, initial HTML, schema and inquiry-form assertions. Actual ESM imports and a minimal CSS/JavaScript minification smoke passed for both bundled modules used by `copy-home-assets.mjs`: `next/dist/compiled/cssnano-simple/index.js` with patched PostCSS 8.5.34, and `next/dist/compiled/terser/bundle.min.js`. No further compatibility changes were required. Old shared dependency Junctions were not modified.

The complete test suite, full static build, all SEO/GEO/form/sitemap gates, exported output regression checks and deployment **remain pending at this handoff**, with the full build planned in remote CI. Before deployment, verify the development-agency XML output, canonical/index directives, sitemap URL coverage, preserved content and pricing, and form markup through the existing build checks. This record must be supplemented with actual full-build/test/deploy results; source compatibility and clean production audit alone do not establish release readiness.
