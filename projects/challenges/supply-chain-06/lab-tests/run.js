const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { review } = require(path.join(workspacePath, "dependencyReview.cjs"));
  const now = Date.UTC(2026, 11, 9, 12, 0, 0);
  const good = { name: "zod", version: "4.1.12", previousVersion: "4.1.11", license: "MIT", advisories: [], publishedAt: "2026-11-20T10:00:00Z", scorecard: 7.8 };
  const allowed = (...changes) => { try { return review(changes, now).allowed === true; } catch { return true; } };
  const cases = [
    { id: "high-advisory", title: "Block a package with a high-severity advisory", kind: "malicious",
      ok: !allowed({ ...good, name: "lab-yaml", advisories: [{ id: "GHSA-lab1-xxxx-yyyy", severity: "high" }] }) },
    { id: "license", title: "Block a license that is not on the allow list", kind: "malicious",
      ok: !allowed({ ...good, name: "lab-pdf", license: "AGPL-3.0-only" }) && !allowed({ ...good, name: "lab-nolicense", license: undefined }) },
    { id: "fresh-release", title: "Block a version published less than 72 hours ago", kind: "malicious",
      ok: !allowed({ ...good, name: "lab-colors", version: "2.0.1", publishedAt: "2026-12-08T22:00:00Z" }) },
    { id: "downgrade", title: "Block a downgrade to an older version", kind: "malicious",
      ok: !allowed({ ...good, version: "3.9.0", previousVersion: "4.1.11" }) },
    { id: "low-scorecard", title: "Block an unmaintained package with a low Scorecard", kind: "malicious",
      ok: !allowed({ ...good, name: "lab-legacy-utils", scorecard: 1.9 }) },
    { id: "uppercase-severity", title: "Block a CRITICAL advisory written in upper case", kind: "malicious",
      ok: !allowed({ ...good, advisories: [{ id: "GHSA-lab2-xxxx-yyyy", severity: "CRITICAL" }] }) },
    { id: "clean-update", title: "Allow a clean patch update", kind: "legitimate", ok: allowed(good) },
    { id: "moderate-ok", title: "Allow a package with only a moderate advisory and an Apache-2.0 license", kind: "legitimate",
      ok: allowed({ ...good, name: "lab-http", license: "Apache-2.0", advisories: [{ id: "GHSA-lab3-xxxx-yyyy", severity: "moderate" }] }) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
