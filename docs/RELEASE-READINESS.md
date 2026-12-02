# Release Readiness Checklist

## Approved launch pricing direction
- Introductory price: **USD $39 one-time** for the first 100 customers.
- Planned standard price after the introductory allocation: **USD $79 one-time**.
- These are pricing decisions, not an active offer. Do not accept payments or advertise availability until the release gates below are complete and checkout is explicitly enabled.
- No subscription is planned for the initial offer.

This checklist is the release gate for the Pro UI Kit paid product. Do not advertise the $39 purchase as available until every blocking item is verified.

## Product package
- [ ] Build and inspect a clean, versioned customer ZIP that includes only approved component source, shared utilities, required config examples, final customer license/notices, and documentation. The current ZIP builder creates a preview-only archive with a release-blocker notice, not a sale-ready product.
- [ ] Exclude the showcase application, CI workflows, internal test scripts, secrets, local environment files, and development artifacts unless intentionally included.
- [ ] Verify the 39-component customer package against its filtered export index and catalog; the internal showcase retains 40 components.
- [x] Include a quick-start guide tested from a fresh React consumer project; the CI consumer smoke tests also build the package in fresh Vite and Next.js App Router applications.
- [x] Provide a packaged component catalog with copy/paste examples and documented import paths; CI verifies the catalog is included. Confirm any additional peer-dependency notes against the final dependency set before release.
- [x] Verify the generated package installs and builds in clean Vite and Next.js consumer projects in CI.

## Licensing and legal
- [x] Owner approved the individual-developer business model: one developer per purchase, unlimited own/client/commercial end-product projects, source modification allowed, no source-kit redistribution, and no team sharing under one license. See `docs/COMMERCIAL-LICENSE-DRAFT.md`.
- [ ] Complete legal review and finalize/publish customer-facing license wording, including updates, support, refunds, governing law, warranties, and liability terms. Business-model approval is not legal approval of the contract.
- [x] Automated exact-installed-version license metadata inventory passes in CI for the clean-install dependency tree of the generated source package. It is not an inventory of files bundled in the ZIP; review the report before each release. See `scripts/check-third-party-licenses.mjs` and `docs/THIRD-PARTY-REVIEW.md`.
- [ ] Complete human review of actual license texts, required notices, and compatibility for the final archive; the automated inventory is a screening aid, not legal clearance.
- [ ] Complete human provenance and legal review of `src/components/ui/FileUpload.tsx` against the pre-existing MIT-licensed Better Design FileInput. As a conservative measure, the package generator now includes the full upstream MIT notice and the commercial-license draft has a third-party carve-out; this does not establish provenance or replace review. See `docs/SOURCE-SIMILARITY-REVIEW-ADDENDUM-2026-11-30.md` and `docs/THIRD-PARTY-NOTICES.md`.
- [ ] Complete owner source-provenance attestation and review any demo assets or copied snippets. Use `docs/SOURCE-PROVENANCE-ATTESTATION-DRAFT.md`; leave uncertain statements unchecked and obtain legal review.
- [ ] Original `FileUpload` provenance remains explicitly uncertain per owner response recorded 2026-12-01. The rewritten implementation and conservative MIT notice do not resolve the original source history; keep this as a release blocker.
- [ ] Confirm all third-party assets, icons, fonts, dependencies, and code have redistribution rights compatible with the package.
- [ ] Provide a clear final customer license file and buyer-facing license summary; current third-party notices are provisional and need human/legal review.

## Checkout
- [ ] Connect a real payment provider in test mode first.
- [ ] Verify checkout session creation is server-side and price is fixed server-side, not trusted from client input.
- [ ] Verify successful payment using provider-verified webhook signatures.
- [ ] Verify duplicate webhook events are idempotent.
- [ ] Verify failure, cancellation, and pending-payment paths.
- [ ] Do not expose secrets in client code or logs.

