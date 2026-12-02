# Third-Party Software Review — Preliminary

**Status: preliminary inventory only; not legal clearance.** This review covers the direct imports found in the 40 component source files and the direct dependencies declared by the generated source-package template. It does not replace a version-specific license scan of the final release archive.

## Direct package dependencies

| Package | Purpose in the source package | Declared license (upstream) | Handling |
| --- | --- | --- | --- |
| React / React DOM | Component runtime and JSX | MIT | Installed by the customer; retain upstream notices when redistributing package copies. |
| clsx | Class-name utility used by `src/lib/cn.ts` | MIT | Installed by the customer; retain upstream notice if bundled or redistributed. |
| tailwind-merge | Class conflict utility used by `src/lib/cn.ts` | MIT | Installed by the customer; retain upstream notice if bundled or redistributed. |
| framer-motion | Animation primitives used by Accordion | MIT | Installed by the customer; retain upstream notice if bundled or redistributed. |
| lucide-react | Icon components used by UI components | ISC | Installed by the customer; ISC notice and copyright attribution must be retained where required. |
| tailwindcss | Styling framework / generated config | MIT | Development dependency installed by the customer. |
| postcss | CSS processing | MIT | Development dependency installed by the customer. |
| autoprefixer | CSS prefixing plugin | MIT | Development dependency installed by the customer. |
| TypeScript | Type checking | Apache-2.0 | Development dependency installed by the customer; retain upstream notices if redistributed. |
| @types/react / @types/react-dom | Type declarations | MIT | Development-only dependencies installed by the customer. |

License labels above are based on upstream project declarations and general package metadata. The final package must be checked against the exact resolved versions in its lockfile, including transitive dependencies. The component ZIP currently does not vendor node_modules.

## Source scan observations

- The component source imports React, Lucide React, Framer Motion, the local `cn` helper, and other local Pro UI Kit components.
- No additional UI framework or copied component library imports were found in the inspected component import statements.
- The source-package generator copies the component source and the local `cn` helper; it does not copy dependency implementation code.
- No separate font or image asset files are part of the generated source package template at this point.
- Lucide icons are consumed through the `lucide-react` package; do not copy icon source files into the package without preserving the upstream notices.

## Automated inventory

The CI workflow runs `scripts/check-third-party-licenses.mjs` against the installed dependency tree of the generated customer source package, after its clean install and type-check. It reads exact installed package versions from that package's lockfile and manifests, records declared license metadata, repository references, and common license/notice file presence in `dist/third-party-license-inventory.json`, and fails when an installed package has neither license metadata nor a common license file. This includes installed transitive dependencies for the customer package, rather than unrelated application/build dependencies. CI validates that the report is complete and preserves it as the `pro-ui-kit-third-party-license-inventory` workflow artifact for 30 days so a reviewer can inspect the exact installed dependency records. The report is a screening aid only: declared SPDX identifiers and the presence of a license file do not establish compatibility, satisfy every attribution obligation, or replace review of the actual license and notice text.

## Required before sale

1. Generate the exact release archive from the final tagged commit.
2. Run a license inventory against the exact generated archive and resolved dependency tree, including transitive dependencies.
3. Include a third-party notices file with exact package versions, copyright holders, license identifiers, and required notice text.
4. Verify whether any demo assets, snippets, or copied code have separate authorship or license conditions.
5. Obtain owner confirmation that the original component source is authored or otherwise controlled by the seller and is not copied from another UI kit.
6. Have the final commercial terms and notices reviewed before accepting payment.

## References

