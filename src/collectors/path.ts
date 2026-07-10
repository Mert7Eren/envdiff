import path from "node:path";

export function collectPath(raw: string | undefined = process.env.PATH): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const entries: string[] = [];
  for (const entry of raw.split(path.delimiter)) {
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    entries.push(trimmed);
  }
  return entries;
}
