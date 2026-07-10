import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

/** Tools probed by default. Each entry: [command, version args]. */
const PROBES: Array<[string, string[]]> = [
  ["node", ["--version"]],
  ["npm", ["--version"]],
  ["pnpm", ["--version"]],
  ["yarn", ["--version"]],
  ["bun", ["--version"]],
  ["deno", ["--version"]],
  ["python", ["--version"]],
  ["python3", ["--version"]],
  ["pip", ["--version"]],
  ["uv", ["--version"]],
  ["go", ["version"]],
  ["rustc", ["--version"]],
  ["cargo", ["--version"]],
  ["java", ["-version"]],
  ["dotnet", ["--version"]],
  ["ruby", ["--version"]],
  ["php", ["--version"]],
  ["git", ["--version"]],
  ["docker", ["--version"]],
  ["kubectl", ["version", "--client", "--short"]],
  ["terraform", ["--version"]],
  ["make", ["--version"]],
  ["gcc", ["--version"]],
  ["clang", ["--version"]],
];

const VERSION_RE = /\d+\.\d+(\.\d+)?(-[\w.]+)?/;

async function probe(cmd: string, args: string[]): Promise<string | null> {
  try {
    const { stdout, stderr } = await run(cmd, args, {
      timeout: 5000,
      windowsHide: true,
    });
    const out = (stdout || stderr).split(/\r?\n/)[0] ?? "";
    const m = out.match(VERSION_RE);
    return m ? m[0] : out.trim() || null;
  } catch {
    return null; // not installed or not on PATH
  }
}

export async function collectTools(): Promise<Record<string, string>> {
  const results = await Promise.all(
    PROBES.map(async ([cmd, args]) => [cmd, await probe(cmd, args)] as const),
  );
  const tools: Record<string, string> = {};
  for (const [cmd, version] of results) {
    tools[cmd] = version ?? "(not installed)";
  }
  return tools;
}
