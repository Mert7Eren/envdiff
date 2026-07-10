# envdiff

[![CI](https://github.com/Mert7Eren/envdiff/actions/workflows/ci.yml/badge.svg)](https://github.com/Mert7Eren/envdiff/actions/workflows/ci.yml)

**Solve "works on my machine" in 30 seconds.**

Snapshot a dev environment on two machines, diff them, and see the differences ranked by how likely they are to be the culprit — tool versions first, env noise last. Secrets are masked before anything touches disk.

<!-- TODO: demo.gif here before launch -->

## Why

"Works on my machine" is never magic. It's a different Node version, a missing tool on PATH, or one env var. Finding *which one* by hand takes an hour. `envdiff` finds it in seconds.

## Install

```bash
npx envdiff-cli snapshot -o mine.json
```

No install needed. (Or `npm i -g envdiff-cli`.)

## Usage

```bash
# On your machine (where it works)
envdiff snapshot -o mine.json

# On the machine where it breaks (send them the one-liner)
npx envdiff-cli snapshot -o theirs.json

# Anywhere — compare
envdiff compare mine.json theirs.json
```

Output:

```
7 difference(s) — most suspicious first
left = merts-laptop, right = ci-runner

[tools]
  ~ node: v24.18.0 → v18.19.0
  - docker (only left)
[system]
  ~ platform: win32 → linux
[env]
  ~ NODE_ENV: development → production
...
```

Exit code is `1` when differences exist (diff convention), so it drops into scripts and CI.

## What gets captured

| Section | Contents |
|---|---|
| system | OS, arch, CPU count, RAM, shell, locale, timezone |
| tools | Versions of 24 common dev tools (node, python, go, docker, git, ...) |
| env | Environment variables — **values matching secret patterns are masked** |
| path | Deduplicated PATH entries |

## Security

Env values are masked by name pattern (`*KEY*`, `*TOKEN*`, `*SECRET*`, ...) **and** by value shape (long high-entropy strings), before the snapshot is written. Review the JSON before sharing anyway — it's your environment.

## Roadmap

- [ ] `--ci` mode: compare against a GitHub Actions runner profile
- [ ] Custom tool probes via `.envdiffrc`
- [x] `envdiff compare --json` machine-readable output

## License

MIT
