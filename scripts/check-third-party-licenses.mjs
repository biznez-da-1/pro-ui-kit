#!/usr/bin/env node
/**
 * Inventories exact installed package versions and declared license metadata.
 * This is a screening report, not legal clearance or a substitute for notices review.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lockPath = path.join(root, "package-lock.json");
if (!fs.existsSync(lockPath)) {
  throw new Error("package-lock.json is required for an exact dependency inventory.");
}

const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const entries = Object.entries(lock.packages ?? {})
  .filter(([key]) => key.startsWith("node_modules/"))
  .map(([key, lockEntry]) => {
    const manifestPath = path.join(root, key, "package.json");
    if (!fs.existsSync(manifestPath)) {
      return { path: key, name: lockEntry.name ?? key.split("/").at(-1), version: lockEntry.version ?? "unknown", license: null, error: "Installed package manifest missing" };
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const license = typeof manifest.license === "string"
      ? manifest.license
      : Array.isArray(manifest.licenses)
        ? manifest.licenses.map(item => typeof item === "string" ? item : item?.type).filter(Boolean).join(" OR ")
        : null;
    return {
      name: manifest.name ?? lockEntry.name ?? key.split("/").at(-1),
      version: manifest.version ?? lockEntry.version ?? "unknown",
      license,
      repository: typeof manifest.repository === "string" ? manifest.repository : manifest.repository?.url ?? null,
      licenseFile: ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING", "NOTICE"].find(name => fs.existsSync(path.join(root, key, name))) ?? null,
      error: license ? null : "No declared license metadata found"
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

const unresolved = entries.filter(entry => entry.error);
const outputDir = path.join(root, "dist");
fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, "third-party-license-inventory.json");
fs.writeFileSync(outputPath, JSON.stringify({
  generatedAt: new Date().toISOString(),
  packageLockVersion: lock.lockfileVersion,
  packageCount: entries.length,
  unresolvedCount: unresolved.length,
  entries
}, null, 2) + "\n");

console.log(`Inventoried ${entries.length} exact installed package versions.`);
console.log(`Report: ${path.relative(root, outputPath)}`);
if (unresolved.length) {
  for (const entry of unresolved) console.error(`UNRESOLVED: ${entry.name}@${entry.version}: ${entry.error}`);
  process.exitCode = 1;
} else {
  console.log("Every installed package declares license metadata. Human review of license texts and compatibility is still required.");
}
