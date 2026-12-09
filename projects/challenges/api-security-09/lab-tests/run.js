const fs = require("node:fs");
const path = require("node:path");

const spec = {"openapi": "3.1.0", "info": {"title": "Lab Orders API", "version": "2.3.0"}, "paths": {"/orders/{id}": {"get": {"responses": {"200": {"content": {"application/json": {"schema": {"type": "object", "required": ["id", "status", "totalCents"], "properties": {"id": {"type": "string"}, "status": {"type": "string"}, "totalCents": {"type": "integer"}}}}}}}}}, "/orders": {"get": {"responses": {"200": {"content": {"application/json": {"schema": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string"}, "status": {"type": "string"}}}}}}}}}}}};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { findDrift } = require(path.join(workspacePath, "contractTest.cjs"));
  const call = (method, p, body, status = 200) => ({ method, path: p, status, body });
  const kinds = observed => { try { return (findDrift(JSON.parse(JSON.stringify(spec)), observed) ?? []).map(f => f.kind); } catch { return null; } };
  const has = (observed, kind) => Boolean(kinds(observed)?.includes(kind));
  const good = { id: "o-42", status: "paid", totalCents: 4990 };
  const cases = [
    { id: "shadow-endpoint", title: "Report an undocumented debug endpoint", kind: "malicious",
      ok: has([call("GET", "/internal/debug/orders", { dump: true })], "undocumented-endpoint") },
    { id: "extra-field", title: "Report a field the contract does not document (a leak)", kind: "malicious",
      ok: has([call("GET", "/orders/42", { ...good, customerSsn: "000-00-0000" })], "undocumented-field") },
    { id: "nested-extra", title: "Report an undocumented field inside list items", kind: "malicious",
      ok: has([call("GET", "/orders", [{ id: "o-1", status: "paid", cardNumber: "4111" }])], "undocumented-field") },
    { id: "wrong-type", title: "Report totalCents sent as a string", kind: "malicious",
      ok: has([call("GET", "/orders/42", { ...good, totalCents: "4990" })], "wrong-type") },
    { id: "undocumented-method", title: "Report DELETE on a path that only documents GET", kind: "malicious",
      ok: has([call("DELETE", "/orders/42", {}, 200)], "undocumented-endpoint") },
    { id: "templated-path", title: "Match /orders/42 against /orders/{id} and report nothing for a conforming body", kind: "legitimate",
      ok: kinds([call("GET", "/orders/42", good), call("GET", "/orders", [{ id: "o-1", status: "paid" }])])?.length === 0 },
    { id: "missing-required", title: "Report a missing required field", kind: "legitimate",
      ok: has([call("GET", "/orders/43", { id: "o-43", status: "paid" })], "missing-required") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
