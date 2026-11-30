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
