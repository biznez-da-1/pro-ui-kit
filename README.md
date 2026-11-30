# Pro UI Kit

A reusable React component collection for building modern web interfaces. Components live in the repository as editable TypeScript/React source, so you can adapt them directly to your project instead of treating them as a black-box package.

> **Project status:** This repository is currently a Next.js application containing a component collection. It is not published as an npm package. Import components from the local source tree.

## What's included

- Reusable interface components for forms, navigation, feedback, overlays, data display, and common UI patterns.
- TypeScript component props.
- Tailwind CSS styling.
- Shared component exports from `src/components/ui/index.ts`.

## Component catalog

Browse the [component catalog](docs/COMPONENTS.md) for the current list, grouped by purpose.

## Quick start

### Requirements

- Node.js compatible with the Next.js version in `package.json` (use a current LTS release).
- npm, pnpm, yarn, or another package manager; npm commands below are the baseline.
- Git.

### Install and run

```bash
git clone https://github.com/biznez-da-1/pro-ui-kit.git
cd pro-ui-kit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

See [Setup & Installation](docs/INSTALLATION.md) for more details, including validation commands.

## Using components

Components are exported from the local barrel file. For example:

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent } from "@/components/ui";

export function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={() => console.log("Clicked")}>Continue</Button>
      </CardContent>
    </Card>
  );
}
```

If your project does not use the `@` alias, import from the relative path to `src/components/ui` or configure your alias to match.

## Export surface

The component barrel is `src/components/ui/index.ts`. It exports the components listed in the [catalog](docs/COMPONENTS.md). Import from the barrel when convenient; direct-file imports are also possible.

## Project structure

```
src/
  components/
    ui/        # reusable components and barrel exports
  lib/         # shared helpers
docs/          # project documentation
```

## Accessibility

Use semantic HTML, give form fields visible labels, keep keyboard navigation usable, and provide meaningful accessible names for icon-only controls. Review the [Accessibility guide](docs/ACCESSIBILITY.md) before adding or changing interactive components.

## Contributing

Bug fixes, improvements, and new components are welcome. Please keep changes focused, follow the existing component patterns, and include validation for behavior changes. Read [Contributing](docs/CONTRIBUTING.md) first.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the Next.js app for production |
| `npm run start` | Start the built app locally |
| `npm run lint` | Run the configured lint script (may require script/tooling adjustment for the installed Next.js version) |

## License

No license file has been verified in this repository. Confirm licensing before redistributing or using the components in a project that requires explicit license terms.
