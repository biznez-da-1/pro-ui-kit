# Source Similarity Review Addendum — FileUpload Finding

**Status: unresolved source-provenance concern; release blocker.**  
Review date: 2026-11-30  
This addendum supersedes the earlier preliminary review's "no exact FileUpload match identified" wording. The earlier search was too narrow and did not compare the complete implementation structure.

## Candidate upstream source

A public component in the repository [marvkr/better-design](https://github.com/marvkr/better-design) is a notable earlier match:

- Upstream file: [Neutral Monochrome FileInput.tsx](https://github.com/marvkr/better-design/blob/9674c4be1c73bba1c84731aae605c46bb321c354/components/neutral-monochrome/components/ui/file-input.tsx)
- Upstream initial-public-release commit: [9674c4be1c73bba1c84731aae605c46bb321c354](https://github.com/marvkr/better-design/commit/9674c4be1c73bba1c84731aae605c46bb321c354), dated 2026-05-05.
- Upstream repository license at that commit: [MIT LICENSE](https://github.com/marvkr/better-design/blob/9674c4be1c73bba1c84731aae605c46bb321c354/LICENSE).
- Upstream README states the design-system source is MIT-licensed and permits personal, commercial, and client work.

The candidate source existed in the upstream repository's initial public release, before this project's first recorded commit on 2026-10-08. This is therefore a temporally plausible source candidate, unlike the later 2026-11-23 update commit that first surfaced in the search.

## Similarities observed

Comparing the upstream `FileInput` and this repository's original-snapshot `src/components/ui/FileUpload.tsx`:

- Both expose substantially the same file-selection props: `accept`, `multiple`, `maxSize`, `disabled`, `onFilesChange`, and `className`.
- Both initialize local selected-file and drag-state arrays/booleans and hold a ref to a native file input.
- Both filter incoming files using the same `file.size <= maxSize` condition when a maximum is supplied.
- Both append accepted files for multiple selection and otherwise keep only the first accepted file.
- Both update local file state and call `onFilesChange` after selection and removal.
- Both implement removal by filtering the selected array by index.
- Both use a clickable/keyboard-accessible drop zone, a hidden native file input, drag handlers, a rendered selected-file list, and a remove button labelled with the file name.
- The main UI structure and ordering are notably alike, even though styling and some event handling differ.

## Differences observed

The Pro UI Kit version includes several changes, including a differently styled drop zone and file list, an explicit disabled tab index and `aria-disabled`, Space-key activation, clearing the native input value to allow reselecting the same file, and a different file-size display. These differences do not by themselves resolve whether the implementation was adapted from the upstream component.

## Assessment

**Finding: strong structural similarity to a pre-existing public component; plausible adaptation/derivation candidate.**

This is not a legal determination and does not establish who introduced the code or whether it was independently recreated from a common design pattern. However, the combined similarity across props, state, algorithms, event handling, and DOM structure is materially stronger than generic UI-pattern overlap. Do not continue describing `FileUpload.tsx` as independently original or mark source provenance cleared until this is resolved.

## License implications if the upstream source was used

The upstream repository's MIT license permits commercial use, modification, and distribution. It requires the upstream copyright notice and permission notice to accompany copies or substantial portions of the software.

Practical release consequences:

1. Preserve the upstream MIT copyright and permission notice if this component is copied or adapted and included in the product.
2. Do not imply that this MIT-covered component is exclusively proprietary or subject to stricter restrictions than the MIT license permits. The customer license must clearly distinguish third-party MIT-licensed material from the seller's own material.
3. Have the final package notices and commercial license reviewed for compatibility. The current preview ZIP is not sale-ready and does not settle this issue.
4. If the source was not used, document the independent development history and any contemporaneous drafts or references that support that conclusion. Do not simply dismiss the similarity.

## Other search observations

The broader public-code searches also surfaced similar generic patterns in command-menu keyboard navigation, modal focusable-element selectors, clipboard-copy timers, breadcrumb ellipsis naming, and stepper `aria-current` usage. These are common UI techniques or conventions; the snippets found did not establish another comparably strong full-component match in this pass.

The review inventoried all 40 original component files and inspected representative source implementations, but this was not a full-file clone-detection scan against every public or private repository. GitHub code search does not cover all code repositories or historical content. A dedicated similarity scanner and human review remain appropriate.

## Conservative packaging decision

Until provenance can be established from contemporaneous drafting/source records, treat the FileUpload implementation as potentially adapted from the identified upstream MIT component for distribution purposes. The generated customer package therefore carries the upstream copyright and full MIT permission notice, and the commercial-license draft now includes a third-party carve-out. This is a risk-reduction measure, not a finding of proven copying or a legal conclusion. Human review must confirm the notice placement, scope of the MIT grant, and customer-license wording before sale.

## Required next action

Keep the source-provenance, third-party-code, customer-notice, and commercial-license release gates open. Resolve the FileUpload source history before building a sale-ready archive. Do not merge, publish, enable checkout, or distribute a customer ZIP as a result of this review.

## Follow-up review of the replacement implementation — 2026-12-01

The consolidated PR replaces the original-snapshot `FileUpload` implementation with a new reducer-driven implementation. The current file differs materially in its internal structure and behavior:

- Uses a reducer with explicit drag, reject, select, and remove actions rather than the upstream component's pair of `useState` values.
- Adds explicit extension/MIME accept-rule evaluation and reports rejected file types.
- Uses a positive-finite-only size-limit predicate, preserving unlimited behavior for zero, negative, non-finite, or absent values.
- Deduplicates multi-file additions by file name, size, modification time, and MIME type.
- Clears the native input value after selection so the same file can be selected again.
- Uses a native button for the drop target and has separate drag-leave containment handling.
- Adds live status announcements for rejected files and different markup/styling.

These changes mean the current source is not a line-for-line copy of the upstream FileInput and has a materially different implementation. However, it retains the same broad component purpose, much of the same prop surface, and familiar upload UX structure (file input, drop zone, selected-file list, and per-file removal). This follow-up is a technical comparison, not a legal conclusion about substantial similarity, independent creation, or copyright status.

The rewrite does not establish who authored the original-snapshot component or whether the original was adapted from the candidate upstream source. It also does not independently prove that the replacement was conceived without reference to the upstream implementation. Keep the conservative MIT notice and third-party carve-out in place, leave owner provenance attestations unchecked where uncertain, and require human/legal review before sale.