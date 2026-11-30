# Setup & Installation

## Requirements

- Node.js: use a current LTS version compatible with the Next.js dependency declared in `package.json`.
- Git.
- npm (commands below use npm; other package managers may work).

## Clone and install

```bash
git clone https://github.com/biznez-da-1/pro-ui-kit.git
cd pro-ui-kit
npm install
```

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

The current package script defines `npm run lint` as `next lint`. The repository uses Next.js 16 while its lint script and ESLint configuration may require adjustment; if that command errors, report the exact error rather than treating it as a component failure.

TypeScript can be checked with:

```bash
npx tsc --noEmit
```

## Importing components into another app

This repository is not currently published to npm. Components can be copied from `src/components/ui` into your application and adapted as needed. When copying, also review the component's imports and shared helper `src/lib/cn.ts` (or the current `cn` helper location), and ensure your target app has the dependencies it uses, such as `clsx`, `tailwind-merge`, `framer-motion`, or `lucide-react`.

The source currently uses the `@/` import alias. Configure the same alias in your target app, or rewrite imports to relative paths.

## Troubleshooting

- **Port 3000 is occupied:** Next.js may offer another port; use the URL shown in the terminal.
- **Dependency errors:** Confirm your Node version and run `npm install` again.
- **Build or lint errors:** Save the full terminal output. Fix the actual reported issue before assuming it is unrelated.
