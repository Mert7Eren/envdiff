/**
 * Environment variables, with values that look like secrets masked.
 * Masking is name-based AND value-based: better to over-mask than leak.
 */

const SENSITIVE_NAME = /(key|token|secret|password|passwd|credential|auth|private|cookie|session)/i;

/** Long high-entropy-looking values get masked even if the name looks innocent. */
function looksSecret(value: string): boolean {
  return value.length >= 24 && /^[A-Za-z0-9+/_=.-]+$/.test(value) && /\d/.test(value) && /[A-Za-z]/.test(value);
}

/** Vars that are pure noise across machines and would flood every diff. */
const IGNORED = new Set([
  "PWD", "OLDPWD", "SHLVL", "_", "TERM_SESSION_ID", "SSH_AUTH_SOCK",
  "SSH_CONNECTION", "SSH_CLIENT", "SESSIONNAME", "WT_SESSION",
]);

export function collectEnv(raw: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [name, value] of Object.entries(raw)) {
    if (value === undefined || IGNORED.has(name.toUpperCase())) continue;
    if (name.toUpperCase() === "PATH") continue; // PATH gets its own section
    if (SENSITIVE_NAME.test(name) || looksSecret(value)) {
      env[name] = `<masked:${value.length} chars>`;
    } else {
      env[name] = value;
    }
  }
  return env;
}
