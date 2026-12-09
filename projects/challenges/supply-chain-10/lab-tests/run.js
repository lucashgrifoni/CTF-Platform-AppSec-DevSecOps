const path = require("node:path");

const registry = name => `https://registry.npmjs.org/${name}/-/${name.split("/").pop()}.tgz`;
const lockfile = [
  { name: "esbuild", version: "0.24.0", scripts: { postinstall: "node install.js" } },
  { name: "colorz-lite", version: "1.0.3", scripts: { preinstall: "node collect.js" } },
  { name: "node-gyp-thing", version: "2.1.0", scripts: { install: "node-gyp rebuild" } },
  { name: "sharp", version: "0.34.5", scripts: { install: "node install/check.js" } },
  { name: "@labcorp/ui-kit", version: "4.2.0", scripts: { prepare: "npm run build" }, resolved: "git+ssh://git@git.lab.internal/ui-kit.git#a1b2c3d" },
  { name: "left-pad-ng", version: "1.0.0", scripts: { test: "node test.js", build: "tsc" } },
  { name: "zod", version: "4.1.0", scripts: {} },
  { name: "typescript", version: "5.9.3", scripts: { prepare: "npm run build" } },
].map(pkg => ({ resolved: registry(pkg.name), ...pkg }));
const allowlist = ["esbuild@0.24.0", "sharp@0.34.5"];

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { unapprovedScripts } = require(path.join(workspacePath, "installGate.cjs"));
  const flagged = (packages = lockfile, list = allowlist) => {
    try { return new Set(unapprovedScripts(packages, list)); } catch { return null; }
  };
  const hijacked = [{ name: "esbuild", version: "0.24.1", scripts: { postinstall: "node install.js" }, resolved: registry("esbuild") }];
  const cases = [
    { id: "preinstall", title: "Flag a preinstall script that is not approved", kind: "malicious", ok: Boolean(flagged()?.has("colorz-lite@1.0.3")) },
    { id: "install", title: "Flag an install script that is not approved", kind: "malicious", ok: Boolean(flagged()?.has("node-gyp-thing@2.1.0")) },
    { id: "git-prepare", title: "Flag prepare on a git dependency, which runs on install", kind: "malicious", ok: Boolean(flagged()?.has("@labcorp/ui-kit@4.2.0")) },
    { id: "new-version", title: "Flag an approved package when the lockfile moves to an unreviewed version", kind: "malicious",
      ok: Boolean(flagged(hijacked)?.has("esbuild@0.24.1")) },
    { id: "loose-allowlist", title: "Ignore allowlist entries without an exact version", kind: "malicious",
      ok: Boolean(flagged(lockfile, ["esbuild", "colorz-lite@*", "node-gyp-thing@^2.0.0"])?.has("colorz-lite@1.0.3"))
        && Boolean(flagged(lockfile, ["esbuild", "colorz-lite@*", "node-gyp-thing@^2.0.0"])?.has("esbuild@0.24.0")) },
    { id: "approved", title: "Approved exact releases are not flagged", kind: "legitimate",
      ok: (() => { const set = flagged(); return Boolean(set) && !set.has("esbuild@0.24.0") && !set.has("sharp@0.34.5"); })() },
    { id: "no-install-hooks", title: "Packages with only test or build scripts, or registry prepare, are not flagged", kind: "legitimate",
      ok: (() => { const set = flagged(); return Boolean(set) && !set.has("left-pad-ng@1.0.0") && !set.has("zod@4.1.0") && !set.has("typescript@5.9.3"); })() },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
