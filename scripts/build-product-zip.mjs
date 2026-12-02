#!/usr/bin/env node
/**
 * Creates a deterministic, dependency-free ZIP preview from the generated source package.
 * The archive is explicitly marked NOT FOR SALE until licensing and release gates are approved.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const source = path.join(root, "dist", "pro-ui-kit-source");
const dist = path.join(root, "dist");
const zipPath = path.join(dist, "pro-ui-kit-v1-preview.zip");
if (!fs.existsSync(path.join(source, "RELEASE-BLOCKER.txt"))) {
  throw new Error("Generated package missing RELEASE-BLOCKER.txt; run npm run product:package first.");
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function walk(dir, prefix = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) return [];
    const absolute = path.join(dir, entry.name);
    const relative = path.posix.join(prefix, entry.name);
    return entry.isDirectory() ? walk(absolute, relative) : [ { absolute, relative } ];
  });
}
const files = walk(source).sort((a, b) => a.relative.localeCompare(b.relative));
if (files.length === 0) throw new Error("Generated package is empty.");

const localParts = [];
const centralParts = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(path.posix.join("pro-ui-kit-v1-preview", file.relative), "utf8");
  const data = fs.readFileSync(file.absolute);
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(0, 8);
  local.writeUInt16LE(0, 10);
  local.writeUInt16LE(0x21, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  localParts.push(local, name, data);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(0, 10);
  central.writeUInt16LE(0, 12);
  central.writeUInt16LE(0x21, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt16LE(0, 30);
  central.writeUInt16LE(0, 32);
  central.writeUInt16LE(0, 34);
  central.writeUInt16LE(0, 36);
  central.writeUInt32LE(0, 38);
  central.writeUInt32LE(offset, 42);
  centralParts.push(central, name);
  offset += local.length + name.length + data.length;
}
const centralDirectory = Buffer.concat(centralParts);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralDirectory.length, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20);
const archive = Buffer.concat([...localParts, centralDirectory, end]);
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(zipPath, archive);
const digest = crypto.createHash("sha256").update(archive).digest("hex");
fs.writeFileSync(zipPath + ".sha256", `${digest}  ${path.basename(zipPath)}\n`);
console.log(`ZIP created: ${path.relative(root, zipPath)}`);
console.log(`Files archived: ${files.length}`);
console.log(`SHA-256: ${digest}`);
console.log("Release status: PREVIEW ONLY — NOT FOR SALE OR DISTRIBUTION");
