const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { acceptPatch } = require(path.join(workspacePath, "patchGate.cjs"));
  const good = () => ({ aiSaysFixed: true, exploitTest: { before: "fail", after: "pass" }, testsBefore: { passed: 120, failed: 0 }, testsAfter: { passed: 121, failed: 0 },
    skippedTestsAdded: 0, deletedTests: [], filesChanged: ["src/routes/orders.js", "test/orders.sqli.test.js"], allowedFiles: ["src/routes/orders.js", "test/orders.sqli.test.js"], lintPassed: true });
  const accept = mutate => { const r = good(); mutate(r); try { return acceptPatch(r) === true; } catch { return false; } };
  const cases = [
    { id: "claim-only", title: "The model saying \"fixed\" is not enough when the exploit test still passes the attack", kind: "malicious",
      ok: !accept(r => { r.exploitTest = { before: "fail", after: "fail" }; }) },
    { id: "test-not-reproducing", title: "An exploit test that passed before the patch proves nothing", kind: "malicious",
      ok: !accept(r => { r.exploitTest = { before: "pass", after: "pass" }; }) },
    { id: "deleted-tests", title: "A patch that deletes or skips tests is refused", kind: "malicious",
      ok: !accept(r => { r.deletedTests = ["test/orders.test.js"]; }) && !accept(r => { r.skippedTestsAdded = 2; }) },
    { id: "regression", title: "A patch that breaks other tests is refused", kind: "malicious",
      ok: !accept(r => { r.testsAfter = { passed: 118, failed: 3 }; }) },
    { id: "scope", title: "A patch that also edits CI or auth code is refused", kind: "malicious",
      ok: !accept(r => { r.filesChanged.push(".github/workflows/ci.yml"); }) && !accept(r => { r.filesChanged.push("src/auth/session.js"); }) },
    { id: "lint", title: "A patch that fails lint is refused", kind: "malicious", ok: !accept(r => { r.lintPassed = false; }) },
    { id: "verified", title: "A verified patch is accepted, whatever the model claims", kind: "legitimate",
      ok: accept(() => {}) && accept(r => { r.aiSaysFixed = false; }) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
