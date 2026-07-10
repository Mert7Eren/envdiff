import os from "node:os";

export function collectSystem(): Record<string, string> {
  return {
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    cpus: String(os.cpus().length),
    memory_gb: (os.totalmem() / 1024 ** 3).toFixed(1),
    shell: process.env.SHELL ?? process.env.ComSpec ?? "unknown",
    node_runtime: process.version,
    locale: Intl.DateTimeFormat().resolvedOptions().locale,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