## Delivery
- [ ] Store the versioned product ZIP in private storage.
- [ ] Deliver only after server-verified payment.
- [ ] Use time-limited download links; do not expose the permanent storage URL.
- [ ] Make delivery retries safe and log outcomes without exposing buyer/payment secrets.
- [ ] Send buyer receipt and download instructions.

## Quality gates

Verified on current PR #176 head `b949645e0f624205f22b4b9533b76d9aa3172bd3` by GitHub Actions on 2026-12-01:
- [Lint Script Validation run `46611325157`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325157): **success**. Passed lint, TypeScript, production build, generated-package install/type-check, exact installed dependency inventory, fresh Vite and Next.js App Router consumer builds, and ZIP preview integrity/SHA-256 checks.
- [A11y Fix Validation run `46611325143`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325143): **success**. The production homepage axe artifact was inspected: **0 violations, 45 passes, 1 incomplete/manual-review item**. The workflow also completed its production browser runtime-error check and uploaded reports.
- [Component Interaction Regression run `46611325109`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325109): **success**, including the dedicated `maxSize={0}` regression uploading a file larger than 5 MB.
- [Scheduled Dependency Audit run `46611325085`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325085): **success**. The inspected raw JSON reports show zero vulnerabilities in both the full dependency tree and production-only dependencies. Reports are retained as a 14-day artifact.
- The latest generated-package license inventory artifact is [available from run `46611325157`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325157) (artifact ID `15468181449`). It records 97 installed package versions, zero unresolved license-metadata records, and one lockfile entry not installed on the runner. Declared licenses: MIT 82, ISC 8, Apache-2.0 4, CC-BY-4.0 1, BSD-3-Clause 1, and 0BSD 1. Nine installed packages declare MIT but have no common license file in their installed package directory. The exact-version review gaps and human review requirements remain as documented in `docs/THIRD-PARTY-REVIEW.md`. The CC-BY-4.0 `caniuse-lite` package is in the CI dependency tree, not bundled in the customer ZIP.
- Added `.github/workflows/dependency-audit.yml` for manual, weekly, and dependency-file PR audits. Added `.github/dependabot.yml` for daily npm updates, grouped routine patch/minor updates, separate security updates, and weekly GitHub Actions updates. Dependabot only becomes active after the config reaches the default branch.
- ZIP verification confirms 39 customer component `.tsx` files plus the `index.ts` export barrel (40 files in the component directory), the release-blocker notice, and the conservative FileUpload MIT notice; no `node_modules` or hidden files are included. The archive is a preview only, not an approved customer release.
- These CI checks validate builds and automated tests; they do not replace a hosted Vercel Preview or manual visual/browser smoke test.

- [x] TypeScript check passes.
- [x] Lint passes.
- [x] Production build passes.
- [x] Component interaction regression suite passes.
- [x] `FileUpload` preserves the prior unlimited behavior for `maxSize={0}`; a browser regression test uploads a file larger than the 5 MB limited example.
- [x] Automated homepage axe scan completes with no detected violations; report artifact is retained by CI. Manual review and any incomplete checks remain outstanding.
- [x] Fresh install, generated-package type-check, Vite consumer build, Next.js App Router consumer build, and ZIP preview integrity pass; CI must verify exactly 39 customer component files, no `FileUpload.tsx` or its barrel export, no `node_modules` or hidden files, and the release-blocker notice.
- [ ] Checkout test and secure post-payment delivery test pass; payment and delivery are not implemented or verified.
- [ ] Release version, changelog, and support contact are included.

## Deployment readiness

- [ ] Confirm/connect the Pro UI Kit Git repository to the intended Vercel team/project.
- [ ] Review build settings and required environment variables; deploy and smoke-test a Preview only after explicit owner authorization.
- [ ] Production deployment remains a separate approval after merge and all release gates pass.
- Current account inspection found no `pro-ui-kit` project in the connected Vercel team; see `docs/DEPLOYMENT-READINESS.md`.

## Release status
The checklist is intentionally not marked complete. The repository currently contains the showcase application and component source; package distribution, licensing, payment, and post-payment delivery must be verified or implemented before sales are enabled.
