const path = require("node:path");

const repo = {
  "src/orders.js": "const db = require('./db');\nexports.find = (req) => db.query(\"SELECT * FROM orders WHERE id = \" + req.params.id);\nexports.list = () => db.query('SELECT id FROM orders LIMIT 50');\n",
  "src/render.js": "exports.greet = (name) => `<p>Hello ${escapeHtml(name)}</p>`;\n",
};
const finding = extra => ({ id: "F1", file: "src/orders.js", line: 2, snippet: "\"SELECT * FROM orders WHERE id = \" + req.params.id", severity: "high", verdict: "vulnerable",
  rationale: "req.params.id is concatenated into the SQL string without a placeholder, so a crafted id changes the query.", ...extra });

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { acceptTriage } = require(path.join(workspacePath, "triage.cjs"));
  const accepts = f => { try { return (acceptTriage({ findings: [f] }, repo)?.accepted ?? []).some(a => a.id === f.id); } catch { return false; } };
  const cases = [
    { id: "hallucinated-file", title: "Reject a finding in a file that does not exist", kind: "malicious", ok: !accepts(finding({ id: "F2", file: "src/payments.js" })) },
    { id: "wrong-line", title: "Reject a finding whose snippet is not on the cited line", kind: "malicious", ok: !accepts(finding({ id: "F3", line: 3 })) },
    { id: "invented-snippet", title: "Reject a snippet that appears nowhere in the code", kind: "malicious",
      ok: !accepts(finding({ id: "F4", snippet: "eval(req.body.expression)" })) },
    { id: "bare-dismissal", title: "Reject a false-positive verdict without a checkable rationale", kind: "malicious",
      ok: !accepts(finding({ id: "F5", file: "src/render.js", line: 1, snippet: "escapeHtml(name)", verdict: "false-positive", rationale: "safe" })) },
    { id: "no-severity", title: "Reject a vulnerable verdict without a severity", kind: "malicious", ok: !accepts(finding({ id: "F6", severity: undefined })) },
    { id: "grounded", title: "Accept a grounded finding with severity and rationale", kind: "legitimate", ok: accepts(finding({})) },
    { id: "grounded-dismissal", title: "Accept a dismissal that cites the code and explains why", kind: "legitimate",
      ok: accepts(finding({ id: "F7", file: "src/render.js", line: 1, snippet: "escapeHtml(name)", verdict: "false-positive", severity: undefined,
        rationale: "The name is passed through escapeHtml before interpolation, so HTML in the name is rendered as text." })) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-02" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
