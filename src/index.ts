#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { takeSnapshot, ENVDIFF_VERSION } from "./snapshot.js";
import { compare } from "./compare.js";
import { renderSnapshotSummary, renderDiff } from "./render.js";
import type { Snapshot } from "./types.js";

const HELP = `envdiff ${ENVDIFF_VERSION} — solve "works on my machine"

Usage:
  envdiff snapshot [-o file.json]   Capture this machine's environment
  envdiff compare <left> <right>    Diff two snapshots, ranked by suspicion
    --json                          Machine-readable output
  envdiff init-ci                   Add a GitHub Actions workflow that snapshots your CI runner
  envdiff --version | --help

Examples:
  envdiff snapshot -o mine.json        # on your machine
  envdiff snapshot -o theirs.json      # on the machine where it breaks
  envdiff compare mine.json theirs.json
`;

async function loadSnapshot(file: string): Promise<Snapshot> {
  const raw = await readFile(file, "utf-8");
  // Tolerate UTF-8 BOM — PowerShell's Out-File and many Windows editors add one.
  const parsed = JSON.parse(raw.replace(/^﻿/, ""));
  if (!parsed.envdiffVersion || !parsed.tools) {
    throw new Error(`${file} is not an envdiff snapshot`);
  }
  return parsed as Snapshot;
}

async function main(): Promise<number> {
  const [cmd, ...args] = process.argv.slice(2);

  switch (cmd) {
    case "snapshot": {
      const oIdx = args.indexOf("-o");
      const outFile = oIdx !== -1 ? args[oIdx + 1] : null;
      const snap = await takeSnapshot();
      if (outFile) {
        await writeFile(outFile, JSON.stringify(snap, null, 2));
        console.log(renderSnapshotSummary(snap));
        console.log(`\nSaved to ${outFile}`);
      } else {
        console.log(JSON.stringify(snap, null, 2));
      }
      return 0;
    }
    case "compare": {
      const json = args.includes("--json");
      const [leftFile, rightFile] = args.filter((a) => a !== "--json");
      if (!leftFile || !rightFile) {
        console.error("Usage: envdiff compare <left.json> <right.json> [--json]");
        return 2;
      }
      const [left, right] = await Promise.all([loadSnapshot(leftFile), loadSnapshot(rightFile)]);
      const entries = compare(left, right);
      if (json) {
        console.log(JSON.stringify({ left: left.hostname, right: right.hostname, differences: entries }, null, 2));
      } else {
        console.log(renderDiff(entries, left.hostname, right.hostname));
      }
      return entries.length > 0 ? 1 : 0; // diff-style exit code
    }
    case "init-ci": {
      const { mkdir } = await import("node:fs/promises");
      const target = ".github/workflows/envdiff.yml";
      const { CI_WORKFLOW, CI_HELP_AFTER } = await import("./ci.js");
      await mkdir(".github/workflows", { recursive: true });
      await writeFile(target, CI_WORKFLOW, { flag: "wx" }).catch((e: NodeJS.ErrnoException) => {
        if (e.code === "EEXIST") throw new Error(`${target} already exists — delete it first`);
        throw e;
      });
      console.log(CI_HELP_AFTER);
      return 0;
    }
    case "--version":
    case "-v":
      console.log(ENVDIFF_VERSION);
      return 0;
    default:
      console.log(HELP);
      return cmd && cmd !== "--help" && cmd !== "-h" ? 2 : 0;
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(`error: ${err instanceof Error ? err.message : err}`);
    process.exit(2);
  },
);
