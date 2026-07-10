import { test } from "node:test";
import assert from "node:assert/strict";
import { collectEnv } from "../collectors/env.js";
import { collectPath } from "../collectors/path.js";

test("masks values with sensitive names", () => {
  const env = collectEnv({ API_KEY: "abc123", GITHUB_TOKEN: "ghp_xxxx", HOME: "/home/u" });
  assert.match(env.API_KEY, /^<masked:/);
  assert.match(env.GITHUB_TOKEN, /^<masked:/);
  assert.equal(env.HOME, "/home/u");
});

test("masks high-entropy values regardless of name", () => {
  const env = collectEnv({ INNOCENT: "aB3dE6gH9jK2mN5pQ8sT1vW4yZ7x" });
  assert.match(env.INNOCENT, /^<masked:/);
});

test("excludes PATH and session noise", () => {
  const env = collectEnv({ PATH: "/usr/bin", PWD: "/tmp", FOO: "bar" });
  assert.equal(env.PATH, undefined);
  assert.equal(env.PWD, undefined);
  assert.equal(env.FOO, "bar");
});

test("collectPath dedupes and drops empties", () => {
  const sep = process.platform === "win32" ? ";" : ":";
  const entries = collectPath(["/a", "/b", "/a", ""].join(sep));
  assert.deepEqual(entries, ["/a", "/b"]);
});
