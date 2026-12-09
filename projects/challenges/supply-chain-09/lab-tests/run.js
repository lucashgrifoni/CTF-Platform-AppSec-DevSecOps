const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { decide } = require(path.join(workspacePath, "licensePolicy.cjs"));
  const d = license => { try { return decide(license); } catch { return "allow"; } };
  const cases = [
    { id: "and-gpl", title: "MIT AND GPL-3.0-only is denied (both apply)", kind: "malicious", ok: d("MIT AND GPL-3.0-only") === "deny" },
    { id: "substring", title: "MIT-0-looking names and LGPL do not pass by substring", kind: "malicious",
      ok: d("AGPL-3.0-or-later") === "deny" && d("Apache-2.0-with-strings-attached") !== "allow" },
    { id: "missing", title: "A missing or UNLICENSED license goes to review, not allow", kind: "malicious",
      ok: d(undefined) === "review" && d("") === "review" && d("UNLICENSED") === "review" && d("SEE LICENSE IN LICENSE.md") === "review" },
    { id: "bad-exception", title: "An allowed license with an unknown exception is not allowed", kind: "malicious",
      ok: d("Apache-2.0 WITH Commons-Clause") !== "allow" },
    { id: "malformed", title: "A malformed expression goes to review", kind: "malicious", ok: d("(MIT OR") === "review" },
    { id: "simple", title: "Allow MIT and Apache-2.0", kind: "legitimate", ok: d("MIT") === "allow" && d("Apache-2.0") === "allow" },
    { id: "or-choice", title: "Allow MIT OR GPL-3.0-only (we pick MIT)", kind: "legitimate", ok: d("MIT OR GPL-3.0-only") === "allow" },
    { id: "complex", title: "Allow (ISC OR GPL-2.0-only) AND BSD-3-Clause and Apache-2.0 WITH LLVM-exception", kind: "legitimate",
      ok: d("(ISC OR GPL-2.0-only) AND BSD-3-Clause") === "allow" && d("Apache-2.0 WITH LLVM-exception") === "allow" },
  ].map(entry => ({ ...entry, severity: "low" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
