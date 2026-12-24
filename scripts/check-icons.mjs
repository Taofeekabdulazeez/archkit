#!/usr/bin/env node
/**
 * Verifies that the icon registry in popup/popup.js matches the SVG files on
 * disk under images/.
 *
 * Manifest V3 cannot enumerate a packaged extension's own files at runtime, so
 * the registry has to be a hand-written list. That list silently drifted once
 * already: "Cache icon.svg" shipped in images/software but was never added to
 * popup.js, so it could not be browsed, searched or copied. This script makes
 * that class of drift loud.
 *
 * It also checks that every key in ICON_ALIASES names a real icon label, so
 * renaming an icon cannot silently orphan its search aliases.
 *
 * Usage:  node scripts/check-icons.mjs
 * Exits 0 when in sync, 1 otherwise.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CATEGORIES = ["software", "hardware"];

function registryEntries() {
  const source = readFileSync(join(root, "popup/popup.js"), "utf8");
  const entries = [];
  const pattern =
    /\{\s*label:\s*"([^"]+)",\s*src:\s*"\.\.\/(images\/[^"]+)"\s*,?\s*\}/g;

  for (const [, label, src] of source.matchAll(pattern)) {
    entries.push({ label, src });
  }

  return entries;
}

function aliasKeys() {
  const source = readFileSync(join(root, "popup/popup.js"), "utf8");
  const start = source.indexOf("const ICON_ALIASES = {");
  if (start < 0) {
    return null;
  }

  const end = source.indexOf("\n};", start);
  const block = source.slice(start, end);
  const keys = [];

  // Keys are either quoted ("AI Model") or bare identifiers (Database).
  for (const [, quoted, bare] of block.matchAll(
    /^\s{2}(?:"([^"]+)"|([A-Za-z_$][\w$]*)):\s*\[/gm,
  )) {
    keys.push(quoted ?? bare);
  }

  return keys;
}

function diskFiles() {
  return CATEGORIES.flatMap((category) =>
    readdirSync(join(root, "images", category))
      .filter((name) => name.endsWith(".svg"))
      .map((name) => `images/${category}/${name}`),
  );
}

const entries = registryEntries();
const registered = new Set(entries.map((entry) => entry.src));
const onDisk = new Set(diskFiles());
const problems = [];

for (const src of onDisk) {
  if (!registered.has(src)) {
    problems.push(`on disk but unregistered (invisible in the popup): ${src}`);
  }
}

for (const src of registered) {
  if (!onDisk.has(src)) {
    problems.push(`registered but missing on disk (broken tile): ${src}`);
  }
}

// Every asset follows "<Label> icon.svg", so a label that disagrees with its
// filename means one of the two was edited without the other.
for (const { label, src } of entries) {
  const expected = `${label} icon.svg`;
  const actual = src.split("/").pop();
  if (actual !== expected) {
    problems.push(`label/filename mismatch: "${label}" -> ${actual}`);
  }
}

const keys = aliasKeys();
if (keys === null) {
  problems.push("could not locate ICON_ALIASES in popup/popup.js");
} else {
  const labels = new Set(entries.map((entry) => entry.label));
  for (const key of keys) {
    if (!labels.has(key)) {
      problems.push(`ICON_ALIASES key is not an icon label: "${key}"`);
    }
  }

  const dupeKeys = keys.filter((key, i, all) => all.indexOf(key) !== i);
  for (const key of new Set(dupeKeys)) {
    problems.push(`ICON_ALIASES key appears twice: "${key}"`);
  }
}

const duplicates = entries
  .map((entry) => entry.src)
  .filter((src, i, all) => all.indexOf(src) !== i);
for (const src of new Set(duplicates)) {
  problems.push(`registered more than once: ${src}`);
}

if (problems.length > 0) {
  console.error(`icon registry out of sync (${problems.length} problem(s)):`);
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  process.exit(1);
}

console.log(
  `icon registry in sync: ${entries.length} entries, ${onDisk.size} files, ` +
    `${keys?.length ?? 0} aliased`,
);
