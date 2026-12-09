const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { issueToken, authenticate } = require(path.join(workspacePath, "tokens.cjs"));
  const secret = Buffer.alloc(32, 3);
  const now = Date.UTC(2026, 11, 9, 14, 0, 0);
  const valid = issueToken(secret, "partner-17", now + 3_600_000);
  const auth = (headers, query = {}) => { try { return authenticate(secret, { headers, query }, now); } catch { return null; } };
  const sig = valid.split(".")[2];
  const cases = [
    { id: "expired", title: "Reject a correctly signed token that expired", kind: "malicious",
      ok: auth({ authorization: `Bearer ${issueToken(secret, "partner-17", now - 1000)}` }) === null },
    { id: "truncated-signature", title: "Reject a token with a truncated or empty signature", kind: "malicious",
      ok: auth({ authorization: `Bearer partner-17.${now + 3_600_000}.${sig.slice(0, 4)}` }) === null
        && auth({ authorization: `Bearer admin.${now + 3_600_000}.` }) === null },
    { id: "tampered-user", title: "Reject a token whose user was changed", kind: "malicious",
      ok: auth({ authorization: `Bearer admin.${now + 3_600_000}.${sig}` }) === null },
    { id: "query-string", title: "Ignore a token passed in the URL query string", kind: "malicious",
      ok: auth({}, { token: valid }) === null },
    { id: "extra-parts", title: "Reject a token with extra dot-separated parts", kind: "malicious",
      ok: auth({ authorization: `Bearer ${valid}.extra` }) === null },
    { id: "valid", title: "Accept a valid, unexpired token in the Authorization header", kind: "legitimate",
      ok: auth({ authorization: `Bearer ${valid}` }) === "partner-17" },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
