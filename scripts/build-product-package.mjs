#!/usr/bin/env node
/**
 * Builds a clean, local customer package folder from the UI source.
 * This script does not create a ZIP, publish to npm, deploy, or touch production.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist", "pro-ui-kit-source");
const force = process.argv.includes("--force");

if (fs.existsSync(output)) {
  if (!force) {
    console.error("Output already exists. Review it or rerun with --force to replace this generated folder.");
    process.exit(1);
  }
  fs.rmSync(output, { recursive: true, force: true });
}

const uiSource = path.join(root, "src", "components", "ui");
const sharedSource = path.join(root, "src", "lib", "cn.ts");
const uiTarget = path.join(output, "src", "components", "ui");
const sharedTarget = path.join(output, "src", "lib", "cn.ts");

fs.mkdirSync(uiTarget, { recursive: true });
fs.mkdirSync(path.dirname(sharedTarget), { recursive: true });
fs.cpSync(uiSource, uiTarget, { recursive: true });
// FileUpload remains in the internal showcase while its provenance is unresolved.
// Exclude it from the customer source package and generate a matching barrel.
const excludedComponents = new Set(["FileUpload.tsx"]);
for (const componentFile of excludedComponents) {
  const excludedPath = path.join(uiTarget, componentFile);
  if (fs.existsSync(excludedPath)) fs.unlinkSync(excludedPath);
}
const internalBarrel = fs.readFileSync(path.join(uiSource, "index.ts"), "utf8");
const customerBarrel = internalBarrel
  .split("\\n")
  .filter((line) => !line.includes('from "./FileUpload"'))
  .join("\\n");
fs.writeFileSync(path.join(uiTarget, "index.ts"), customerBarrel);
fs.copyFileSync(sharedSource, sharedTarget);

// Remove the source repository alias from copied component files.
for (const fileName of fs.readdirSync(uiTarget)) {
  if (!fileName.endsWith(".tsx")) continue;
  const filePath = path.join(uiTarget, fileName);
  const source = fs.readFileSync(filePath, "utf8");
  const rewritten = source.replaceAll('from "@/lib/cn"', 'from "../../lib/cn"');
  fs.writeFileSync(filePath, rewritten);
}

const packageJson = {
  name: "pro-ui-kit-source",
  version: "1.0.0",
  private: true,
  description: "Editable React UI components source package",
  scripts: { typecheck: "tsc --noEmit" },
  dependencies: {
    clsx: "^2.1.1",
    "tailwind-merge": "^3.7.0",
    "framer-motion": "^13.4.6",
    "lucide-react": "^1.49.0",
    react: "^18.0.0",
    "react-dom": "^18.0.0"
  },
  devDependencies: {
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    typescript: "^5.0.0",
    tailwindcss: "^3.4.1",
    postcss: "^8.0.0",
    autoprefixer: "^10.0.0"
  }
};

fs.writeFileSync(path.join(output, "package.json"), JSON.stringify(packageJson, null, 2) + "\n");
fs.writeFileSync(path.join(output, "tsconfig.json"), JSON.stringify({
  compilerOptions: {
    target: "ES2020",
    module: "ESNext",
    moduleResolution: "Bundler",
    jsx: "react-jsx",
    strict: true,
    skipLibCheck: true,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    noEmit: true
  },
  include: ["src/**/*.ts", "src/**/*.tsx"]
}, null, 2) + "\n");

fs.writeFileSync(path.join(output, "tailwind.config.js"), `/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
};
`);
fs.writeFileSync(path.join(output, "postcss.config.mjs"), `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`);
const stylesTarget = path.join(output, "src", "styles");
fs.mkdirSync(stylesTarget, { recursive: true });
fs.writeFileSync(path.join(stylesTarget, "tailwind.css"), `@tailwind base;
@tailwind components;
@tailwind utilities;
`);

fs.mkdirSync(path.join(output, "docs"), { recursive: true });
fs.writeFileSync(path.join(output, "docs", "INSTALLATION.md"), `# Installation Guide\n\n## Requirements\n- React 18 or compatible React 18 application\n- TypeScript 5+\n- Tailwind CSS v3\n\n## Install dependencies\n\n\`\`\`bash\nnpm install clsx tailwind-merge framer-motion lucide-react\nnpm install -D typescript @types/react @types/react-dom tailwindcss postcss autoprefixer\n\`\`\`\n\n## Copy the source\nCopy \`src/components/ui\` and \`src/lib/cn.ts\` into your application, preserving the folder structure. Import components from the copied \`src/components/ui\` barrel.\n\n## Configure Tailwind\nMerge the provided \`tailwind.config.js\` content glob and PostCSS plugins into your existing configuration. Import \`src/styles/tailwind.css\` from your app entry point. Do not overwrite an existing app configuration without reviewing it.\n\n## Verify\nRun \`npx tsc --noEmit\` and your application production build.\n`);
fs.writeFileSync(path.join(output, "RELEASE-BLOCKER.txt"), `PRE-RELEASE PACKAGE — NOT AUTHORIZED FOR SALE OR DISTRIBUTION\n\nThe individual-developer license business model has been approved, but final customer-facing legal terms have not been reviewed or included. Third-party license compatibility and required notices remain to be verified. Do not sell, publish, or distribute this archive until final legal terms are approved and all release checklist items pass.\n`);

const customerCatalog = fs.readFileSync(path.join(root, "docs", "COMPONENTS.md"), "utf8")
  .replace("40 editable React components", "39 editable React components (FileUpload is excluded pending provenance review)")
  .replace("- **FileUpload** — file selection UI.\\n", "");
fs.writeFileSync(path.join(output, "docs", "COMPONENTS.md"), customerCatalog);
fs.copyFileSync(path.join(root, "docs", "THIRD-PARTY-NOTICES.md"), path.join(output, "THIRD-PARTY-NOTICES.md"));


fs.writeFileSync(path.join(output, "README.md"), `# Pro UI Kit — Source Package

This is an editable React component source bundle. It is not a published npm package.

## Install dependencies

\`\`\`bash
npm install clsx tailwind-merge framer-motion lucide-react
npm install -D typescript @types/react @types/react-dom tailwindcss postcss autoprefixer
\`\`\`

## Copy into your app

Copy \`src/components/ui\` and \`src/lib/cn.ts\` into your app. Preserve the folder structure. The generator rewrites the showcase helper alias to a relative import, so no project-specific alias is needed. The source includes an index barrel export.

## Tailwind CSS v3

The package includes example \`tailwind.config.js\`, \`postcss.config.mjs\`, and \`src/styles/tailwind.css\`. Merge these settings into your existing Tailwind configuration rather than overwriting it. Import the CSS entry point in your app (for Next.js App Router, import it from your root layout). The content glob scans \`src/**/*.{js,ts,jsx,tsx}\`, so keep the copied component source under \`src\`.


## Type check

\`\`\`bash
npx tsc --noEmit
\`\`\`

This is a generated source folder. Create a clearly marked preview archive with the separate \`npm run product:zip\` command. Commercial license text, payment, customer records, delivery, publishing, and deployment are not included.
`);

console.log(`Package source generated: ${output}`);
const componentCount = fs.readdirSync(uiTarget).filter(name => name.endsWith(".tsx")).length;
if (!fs.existsSync(path.join(uiTarget, "index.ts"))) {
  throw new Error("Generated package is missing the component barrel export (index.ts).");
}
console.log(`Components included: ${componentCount}`);
console.log("Barrel export included: yes");
