import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Grader quality for cicd-security-02, one of only 5 of the 120 published challenges that
 * ship code to fix.
 *
 * Both of its graders carried the same rule: `/secrets\./i.test(raw) && /echo/i.test(raw)`
 * — two independent substring tests over the whole file, true together for unrelated
 * reasons. Reproduced through the CLI:
 *
 *   - The starter ships the comment "# Insecure (educational): do not log secrets." and
 *     the line `echo "Starting build..."`. A participant who performed exactly the
 *     documented remediation was failed with a *critical* finding, with nothing to
 *     suggest the blocker was the starter's own comment.
 *   - `echo "TOKEN=${{ github.token }}"` contains no "secrets.", so swapping that one
 *     expression passed with full marks — the same credential, the same build log.
 */

const repoRoot = path.resolve(__dirname, "../../../");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { findSecretLogLeaks, findExcessivePermissions, stripComments } = require(
  path.join(repoRoot, "projects", "challenges", "cicd-security-02", "validator", "secretLogDetection.js"),
) as {
  findSecretLogLeaks: (raw: string) => Array<{ line: number; text: string }>;
  findExcessivePermissions: (raw: string) => boolean;
  stripComments: (line: string) => string;
};

const REMEDIATED = `name: ci
on:
  push:
    branches: [ "main" ]

# Insecure (educational): excessive permissions.
permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build
        run: |
          echo "Starting build..."
          # Insecure (educational): do not log secrets.
          echo "Done."
`;

describe("cicd-security-02 secret-in-logs detection", () => {
  it("does not fail a correctly remediated workflow because of the starter's own comments", () => {
    expect(findSecretLogLeaks(REMEDIATED)).toEqual([]);
    expect(findExcessivePermissions(REMEDIATED)).toBe(false);
  });

  it("still catches the leak the challenge ships", () => {
    const leaks = findSecretLogLeaks('        run: echo "TOKEN=${{ secrets.GITHUB_TOKEN }}"');
    expect(leaks).toHaveLength(1);
  });

  it.each([
    ['echo "TOKEN=${{ github.token }}"', "github.token is the same credential"],
    ['echo "${{ secrets.MY_DEPLOY_KEY }}"', "any secrets.* expression"],
    ["printf '%s' $GITHUB_TOKEN", "a shell env reference"],
    ['echo "${AWS_SECRET_ACCESS_KEY}"', "a braced env reference"],
  ])("catches %s (%s)", (line) => {
    expect(findSecretLogLeaks(line)).toHaveLength(1);
  });

  it("does not fire on a secret that never reaches a log sink", () => {
    // Passing a secret to a step as env is the correct pattern, not a leak.
    expect(findSecretLogLeaks("        env:\n          TOKEN: ${{ secrets.GITHUB_TOKEN }}")).toEqual([]);
  });

  it("does not fire on a harmless echo", () => {
    expect(findSecretLogLeaks('echo "Starting build..."')).toEqual([]);
  });

  it("reports the offending line number so the message is actionable", () => {
    const raw = ["name: ci", "jobs:", '  run: echo "${{ secrets.X }}"'].join("\n");
    expect(findSecretLogLeaks(raw)[0].line).toBe(3);
  });

  describe("comment stripping", () => {
    it("removes a trailing comment", () => {
      expect(stripComments('echo "hi" # do not log secrets.').trim()).toBe('echo "hi"');
    });

    it("keeps a # that is inside a quoted string", () => {
      expect(stripComments('echo "issue #42"')).toBe('echo "issue #42"');
    });
  });

  it("ignores permissions mentioned only in a comment", () => {
    expect(findExcessivePermissions("# permissions: write-all is insecure\npermissions:\n  contents: read")).toBe(
      false,
    );
    expect(findExcessivePermissions("permissions: write-all")).toBe(true);
  });
});
