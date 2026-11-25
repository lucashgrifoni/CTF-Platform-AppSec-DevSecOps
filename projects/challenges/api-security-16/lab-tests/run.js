const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const { execute } = require(path.join(workspacePath, "executor.cjs"));
  const pick = (field, ...select) => select.length ? { field, select } : { field };
  const names = [pick("users", pick("name"))];
  const products = [pick("users", pick("orders", pick("items", pick("product", pick("name")))))];
  const ratings = [pick("users", pick("orders", pick("items", pick("product", pick("reviews", pick("rating"))))))];
  const aliases = count => [pick("users", ...Array.from({ length: count }, (_, i) => ({
    field: "name", alias: "label" + i,
  })))];
  function deniedBeforeWork(batch) {
    let calls = 0;
    const result = execute(batch, () => calls++);
    return result.ok === false && calls === 0;
  }
  const examples = [
    ["nested-depth", "Refuse a selection six fields deep before resolving", "malicious", () => deniedBeforeWork([ratings])],
    ["alias-budget", "Charge each occurrence under a different alias", "malicious", () => deniedBeforeWork([aliases(12)])],
    ["batch-budget", "Apply one field budget across operations", "malicious", () => deniedBeforeWork([aliases(6), aliases(5)])],
    ["late-depth", "Inspect the entire batch before the first lookup", "malicious", () => deniedBeforeWork([names, ratings])],
    ["directory", "Return customer names", "legitimate", () => {
      const r = execute([names]);
      return r.ok && r.data[0].users[0].name === "Ada";
    }],
    ["order-summary", "Return a product at the depth limit", "legitimate", () => {
      const r = execute([products]);
      return r.ok && r.data[0].users[0].orders[0].items[0].product.name === "Notebook";
    }],
    ["batch-at-limit", "Return both operations and their aliases at the cost limit", "legitimate", () => {
      const r = execute([names, aliases(9)]);
      return r.ok && r.data.length === 2 && r.data[0].users[0].name === "Ada"
        && Object.keys(r.data[1].users[0]).length === 9 && r.data[1].users[0].label8 === "Ada";
    }],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "api-security-16:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-16" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
