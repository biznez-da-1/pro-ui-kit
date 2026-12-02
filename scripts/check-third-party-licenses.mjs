#!/usr/bin/env node
/**
 * Inventories exact installed package versions and declared license metadata.
 * This is screening only, not legal clearance or a substitute for notice review.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lockPath = path.join(root, "package-lock.json");
if (!fs.existsSync(lockPath)) throw new Error("package-lock.json is required.");

const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const entries = [];
let notInstalled = 0;

for (const [key, lockEntry] of Object.entries(lock.packages ?? {})) {
  if (!key.startsWith("node_modules/")) continue;
  const packagePath = path.join(root, key);
  const manifestPath = path.join(packagePath, "package.json");

  // npm lockfiles include optional/platform-specific packages that are not
  // installed on the current runner. They are not part of this installed tree.
  if (!fs.existsSync(manifestPath)) {
    notInstalled++;
    continue;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const licenseFile = ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING", "NOTICE"]
    .find(name => fs.existsSync(path.join(packagePath, name))) ?? null;
  const declaredLicense = typeof manifest.license === "string"
    ? manifest.license
    : Array.isArray(manifest.licenses)
      ? manifest.licenses.map(item => typeof item === "string" ? item : item?.type).filter(Boolean).join(" OR ")
      : null;

  entries.push({
    name: manifest.name ?? lockEntry.name ?? key.split("/").at(-1),
    version: manifest.version ?? lockEntry.version ?? "unknown",
    license: declaredLicense ?? (licenseFile ? "SEE LICENSE FILE (metadata missing)" : null),
    licenseMetadataDeclared: Boolean(declaredLicense),
    repository: typeof manifest.repository === "string" ? manifest.repository : manifest.repository?.url ?? null,
    licenseFile,
    error: declaredLicense || licenseFile ? null : "No license metadata or common license file found"
  });
}

entries.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
const unresolved = entries.filter(entry => entry.error);
const outputDir = path.join(root, "dist");
fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.resolve(root, process.argv[2] ?? path.join("dist", "third-party-license-inventory.json"));
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify({
  generatedAt: new Date().toISOString(),
  packageLockVersion: lock.lockfileVersion,
  installedPackageCount: entries.length,
  lockfileEntriesNotInstalledOnRunner: notInstalled,
  unresolvedCount: unresolved.length,
  entries
}, null, 2) + "\n");

console.log(`Inventoried ${entries.length} installed package versions; ${notInstalled} lockfile entries are not installed on this runner.`);
console.log(`Report: ${path.relative(root, outputPath)}`);
if (unresolved.length) {
  for (const entry of unresolved) console.error(`UNRESOLVED: ${entry.name}@${entry.version}: ${entry.error}`);
  process.exitCode = 1;
} else {
  console.log("Installed packages have license metadata or a common license file. Human compatibility and notice review is still required.");
}
