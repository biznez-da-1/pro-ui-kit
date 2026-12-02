# Pro UI Kit Distribution Package Specification

## Goal
Create a customer-ready, versioned source package that buyers can download after purchase. The current repository is a Next.js showcase and is not the deliverable package.

## Proposed ZIP structure
```
pro-ui-kit-v1/
  README.md
  LICENSE-COMMERCIAL.txt
  package.json
  tailwind.config.js
  postcss.config.mjs
  src/styles/tailwind.css
  components/
    ui/
      [selected component source files]
      index.ts
  lib/
    cn.ts
  examples/
    [small, runnable usage examples]
  docs/
    INSTALLATION.md
    COMPONENTS.md
    TROUBLESHOOTING.md
  CHANGELOG.md
```

## Package rules
- Include editable TypeScript/React source, not compiled opaque binaries.
- Include only the shared helpers needed by the included components.
- Preserve the source components' dependencies and import paths, and document each required dependency.
- Include Tailwind v3/PostCSS configuration examples and a CSS entry file; buyers must merge config into existing projects rather than overwrite it.
- Use a customer-friendly package alias or relative imports that do not require the original repository's Next.js alias.
- Do not include the Next.js showcase app, server routes, CI workflows, internal test scripts, environment files, tokens, or secrets.
- Never include payment code or customer records in the component ZIP.

## Fresh-project install acceptance test
1. Create a clean React 18 + TypeScript + Vite consumer project.
2. Install only dependencies listed in the package instructions.
3. Copy the generated package's `src/components`, `src/lib`, and CSS entry file.
4. Merge the Tailwind configuration and content scanning instructions into the consumer app.
5. Import the complete component barrel and verify all 40 exports resolve.
6. Run the generated package TypeScript check and the consumer app production build.
7. Confirm no imports point back to the Pro UI Kit repository or showcase app.
8. Before advertising Next.js-specific support, add and pass a separate clean Next.js App Router smoke test.

## Release identity
- Product name: Pro UI Kit
- Introductory price direction: USD $39 one-time for the first 100 customers; planned standard price USD $79 one-time afterward.
- Pricing is not a live offer; checkout is not currently verified.
- Package version: set only when a package build and clean-install test are complete
- Commercial license: must be approved and included before distribution

## Not yet implemented
This specification does not create the ZIP, license, checkout, or download service. Those are separate deliverables that must be tested before sales are enabled.
