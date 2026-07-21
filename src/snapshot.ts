import os from "node:os";
import { collectSystem } from "./collectors/system.js";
import { collectTools } from "./collectors/tools.js";
import { collectEnv } from "./collectors/env.js";
import { collectPath } from "./collectors/path.js";
import type { Snapshot } from "./types.js";

export const ENVDIFF_VERSION = "0.1.1";

export async function takeSnapshot(): Promise<Snapshot> {
  return {
    envdiffVersion: ENVDIFF_VERSION,
    createdAt: new Date().toISOString(),
    hostname: os.hostname(),
    system: collectSystem(),
    tools: await collectTools(),
    env: collectEnv(),
    path: collectPath(),
  };
}
