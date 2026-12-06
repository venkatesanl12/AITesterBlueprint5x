#!/usr/bin/env node
/**
 * Refreshes the machine-maintained repository map in the root README.
 * Uses only tracked paths, so generated files and local secrets are excluded.
 * Keep this script dependency-free so it runs on a standard GitHub runner.
 */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");

const readmePath = "README.md";
const start = "<!-- AUTO-README-INDEX:START -->";
const end = "<!-- AUTO-README-INDEX:END -->";
const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

const roots = [...new Set(tracked
  .map((file) => file.split("/")[0])
  .filter((name) => /^Chapter[_0-9]/i.test(name) || /^output$/i.test(name)))]
  .sort((a, b) => a.localeCompare(b));

function link(label, target) {
  return "[" + label + "](<" + encodeURI(target) + ">)";
}

const lines = [
  "## Repository map (auto-generated)",
  "",
  "This index is refreshed by GitHub Actions from tracked repository files. Add a tracked project folder or a README.md, INDEX.md, package.json, or vercel.json file and the map will reflect it on the next qualifying push.",
  "",
];

for (const root of roots) {
  const files = tracked.filter((file) => file.startsWith(root + "/"));
  const subdirs = [...new Set(files
    .map((file) => file.slice(root.length + 1).split("/"))
    .filter((parts) => parts.length > 1)
    .map((parts) => parts[0]))].sort((a, b) => a.localeCompare(b));

  lines.push("### " + link(root, root + "/"));
  for (const subdir of subdirs) {
    lines.push("- " + link(subdir, root + "/" + subdir + "/"));
  }

  const keyFiles = files.filter((file) => {
    const name = file.split("/").pop();
    return ["README.md", "INDEX.md", "package.json", "vercel.json"].includes(name)
      || ((root.includes("n8n") || root.includes("Flaky_TestCase"))
          && name.endsWith(".json"));
  }).sort((a, b) => a.localeCompare(b));

  if (keyFiles.length) {
    lines.push("", "<details>", "<summary>Key documentation, configuration and workflow files</summary>", "");
    for (const file of keyFiles) {
      lines.push("- " + link(file.slice(root.length + 1), file));
    }
    lines.push("", "</details>");
  }
  lines.push("");
}

const generated = [start, ...lines, end].join("\n");
const readme = fs.readFileSync(readmePath, "utf8");
const startAt = readme.indexOf(start);
const endAt = readme.indexOf(end);

if (startAt === -1 || endAt === -1 || endAt < startAt) {
  throw new Error("README auto-index markers are missing or out of order.");
}

const updated = readme.slice(0, startAt) + generated + readme.slice(endAt + end.length);
if (updated !== readme) {
  fs.writeFileSync(readmePath, updated);
  console.log("README repository map updated.");
} else {
  console.log("README repository map is already up to date.");
}
