# Contributing

Thank you for considering a contribution.

## Before you start

- Check the existing components and exports to avoid duplicating functionality.
- For larger changes, open an issue or discuss the proposed scope first.
- Keep pull requests focused and avoid unrelated changes.

## Component conventions

- Use TypeScript and typed props.
- Follow the existing React component patterns and shared styling helper.
- Keep styling consistent with the project's Tailwind approach.
- Prefer composition and native semantic HTML.
- Provide accessible labels, focus styles, and keyboard behavior for interactive UI.
- Avoid adding dependencies unless they are needed; explain new dependencies in the PR.

## Documentation

Update the README or the relevant guide when a change affects component APIs, setup, dependencies, or behavior. Examples should match the source and must not imply that the project is published to npm unless that changes.

## Validate your work

Run the checks that are applicable:

```bash
npx tsc --noEmit
npm run build
npm run lint
```

The lint script may need maintenance because the package's Next.js version and lint command are not necessarily aligned. Include the exact command results in the pull request; do not hide failures.

## Pull request checklist

- [ ] The change is focused and described.
- [ ] Existing component APIs and behavior are preserved unless the PR explicitly changes them.
- [ ] Relevant tests or manual verification are included.
- [ ] Documentation is updated where needed.
- [ ] Type-check/build/lint results are reported honestly.
- [ ] Accessibility and keyboard behavior were considered.

## Review and release

A pull request is for review and discussion. Do not merge or deploy without explicit maintainer approval.
