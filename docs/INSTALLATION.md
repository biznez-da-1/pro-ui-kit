# Setup & Installation

## Requirements

- Node.js 22 LTS.
- Git.
- npm.

## Clone and install

```bash
git clone https://github.com/biznez-da-1/pro-ui-kit.git
cd pro-ui-kit
npm ci
```

Use `npm ci` for a reproducible install from the committed lockfile. Use `npm install` only when intentionally changing dependencies.

## Run locally

```bash
npm run dev
```

Visit http://localhost:3000. Next.js will refresh as files change.

## Production build check

Before sharing a change, run:

```bash
npm run build
```

To serve the build locally:

```bash
npm run start
```

## Lint and type-check

The repository uses the ESLint 9 flat configuration with the Next.js 16 presets:

```bash
npm run lint
npx tsc --noEmit
```

## Dependency security

Check for known moderate-or-higher dependency vulnerabilities with:

```bash
npm audit --audit-level=moderate
```

Run this check before preparing a release and review the full audit output before updating dependencies. The current GitHub Actions workflow list does not include a scheduled npm audit job, so this command must be run manually.

## Importing components into another app

This repository is not currently published to npm. Components can be copied from `src/components/ui` into your application and adapted as needed. When copying, also review the component's imports and shared helper `src/lib/cn.ts`, and ensure your target app has the dependencies it uses, such as `clsx`, `tailwind-merge`, `framer-motion`, or `lucide-react`.

The source currently uses the `@/` import alias. Configure the same alias in your target app, or rewrite imports to relative paths.

## Troubleshooting

- **Port 3000 is occupied:** Next.js may offer another port; use the URL shown in the terminal.
- **Dependency errors:** Confirm Node.js 22 is installed, then run `npm ci`.
- **Build or lint errors:** Save the full terminal output and fix the reported issue before treating the component as ready.
