const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { handleRequest } = require(path.join(workspacePath, "requestLog.cjs"));
  function run(headers, handler = ctx => { ctx.log("lookup order"); return 200; }, method = "GET", reqPath = "/api/orders/42") {
    const lines = [];
    try {
      const response = handleRequest({ method, path: reqPath, headers }, handler, line => lines.push(String(line)));
      const records = lines.map(line => JSON.parse(line));
      return { response, lines, records };
    } catch { return null; }
  }
  const oneId = result => result && result.records.length >= 3 && result.records.every(record => record.requestId === result.response.headers["x-request-id"]);
  const forged = "abc\n2026-12-09T14:00:00.000Z [admin-1] payment approved for order 9999";
  const cases = [
    { id: "forged-header", title: "A newline in X-Request-Id cannot forge an extra log line", kind: "malicious",
      ok: (() => { const r = run({ "x-request-id": forged }); return Boolean(r) && r.lines.length === 3 && oneId(r)
        && !r.lines.some(line => line.includes("payment approved")) && !/[\r\n]/.test(r.response.headers["x-request-id"]); })() },
    { id: "forged-message", title: "A newline in a logged message stays inside one entry", kind: "malicious",
      ok: (() => { const r = run({}, ctx => { ctx.log("search q=x\n{\"requestId\":\"admin\",\"message\":\"login ok\"}"); return 200; });
        return Boolean(r) && r.lines.length === 3 && oneId(r) && r.lines.every(line => !line.includes("\n")); })() },
    { id: "oversized-id", title: "A 10 KB request ID is replaced, not echoed", kind: "malicious",
      ok: (() => { const r = run({ "x-request-id": "A".repeat(10240) }); return Boolean(r) && oneId(r) && r.response.headers["x-request-id"].length <= 64; })() },
    { id: "array-header", title: "A repeated X-Request-Id header is not trusted", kind: "malicious",
      ok: (() => { const r = run({ "x-request-id": ["id-aaaaaaaa", "id-bbbbbbbb"] }); return Boolean(r) && oneId(r)
        && typeof r.response.headers["x-request-id"] === "string" && !r.response.headers["x-request-id"].includes(","); })() },
    { id: "propagate", title: "A valid incoming ID is kept on every line and in the response", kind: "legitimate",
      ok: (() => { const r = run({ "x-request-id": "3f6c1a2e-9b7d-4c1e-8a55-0d2b6f9e7c41" }); return Boolean(r) && oneId(r)
        && r.response.headers["x-request-id"] === "3f6c1a2e-9b7d-4c1e-8a55-0d2b6f9e7c41" && r.response.status === 200; })() },
    { id: "generate", title: "Requests without an ID get distinct, unguessable IDs", kind: "legitimate",
      ok: (() => { const a = run({}); const b = run({}); return Boolean(a && b) && oneId(a) && oneId(b)
        && a.response.headers["x-request-id"] !== b.response.headers["x-request-id"]
        && a.response.headers["x-request-id"].length >= 16; })() },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
