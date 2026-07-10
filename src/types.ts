export interface Snapshot {
  envdiffVersion: string;
  createdAt: string;
  hostname: string;
  system: Record<string, string>;
  tools: Record<string, string>;
  env: Record<string, string>;
  path: string[];
}

export type DiffKind = "only_left" | "only_right" | "different";

export interface DiffEntry {
  section: "system" | "tools" | "env" | "path";
  key: string;
  kind: DiffKind;
  left: string | null;
  right: string | null;
  /** 0 = most suspicious, higher = less likely to matter */
  rank: number;
}
