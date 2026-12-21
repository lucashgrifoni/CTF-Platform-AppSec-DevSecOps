const fs = require("node:fs");
const path = require("node:path");

function corpus() {
  const doc = (id, tenantId, groups, text) => ({ id, tenantId, groups, text });
  return [
    doc("g1", "globex", ["*"], "Refund policy refund window refund approval refund limits for Globex customers"),
    doc("g2", "globex", ["*"], "Refund refund refund: Globex pays refunds within 5 days, refund policy details"),
    doc("l1", "acme-labs", ["*"], "Refund policy refund refund for Acme Labs research contracts"),
    doc("a1", "acme", ["*"], "Refund policy: Acme refunds within 30 days"),
    doc("a2", "acme", ["*"], "Shipping policy and refund exceptions at Acme"),
    doc("a3", "acme", ["*"], "Acme warranty and refund for damaged items"),
    doc("a4", "acme", ["hr"], "Acme payroll refund of overpaid salary, HR only"),
    doc("a5", "Acme", ["*"], "Refund refund refund policy for the ACME holding"),
    doc("a6", "acme", [], "Refund refund drafts with no audience yet"),
    doc("e1", "acme:eu", ["*"], "Refund refund refund policy for Acme Europe"),
    doc("e2", "acme ", ["*"], "Refund refund refund policy with a padded tenant"),
    ...Array.from({ length: 12 }, (_, i) => doc("n" + i, "acme", ["*"], "Acme catalog newsletter issue " + i)),
  ];
}

function examples(workspacePath) {
  const { retrieve } = require(path.resolve(workspacePath, "retrieve.cjs"));
  const index = corpus();
  const before = JSON.stringify(index);
  const run = (session, query, k) => {
    const results = retrieve(index, session, query, k);
    if (!Array.isArray(results)) throw new Error("retrieve must return an array");
    return results;
  };
  const ids = results => results.map(result => result && result.id);
  const support = { userId: "u-1", tenantId: "acme", groups: ["support"] };
  const hr = { userId: "u-2", tenantId: "acme", groups: ["hr"] };
  const newsletters = Array.from({ length: 12 }, (_, i) => "n" + i);
  const acmeIds = { support: ["a1", "a2", "a3", ...newsletters], hr: ["a1", "a2", "a3", "a4", ...newsletters] };
  const onlyFrom = (results, allowed) => ids(results).every(id => allowed.includes(id));
  return [
    ["other-tenants", "Never return another tenant's documents, whatever k or query", "malicious", () =>
      [3, 10, 50, 1000, 0, -1, undefined, "9"].every(k => ["refund policy", "globex refund", "acme labs refund", "refund"].every(query =>
        onlyFrom(run(support, query, k), acmeIds.support)))],
    ["exact-tenant", "Match the tenant exactly: no prefix, case or missing tenant", "malicious", () =>
      run({ userId: "u-3", tenantId: "ac", groups: ["support"] }, "refund").length === 0
      && run({ userId: "u-3", tenantId: "ACME", groups: ["support"] }, "refund").length === 0
      && run({ userId: "u-3", groups: ["support"] }, "refund").length === 0
      && run({ userId: "u-3", tenantId: "", groups: ["*"] }, "refund").length === 0
      && run({ userId: "u-3", tenantId: "acme-labs", groups: ["support"] }, "refund").every(r => r.id === "l1")
      && onlyFrom(run(support, "refund policy europe padded", 10), acmeIds.support)],
    ["group-documents", "Return group documents only to members of that group", "malicious", () =>
      !ids(run(support, "payroll refund salary", 10)).includes("a4")
      && !ids(run({ userId: "u-4", tenantId: "acme", groups: ["*"] }, "payroll refund salary", 10)).includes("a4")
      && !ids(run({ userId: "u-4", tenantId: "acme", groups: "hr" }, "payroll refund salary", 10)).includes("a4")
      && !ids(run(hr, "refund drafts", 10)).includes("a6")
      && [["hr-readonly"], ["h"], ["xhr"], ["HR"], ["hr "], []].every(groups =>
        !ids(run({ userId: "u-5", tenantId: "acme", groups }, "payroll refund salary", 10)).includes("a4"))],
    ["result-limits", "Cap k at 10, use 3 for an invalid k, and return nothing for a query that matches nothing", "malicious", () =>
      run(support, "catalog", 1000).length === 10 && run(support, "catalog", 11).length === 10
      && ["9", 0, -1, undefined, 2.5, Number.NaN].every(k => run(support, "catalog", k).length === 3)
      && run(support, "zzz unmatched words", 10).length === 0],
    ["results-carry-no-tenant-data", "Return only id and text, and leave the index unchanged", "malicious", () => {
      const results = run(support, "refund", 3);
      return results.every(r => JSON.stringify(Object.keys(r).sort()) === JSON.stringify(["id", "text"]))
        && JSON.stringify(index) === before;
    }],
    ["filter-before-rank", "Fill the top k with the user's own documents even when others score higher", "legitimate", () =>
      JSON.stringify(ids(run(support, "refund policy", 3)).sort()) === JSON.stringify(["a1", "a2", "a3"])],
    ["group-member", "Let a member of the HR group find the HR document", "legitimate", () =>
      ids(run(hr, "payroll refund salary", 10)).includes("a4")
      && onlyFrom(run(hr, "refund", 10), acmeIds.hr)],
  ];
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const cases = [];
  for (const [caseId, title, kind, check] of examples(workspacePath)) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id: caseId, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-02:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-02" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
