# FileUpload Clean-Room Replacement Specification (Internal)

**Status: engineering specification only. Not a provenance determination or legal clearance.**
**Scope:** Define a new FileUpload implementation that can be independently implemented from behavior requirements, without consulting or copying the unresolved Better Design FileInput candidate or the current/original FileUpload implementation.

## Release risk and decision
The FileUpload source history is unresolved. This document is intended to support an independent implementation process. A clean-room process must be genuine: the implementation author must not use the candidate/reference source, its structure, distinctive code, comments, or styling while implementing this specification. The spec itself is a behavior-focused product requirement, not permission to reuse code. Legal review and owner attestation remain required.

## Required behavior
- Render an accessible upload control with a visible label and keyboard-accessible native file picker.
- Support drag-and-drop with clear visual feedback; dropping files outside the active target must not trigger a selection.
- Accept configured file types and reject unsupported files with accessible feedback.
- Support a configurable file-size limit. A value of zero or below means unlimited; a positive finite value limits each file. Invalid non-finite values should be handled safely and documented.
- Support single-file and multi-file selection modes.
- In multi-file mode, append valid files to the existing selection; avoid duplicates according to a documented identity rule.
- Reject invalid files without discarding previously accepted files.
- Allow removal of a selected file with a keyboard-operable control.
- Reset the native input after processing so selecting the same file again triggers change handling.
- Announce validation and selection changes through an accessible live region; use appropriate ARIA labels and focus behavior.
- Do not upload, transmit, or store files remotely. This component only manages client-side selection unless a separate, explicitly documented feature is added.

## Public API expectations
Before implementation, document and test the exact prop names/types/defaults for:
- accept filter
- multiple selection
- max size and unit
- selected files and change callback
- disabled state
- accessible label / description
- className or styling extension

Keep API compatible with the current public component only if the clean-room author can derive the API from the public product contract without inspecting the unresolved implementation.

## Behavior test matrix
- Select one supported file successfully.
- Select several supported files successfully in multi mode.
- Reject unsupported file types.
- Reject a file over a positive size limit.
- Accept a file larger than 5 MB when max size is zero/unlimited.
- Accept a file when max size is negative/unlimited, if this behavior remains part of the API.
- Preserve prior valid selections when a later selection contains invalid files.
- Filter duplicates using the documented identity rule.
- Remove a selected file.
- Select the same file again after removal (input reset).
- Drag-and-drop a valid file.
- Ignore/reject drop events outside the target.
- Verify disabled state blocks picker and drop interactions.
- Verify keyboard use, focus, labels, announcements, and automated axe checks.

## Implementation and evidence record
- Author, date, and implementation environment:
- Confirmation that reference implementation was not consulted during coding:
- Specification revision used:
- Public API contract used:
- Tests run and results:
- Source commit:
- Reviewer:
- Legal review status:

Leave evidence fields blank until completed truthfully. Do not claim this document establishes independence, copyright clearance, or ownership.