- [Lucide project](https://github.com/lucide-icons/lucide) — Lucide React is distributed under ISC; follow the exact license text in the resolved package.
- [React project](https://github.com/facebook/react) — MIT.
- [Framer Motion project](https://github.com/motiondivision/motion) — MIT.
- [clsx project](https://github.com/lukeed/clsx) — MIT.
- [tailwind-merge project](https://github.com/dcastil/tailwind-merge) — MIT.
- [Tailwind CSS project](https://github.com/tailwindlabs/tailwindcss) — MIT.
- [PostCSS project](https://github.com/postcss/postcss) — MIT.
- [Autoprefixer project](https://github.com/postcss/autoprefixer) — MIT.
- [TypeScript project](https://github.com/microsoft/TypeScript) — Apache-2.0.

This document is an engineering inventory, not legal advice or a representation that all rights have been cleared.

## Repository history review — 2026-11-30

- The repository's first Git commit is `b3698c232a841f4cb1a3f3066bf15eaddb125356` (2026-10-08), authored in Git metadata by `Biznez-Da-1`, with no parent commit.
- That initial snapshot adds the 40 files under `src/components/ui` together with the showcase application in one root commit; the current Git history therefore has no earlier component-by-component provenance to inspect.
- The initial README identifies the app scaffold as a project bootstrapped with `create-next-app`. This supports that the application shell began from the standard Next.js starter, while the 40 UI component files were present in the first recorded project snapshot.
- No third-party UI kit is identified in that initial README or package manifest. The manifest does include third-party runtime libraries (React, clsx, tailwind-merge, Framer Motion, and lucide-react), which remain subject to the dependency and notice review above.
- This is repository-history evidence, not independent proof of authorship or a scan proving that no component source resembles or derives from external examples. Owner confirmation and review of any source material outside Git are still required.


## Direct dependencies resolved by the CI package install

The generated package manifest declares these direct dependencies. The versions below are the exact versions observed in the CI inventory from 2026-11-30; semver ranges in the generated manifest may resolve to newer versions on a later install, so regenerate the report for each release candidate.

| Dependency | Role | CI-resolved version | Declared license | Common license file detected |
| --- | --- | --- | --- | --- |
| `react` | Runtime | `18.3.1` | MIT | Yes |
| `react-dom` | Runtime | `18.3.1` | MIT | Yes |
| `clsx` | Runtime | `2.1.1` | MIT | No |
| `tailwind-merge` | Runtime | `3.7.1` | MIT | Yes |
| `framer-motion` | Runtime | `13.5.1` | MIT | Yes |
| `lucide-react` | Runtime | `1.84.0` | ISC | Yes |
| `@types/react` | Development | `18.3.32` | MIT | Yes |
| `@types/react-dom` | Development | `18.3.7` | MIT | Yes |
| `typescript` | Development | `5.9.3` | Apache-2.0 | Yes |
| `tailwindcss` | Development | `3.4.19` | MIT | Yes |
| `postcss` | Development | `8.5.34` | MIT | Yes |
| `autoprefixer` | Development | `10.7.1` | MIT | Yes |

The table distinguishes direct package requirements from the 97 installed package records in the full CI dependency tree. The latter also contains transitive dependencies and build-tool packages. A missing common license filename for `clsx` is a documentation-review item, not a finding that the declared MIT license is invalid; inspect the exact package contents and upstream license before release.

## What the customer source archive currently redistributes

The current ZIP builder reads files from the generated source folder and explicitly skips `node_modules` and hidden files. The package generator copies 39 customer component `.tsx` files (excluding FileUpload), the `index.ts` export barrel, the local `cn.ts` helper, configuration examples, and documentation; it does not copy third-party dependency implementation source. The generated `package.json` lists dependencies for the buyer to install separately. Therefore, the 97-package CI report describes the clean-install dependency tree used to test the package, not 97 third-party packages embedded in the customer ZIP. The CI report is still useful for identifying the licenses of packages customers will install, but it must not be described as an inventory of files bundled in the ZIP.

The generated ZIP contains no `node_modules` folder and does not vendor dependency implementation code. It now includes `THIRD-PARTY-NOTICES.md` with the complete MIT notice for the Better Design FileInput source-similarity candidate, included conservatively while FileUpload provenance is unresolved. This is a component-source attribution notice and must not be confused with a complete notice bundle for all packages installed by buyers. Before release, inspect the exact final archive and decide which dependency notices or attribution references should accompany the documentation. Do not copy third-party implementation files or datasets into the archive without checking their exact license terms. In particular, `caniuse-lite` is present in the CI dependency tree as a CC-BY-4.0 package, but it is not copied into the generated ZIP by the current generator. Any future inclusion or redistribution of its data would require a separate attribution assessment under the official [CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en).

## Exact generated-package inventory review — 2026-11-30

The latest successful CI inventory artifact was generated from PR head `3dca7bab23c58fef0a852fc3166db196c5124e55` (workflow run [46483148018](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46483148018); [download artifact](https://api.github.com/repos/biznez-da-1/pro-ui-kit/actions/artifacts/15409515360/zip), retained until 2026-12-30). The report records 97 installed packages, zero unresolved packages, and one lockfile entry not installed on the CI runner. The declared SPDX license counts are:

- MIT: 82 packages
- ISC: 8 packages
- Apache-2.0: 4 packages
- CC-BY-4.0: 1 package (`caniuse-lite`)
- BSD-3-Clause: 1 package (`source-map-js`)
- 0BSD: 1 package (`tslib`)

The latest inventory was generated at `2026-11-30T18:20:39Z`. Nine installed packages report license metadata but no common license file in the installed package tree:

| Package | Exact installed version | Declared license | Upstream repository |
| --- | --- | --- | --- |
| `@alloc/quick-lru` | `5.3.0` | MIT | [aleclarson/quick-lru](https://github.com/aleclarson/quick-lru) |
| `binary-extensions` | `2.3.0` | MIT | [sindresorhus/binary-extensions](https://github.com/sindresorhus/binary-extensions) |
| `camelcase-css` | `2.0.1` | MIT | [stevenvachon/camelcase-css](https://github.com/stevenvachon/camelcase-css) |
| `clsx` | `2.1.1` | MIT | [lukeed/clsx](https://github.com/lukeed/clsx) |
| `dlv` | `1.1.3` | MIT | [developit/dlv](https://github.com/developit/dlv) |
| `escalade` | `3.2.0` | MIT | [lukeed/escalade](https://github.com/lukeed/escalade) |
| `is-binary-path` | `2.1.0` | MIT | [sindresorhus/is-binary-path](https://github.com/sindresorhus/is-binary-path) |
| `object-assign` | `4.1.1` | MIT | [sindresorhus/object-assign](https://github.com/sindresorhus/object-assign) |
| `postcss-selector-parser` | `6.1.6` | MIT | [postcss/postcss-selector-parser](https://github.com/postcss/postcss-selector-parser) |

The missing installed license files do not by themselves prove a licensing defect, but the exact upstream license text and notice obligations must be verified for each pinned version. The inventory also identifies `caniuse-lite@1.0.30001829` as CC-BY-4.0 with a `LICENSE` file; its attribution requirements need specific review. The other non-MIT packages include `lucide-react@1.84.0` (ISC), `source-map-js@1.3.0` (BSD-3-Clause), and `tslib@2.9.1` (0BSD), each with a detected license file. Confirm whether any attribution is required in the customer-facing notices for dependencies installed as development/build dependencies. The inventory is generated from the clean-install dependency tree and does not include vendored `node_modules` in the customer ZIP.

The JSON artifact is a screening report, not a complete notice bundle. Human review of actual license texts, attribution requirements, package inclusion/usage, and the final release archive remains a blocking release gate.




## Latest inventory refresh — 2026-12-01

The latest clean generated-package dependency inventory was generated on PR #176 head `b949645e0f624205f22b4b9533b76d9aa3172bd3` by Lint Script Validation run [`46611325157`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46611325157); artifact ID `15468181449`. The report timestamp is `2026-12-01T08:55:31.907Z`. It records 97 installed package versions, zero unresolved license-metadata records, and one lockfile entry not installed on the runner. Declared SPDX counts: MIT 82, ISC 8, Apache-2.0 4, CC-BY-4.0 1, BSD-3-Clause 1, and 0BSD 1. The same nine installed MIT packages have no common license file in the installed package directory: `@alloc/quick-lru@5.3.0`, `binary-extensions@2.3.0`, `camelcase-css@2.0.1`, `clsx@2.1.1`, `dlv@1.1.3`, `escalade@3.2.0`, `is-binary-path@2.1.0`, `object-assign@4.1.1`, and `postcss-selector-parser@6.1.6`. The regenerated inventory does not close the exact-version license-text or legal review gaps. It describes the clean-install dependency tree used for validation, not third-party code vendored in the customer ZIP.

## Follow-up: upstream license-file spot check — 2026-12-01

A preliminary manual spot check was performed for the nine installed packages listed above. The upstream repository's current default-branch license file was retrieved and read for eight packages:

| Package | CI-installed version | Upstream license file inspected | Observed notice holder |
| --- | --- | --- | --- |
| `@alloc/quick-lru` | `5.3.0` | [license](https://github.com/aleclarson/quick-lru/blob/main/license) | Sindre Sorhus |
| `binary-extensions` | `2.3.0` | [license](https://github.com/sindresorhus/binary-extensions/blob/main/license) | Sindre Sorhus; Paul Miller |
| `camelcase-css` | `2.0.1` | [license](https://github.com/stevenvachon/camelcase-css/blob/master/license) | Steven Vachon |
| `clsx` | `2.1.1` | [license](https://github.com/lukeed/clsx/blob/master/license) | Luke Edwards |
| `escalade` | `3.2.0` | [license](https://github.com/lukeed/escalade/blob/main/license) | Luke Edwards |
| `is-binary-path` | `2.1.0` | [license](https://github.com/sindresorhus/is-binary-path/blob/main/license) | Sindre Sorhus; Paul Miller |
| `object-assign` | `4.1.1` | [license](https://github.com/sindresorhus/object-assign/blob/main/license) | Sindre Sorhus |
| `postcss-selector-parser` | `6.1.6` | [LICENSE-MIT](https://github.com/postcss/postcss-selector-parser/blob/main/LICENSE-MIT) | Ben Briggs |

All eight retrieved files contain MIT grant and notice language. The upstream `developit/dlv` repository has no root license file in the inspected listing; its current `package.json` declares `"license": "MIT"` and version `1.1.3`, matching the CI inventory's installed version. That metadata is useful evidence but is not a substitute for obtaining and reviewing the exact published package's license/notice contents.

**Scope limitation:** these were current upstream default-branch files, not source files fetched from immutable tags/commits corresponding to each exact installed package version. This check therefore narrows the review but does not close it. Before sale, verify the exact npm tarballs or immutable upstream release commits for the pinned versions, confirm the full notice text and copyright holders, and determine whether any of these packages are redistributed or merely installed by the buyer. The customer ZIP currently excludes `node_modules`; the nine packages are in the CI-installed dependency tree, not nine vendored libraries in the ZIP.

No dependency license was changed or reclassified by this spot check. The nine-package review remains open pending exact-version verification and legal review.


## Follow-up: immutable version-reference verification — 2026-12-01

A second pass attempted to retrieve license text at version-specific Git refs rather than relying on the upstream default branch.

| Package | CI version | Version-specific result |
| --- | --- | --- |
| `@alloc/quick-lru` | `5.3.0` | Retrieved the MIT license from the `v5.3.0` ref. |
| `clsx` | `2.1.1` | Retrieved the MIT license from the `v2.1.1` ref. |
| `escalade` | `3.2.0` | Retrieved the MIT license from the `v3.2.0` ref. |
| `object-assign` | `4.1.1` | Retrieved the MIT license from the `v4.1.1` ref. |
| `postcss-selector-parser` | `6.1.6` | Retrieved `LICENSE-MIT` from the `6.1.6` ref. |
| `dlv` | `1.1.3` | Retrieved the `1.1.3` `package.json`; it declares MIT. No root license file was found at that ref. |
| `binary-extensions` | `2.3.0` | Exact `2.3.0` Git ref was not found by this check. Current upstream default-branch license was retrieved, but exact-version text remains unverified. |
| `camelcase-css` | `2.0.1` | Exact `2.0.1` Git ref was not found by this check. Current upstream default-branch license was retrieved, but exact-version text remains unverified. |
| `is-binary-path` | `2.1.0` | Exact `2.1.0` Git ref was not found by this check. Current upstream default-branch license was retrieved, but exact-version text remains unverified. |

The five retrieved version-specific license files contain MIT notice language. For `dlv`, the exact version-specific manifest declares MIT but the license text itself was not found. The three remaining packages have only current-upstream license evidence, not exact-version confirmation.

**Release consequence:** this reduces the open review from nine packages to four with exact-version text/notice gaps (three unresolved Git-ref mappings plus `dlv`'s missing license text). It does not mean four licensing defects exist. Resolve those gaps from the exact npm tarballs or authoritative release metadata, then include required notices if any dependency code is ever redistributed. All nine remain listed for human review until that evidence is recorded.


## Inventory refresh on latest validated PR head — 2026-12-01

The clean generated-package dependency inventory was regenerated on PR head `0f900d1e4404268c6b19a302a559203c5f3e87f7` by Lint Script Validation run [`46610140562`](https://github.com/biznez-da-1/pro-ui-kit/actions/runs/46610140562). The retained artifact is `pro-ui-kit-third-party-license-inventory` (artifact ID `15468055557`). Its report was inspected: 97 installed package versions, zero unresolved license-metadata records, one lockfile entry not installed on the runner, and the same declared-license counts as the previous run (MIT 82, ISC 8, Apache-2.0 4, CC-BY-4.0 1, BSD-3-Clause 1, 0BSD 1). The same nine packages have declared MIT metadata but no common license file in the installed package directory. The regenerated report does not close the human review or exact-version notice gaps documented above.
