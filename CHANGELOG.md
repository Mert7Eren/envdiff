# Changelog

All notable changes to this project are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## [0.1.1] — 2026-07-21

### Fixed

- `init-ci` generated workflow used old package name `envdiff-cli` instead of
  `envdiffer` — the CI snapshot step would fail on `npx envdiff-cli`.
- README demo GIF used a relative path (`docs/envdiff-demo.gif`) that doesn't
  render on npmjs.com. Changed to absolute GitHub raw URL.

## [0.1.0]

Initial release: snapshot and compare dev environments across machines.
Tool versions, env vars (masked), PATH entries, system info.
Ranked diff output — most likely culprit first.
