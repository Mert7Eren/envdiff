/**
 * `envdiff init-ci` — write a GitHub Actions workflow that captures a snapshot
 * of the CI runner's environment on every run and uploads it as an artifact.
 * Download the artifact, then: envdiff compare mine.json ci-snapshot.json
 */
export const CI_WORKFLOW = `name: envdiff snapshot

on:
  workflow_dispatch:
  push:
    branches: [main, master]

jobs:
  snapshot:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Capture environment snapshot
        run: npx envdiff-cli snapshot -o ci-snapshot.json
      - uses: actions/upload-artifact@v4
        with:
          name: envdiff-snapshot
          path: ci-snapshot.json
`;

export const CI_HELP_AFTER = `Workflow written. Next:
  1. Commit and push it — every run uploads an 'envdiff-snapshot' artifact.
  2. Download the artifact from the run page (or: gh run download -n envdiff-snapshot).
  3. envdiff compare mine.json ci-snapshot.json
`;
