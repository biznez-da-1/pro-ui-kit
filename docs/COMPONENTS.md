# Component Catalog

Pro UI Kit includes 40 editable React components. Copy `src/components/ui` and `src/lib/cn.ts` into your application, preserving the folder structure. All components are exported from `src/components/ui/index.ts`.

## Import path

From a file located at `src/App.tsx`, use:

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from "./components/ui";
```

From a Next.js App Router page located at `app/page.tsx`, when the components are copied to `src/components/ui`, use:

```tsx
import { Button } from "../src/components/ui";
```

Adjust the relative path if you place the copied source elsewhere. You may instead configure the common `@/*` TypeScript path alias and import from `@/components/ui`.

## Actions and controls

- **Button** — button variants and sizes.
- **Checkbox** — checkbox input.
- **RadioGroup** — single-choice group.
- **Switch** — toggle control.
- **Slider** — range control.
- **Input** — text input.
- **Textarea** — multiline input.
- **Select** — selection control.
- **SearchInput** — search field.
- **FileUpload** — file selection UI.

## Navigation and organization

- **Navbar** — top navigation.
- **Sidebar** — side navigation.
- **Breadcrumb** — location trail.
- **Tabs** — tabbed content.
- **Accordion** — expandable sections.
- **Stepper** — step navigation or progress presentation.
- **FilterBar** — filter controls.
- **CommandMenu** — command/search menu.

## Data display

- **Card** — container with card subcomponents.
- **Avatar** — user/avatar display.
- **Badge** — compact status label.
- **StatCard** — metric summary.
- **ActivityFeed** — activity entries.
- **Timeline** — chronological entries.
- **CodeBlock** — code display.
- **Kbd** — keyboard-key display.
- **Progress** — progress indicator.
- **Skeleton** — loading placeholder.
- **Spinner** — loading indicator.

## Feedback and status

- **Alert** — contextual message.
- **Toast** — transient notification.
- **EmptyState** — empty or no-results view.
- **Tooltip** — contextual hint.

## Overlays and utilities

- **Dialog** — modal dialog.
- **Sheet** — side panel overlay.
- **Popover** — anchored floating content.
- **DropdownMenu** — action menu.
- **CopyButton** — copy-to-clipboard action.
- **Separator** — visual divider.
- **PricingCard** — pricing plan presentation.

## Example: Button

```tsx
import { Button } from "./components/ui";

export function ButtonExample() {
  return (
    <>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Delete</Button>
    </>
  );
}
```

## Example: Card

```tsx
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/ui";

export function CardExample() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Card heading</CardTitle>
        <CardDescription>A short supporting description.</CardDescription>
      </CardHeader>
      <CardContent>Content goes here.</CardContent>
      <CardFooter>Footer actions go here.</CardFooter>
    </Card>
  );
}
```

## Dependency notes

The source package declares React, clsx, tailwind-merge, framer-motion, and lucide-react as runtime dependencies. Install the dependencies listed in the package README. Components using animation or icons rely on Framer Motion and Lucide React respectively. Tailwind CSS v3 is required for the supplied utility-class styling.

Component APIs can vary. Use the TypeScript definitions in each component source file as the authoritative prop reference. This catalog is a quick-start index, not a replacement for those types.
