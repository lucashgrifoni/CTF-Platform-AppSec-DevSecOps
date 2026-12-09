const path = require("node:path");

const dfd = {
  components: ["browser", "api", "orders-db", "payment-provider"],
  flows: [
    { id: "F1", from: "browser", to: "api", crossesBoundary: true },
    { id: "F2", from: "api", to: "orders-db", crossesBoundary: false },
    { id: "F3", from: "api", to: "payment-provider", crossesBoundary: true },
  ],
};
const t = (id, target, stride, extra = {}) => ({ id, target, stride, description: `${stride} on ${target}`, mitigation: "Mutual TLS and request signing with key rotation", ...extra });

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { reviewThreatModel } = require(path.join(workspacePath, "threatReview.cjs"));
  const review = threats => { try { return reviewThreatModel(JSON.parse(JSON.stringify(dfd)), threats); } catch { return null; } };
  const accepted = (threats, id) => Boolean(review(threats)?.accepted?.includes(id));
  const base = [t("T1", "F1", "Spoofing"), t("T2", "F3", "Tampering")];
  const cases = [
    { id: "phantom-component", title: "Reject a threat against a component that is not in the design", kind: "malicious",
      ok: !accepted([...base, t("T9", "admin-portal", "Elevation of privilege")], "T9") },
    { id: "bad-category", title: "Reject a threat with an invented category", kind: "malicious", ok: !accepted([...base, t("T8", "api", "Prompt magic")], "T8") },
    { id: "no-mitigation", title: "Reject a threat without an actionable mitigation", kind: "malicious",
      ok: !accepted([...base, t("T7", "orders-db", "Information disclosure", { mitigation: "TBD" })], "T7") },
    { id: "duplicates", title: "Reject a repeated threat", kind: "malicious",
      ok: (() => { const r = review([...base, t("T6", "F1", "Spoofing")]); return Boolean(r) && r.accepted.includes("T1") && !r.accepted.includes("T6"); })() },
    { id: "uncovered-boundary", title: "Report a boundary-crossing flow with no threats", kind: "malicious",
      ok: JSON.stringify(review([t("T1", "F1", "Spoofing")])?.uncoveredFlows) === JSON.stringify(["F3"]) },
    { id: "complete", title: "A grounded model covering every boundary flow is accepted with no gaps", kind: "legitimate",
      ok: (() => { const r = review([...base, t("T3", "orders-db", "Information disclosure")]); return Boolean(r) && r.accepted.length === 3 && r.uncoveredFlows.length === 0; })() },
  ].map(entry => ({ ...entry, severity: "low" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
