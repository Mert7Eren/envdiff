import type { Snapshot, DiffEntry } from "./types.js";

/**
 * Ranking heuristic: differences most likely to cause "works on my machine"
 * come first. Tool version differences beat env noise.
 */
function rank(entry: Omit<DiffEntry, "rank">): number {
  if (entry.section === "tools") {
    // A tool missing on one side is the #1 suspect.
    return entry.kind === "different" ? 1 : 0;
  }
  if (entry.section === "system") return 2;
  if (entry.section === "path") return 3;
  // env vars commonly used to change behavior rank above generic ones
  if (/^(NODE_|PYTHON|JAVA_|GO|RUST|DOCKER_|CI$|DEBUG)/i.test(entry.key)) return 4;
  return 5;
}

function diffRecord(
  section: DiffEntry["section"],
  left: Record<string, string>,
  right: Record<string, string>,
): DiffEntry[] {
  const out: DiffEntry[] = [];
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    const l = left[key] ?? null;
    const r = right[key] ?? null;
    if (l === r) continue;
    const kind = l === null ? "only_right" : r === null ? "only_left" : "different";
    const base = { section, key, kind, left: l, right: r } as const;
    out.push({ ...base, rank: rank(base) });
  }
  return out;
}

export function compare(left: Snapshot, right: Snapshot): DiffEntry[] {
  const entries: DiffEntry[] = [
    ...diffRecord("system", left.system, right.system),
    ...diffRecord("tools", left.tools, right.tools),
    ...diffRecord("env", left.env, right.env),
  ];

  const leftPath = new Set(left.path);
  const rightPath = new Set(right.path);
  for (const p of left.path) {
    if (!rightPath.has(p)) {
      entries.push({ section: "path", key: p, kind: "only_left", left: p, right: null, rank: 3 });
    }
  }
  for (const p of right.path) {
    if (!leftPath.has(p)) {
      entries.push({ section: "path", key: p, kind: "only_right", left: null, right: p, rank: 3 });
    }
  }

  return entries.sort((a, b) => a.rank - b.rank || a.section.localeCompare(b.section) || a.key.localeCompare(b.key));
}
