# PRO UI KIT Distribution Plan — Draft

> Planning document only. No repository visibility, source files, payment settings, or customer access have been changed.

## Current repository reality

The `pro-ui-kit` repository is public and contains the implementation source for the current component collection under `src/components/ui`, as well as the live showcase in `src/app`.

Making a second private copy does not make source already published in a public Git repository secret. Public Git history and third-party clones may continue to expose earlier versions. Do not market the currently published components as exclusive paid source code without a deliberate legal and product decision.

## Recommended commercial model

Use a **free public core + paid Pro package**:

### Public free core
- Keep the public website and interactive showcase available.
- Keep a clearly defined free subset of components and its documentation in the public repository.
- State the actual license for the free subset explicitly once the owner has selected and reviewed it.
- Do not imply that the public repository is the paid download.

### Paid Pro package
- Create a separate private source package containing genuinely additional paid value, not merely a private copy of files already published.
- Potential paid value: premium components, advanced examples, full templates/patterns, expanded design tokens, production integration examples, and curated updates.
- Distribute only to verified purchasers through a private repository or secure download system.
- Apply both proposed license tiers to this same paid package:
  - Individual: one developer.
  - Team / Agency: up to five developers.
- Keep source package access, update delivery, and seat limits aligned with the final license terms.

## Suggested repository layout

- Public repository: showcase, docs, free components, examples, changelog, and public issue tracking.
- Private paid repository or release storage: Pro-only components, premium templates, paid documentation, and versioned customer releases.
- Never commit secrets, payment credentials, private download links, or customer records into either public repository.

## Launch sequence

1. Decide which existing components remain free and which genuinely new components/features will be Pro-only.
2. Define the public/free license and the paid license agreement with qualified legal review.
3. Build and test the private Pro package independently.
4. Prepare versioned releases and a secure purchaser-only delivery method.
5. Set Individual and Team / Agency prices, tax/refund policy, update renewal policy, and support scope.
6. Only then connect checkout and automated access delivery.
7. Test a complete purchase and revocation/refund flow before public launch.

## Important constraint

If the business goal is to charge for the exact same 40 components already present in the public repository, stop before launch and obtain legal advice on the existing publication, repository history, and intended license. A private copy alone does not reverse prior public exposure.

## Explicitly out of scope for this draft

- Changing repository visibility.
- Rewriting or deleting Git history.
- Removing or relicensing existing components.
- Creating a private repository.
- Implementing checkout, payments, or downloads.
- Publishing binding legal terms.
