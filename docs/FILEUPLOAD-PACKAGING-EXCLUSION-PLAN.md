# FileUpload Package Exclusion — Implementation Plan

**Status:** Proposed internal change. No package behavior changed by this document.

## Decision being proposed

Until original `FileUpload` source provenance and license compatibility are cleared, keep the component available in the internal showcase/repository but exclude it from the customer source bundle.

This is a conservative product-scope decision. It does not establish infringement, derivation, or legal status.

## Required implementation

1. Update `scripts/build-product-package.mjs` to copy the component source directory but remove `FileUpload.tsx` from the generated customer folder.
2. Generate the customer-facing barrel index from the internal index, omitting the `FileUpload` export. Do not ship a barrel that references a file absent from the archive.
3. Copy a customer catalog that lists 39 components and explicitly omits FileUpload. Do not modify the internal showcase catalog.
4. Update README/package docs to accurately state 39 customer-package components; distinguish the internal showcase count of 40 if necessary.
5. Add packaging tests that assert:
   - `FileUpload.tsx` is absent from the generated package.
   - `index.ts` has no FileUpload export.
   - `docs/COMPONENTS.md` has no FileUpload listing and states the customer-package count as 39.
   - All other approved component files are present.
   - Generated output still type-checks and builds in clean Vite and Next.js consumer projects.
6. Update ZIP verification assertions from 40 to 39 customer components, preserving ZIP integrity, checksum, blocker notice, and no hidden files/node_modules checks.
7. Keep the internal component and showcase intact until provenance review is resolved.

## Release gate

This proposal must be implemented and CI-verified before the package can be considered a candidate preview. Even with FileUpload excluded, all other source provenance, license, final customer terms, archive inspection, payment/delivery, and launch approval gates remain outstanding.

## Acceptance criteria

- Internal showcase retains 40 components.
- Customer source package contains exactly 39 approved component source files.
- Customer barrel and catalog enumerate only those 39.
- FileUpload is absent from customer ZIP.
- CI checks pass.
- The ZIP remains clearly marked preview / not for sale or distribution until every release gate is cleared.
