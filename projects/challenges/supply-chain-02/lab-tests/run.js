const path = require("node:path");

const popular = ["express", "lodash", "react", "react-dom", "preact", "chalk", "axios", "@types/node", "webpack", "commander", "dotenv", "eslint", "prettier", "typescript"];

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { flagTyposquats } = require(path.join(workspacePath, "typosquat.cjs"));
  const flags = names => {
    try { return new Map(flagTyposquats(names, popular).map(entry => [entry.name, entry.lookalike])); } catch { return null; }
  };
  const flaggedAs = (name, lookalike) => flags([name])?.get(name) === lookalike;
  const cases = [
    { id: "extra-letter", title: "Flag expresss as a look-alike of express", kind: "malicious", ok: flaggedAs("expresss", "express") },
    { id: "swapped-letters", title: "Flag lodahs as a look-alike of lodash", kind: "malicious", ok: flaggedAs("lodahs", "lodash") },
    { id: "digit-for-letter", title: "Flag cha1k and c0mmander as look-alikes", kind: "malicious",
      ok: flaggedAs("cha1k", "chalk") && flaggedAs("c0mmander", "commander") },
    { id: "separator", title: "Flag react_dom and reactdom as look-alikes of react-dom", kind: "malicious",
      ok: flaggedAs("react_dom", "react-dom") && flaggedAs("reactdom", "react-dom") },
    { id: "scope-squat", title: "Flag @types-node and types-node as look-alikes of @types/node", kind: "malicious",
      ok: flaggedAs("@types-node", "@types/node") && flaggedAs("types-node", "@types/node") },
    { id: "trusted-names", title: "Do not flag the trusted packages themselves", kind: "legitimate",
      ok: flags(popular)?.size === 0 },
    { id: "unrelated-names", title: "Do not flag unrelated or internal names", kind: "legitimate",
      ok: flags(["lab-report-kit", "@labcorp/billing-core", "zod", "vitest", "reactive-store", "express-rate-limit"])?.size === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-02" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
