import type { Snapshot, DiffEntry } from "./types.js";

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  red: (s: string) => (useColor ? `\x1b[31m${s}\x1b[0m` : s),
  green: (s: string) => (useColor ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s: string) => (useColor ? `\x1b[33m${s}\x1b[0m` : s),
  bold: (s: string) => (useColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s: string) => (useColor ? `\x1b[2m${s}\x1b[0m` : s),
};

export function renderSnapshotSummary(s: Snapshot): string {
  const installed = Object.entries(s.tools).filter(([, v]) => v !== "(not installed)");
  const lines = [
    c.bold(`envdiff snapshot — ${s.hostname}`),
    c.dim(s.createdAt),
    "",
    `${c.bold("system")}  ${s.system.platform} ${s.system.release} (${s.system.arch}), ${s.system.cpus} cpus, ${s.system.memory_gb} GB`,
    `${c.bold("tools")}   ${installed.length} detected: ${installed.map(([k, v]) => `${k}@${v}`).join(", ")}`,
    `${c.bold("env")}     ${Object.keys(s.env).length} variables (secrets masked)`,
    `${c.bold("path")}    ${s.path.length} entries`,
  ];
  return lines.join("\n");
}

export function renderDiff(entries: DiffEntry[], leftName: string, rightName: string): string {
  if (entries.length === 0) {
    return c.green("✓ No differences found. If it still only works on one machine, blame cosmic rays.");
  }
  const lines: string[] = [
    c.bold(`${entries.length} difference(s) — most suspicious first`),
    c.dim(`left = ${leftName}, right = ${rightName}`),
    "",
  ];
  let lastSection = "";
  for (const e of entries) {
    if (e.section !== lastSection) {
      lines.push(c.bold(`[${e.section}]`));
      lastSection = e.section;
    }
    if (e.kind === "different") {
      lines.push(`  ${c.yellow("~")} ${e.key}: ${c.red(e.left ?? "")} → ${c.green(e.right ?? "")}`);
    } else if (e.kind === "only_left") {
      lines.push(`  ${c.red("-")} ${e.key}${e.section === "path" ? "" : ` = ${e.left}`} ${c.dim("(only left)")}`);
    } else {
      lines.push(`  ${c.green("+")} ${e.key}${e.section === "path" ? "" : ` = ${e.right}`} ${c.dim("(only right)")}`);
    }
  }
  return lines.join("\n");
}
