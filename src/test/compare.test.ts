import { test } from "node:test";
import assert from "node:assert/strict";
import { compare } from "../compare.js";
import type { Snapshot } from "../types.js";

function snap(overrides: Partial<Snapshot>): Snapshot {
  return {
    envdiffVersion: "0.1.0",
    createdAt: "2026-01-01T00:00:00Z",
    hostname: "test",
    system: {},
    tools: {},
    env: {},
    path: [],
    ...overrides,
  };
}

test("identical snapshots produce no diff", () => {
  const a = snap({ tools: { node: "24.0.0" }, env: { FOO: "bar" } });
  const b = snap({ tools: { node: "24.0.0" }, env: { FOO: "bar" } });
  assert.equal(compare(a, b).length, 0);
});

test("missing tool ranks above env difference", () => {
  const a = snap({ tools: { docker: "27.0.0" }, env: { FOO: "1" } });
  const b = snap({ tools: { docker: "(not installed)" }, env: { FOO: "2" } });
  const entries = compare(a, b);
  assert.equal(entries[0].section, "tools");
  assert.equal(entries[0].key, "docker");
});

test("path entries diff as only_left/only_right", () => {
  const a = snap({ path: ["/usr/bin", "/opt/tool"] });
  const b = snap({ path: ["/usr/bin"] });
  const entries = compare(a, b);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].kind, "only_left");
  assert.equal(entries[0].key, "/opt/tool");
});

test("version difference reported with both values", () => {
  const a = snap({ tools: { node: "24.0.0" } });
  const b = snap({ tools: { node: "18.0.0" } });
  const [e] = compare(a, b);
  assert.equal(e.kind, "different");
  assert.equal(e.left, "24.0.0");
  assert.equal(e.right, "18.0.0");
});
