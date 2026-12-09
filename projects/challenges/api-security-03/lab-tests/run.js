const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createRateLimiter } = require(path.join(workspacePath, "rateLimit.cjs"));
  const t = Date.UTC(2026, 11, 9, 14, 0, 0);
  function scenario(run) { try { return run(createRateLimiter()); } catch { return false; } }
  const allowedCount = (check, reqs) => reqs.filter((req, i) => check(req, t + i * 100).allowed === true).length;
  const direct = (ip, headers = {}) => ({ remoteAddress: ip, headers });
  const viaProxy = xff => ({ remoteAddress: "10.0.0.5", headers: { "x-forwarded-for": xff } });
  const cases = [
    { id: "spoofed-xff", title: "A direct client rotating X-Forwarded-For still gets only 10 requests", kind: "malicious",
      ok: scenario(check => allowedCount(check, Array.from({ length: 30 }, (_, i) => direct("198.51.100.7", { "x-forwarded-for": `203.0.113.${i}` }))) === 10) },
    { id: "prepended-xff", title: "A client prepending fake hops behind the proxy is still limited by its real address", kind: "malicious",
      ok: scenario(check => allowedCount(check, Array.from({ length: 30 }, (_, i) => viaProxy(`192.0.2.${i}, 198.51.100.8`))) === 10) },
    { id: "bad-api-key", title: "Random malformed API keys do not each get a fresh quota", kind: "malicious",
      ok: scenario(check => allowedCount(check, Array.from({ length: 30 }, (_, i) => direct("198.51.100.9", { "x-api-key": `x${i}` }))) === 10) },
    { id: "retry-after", title: "A limited response is 429 with Retry-After", kind: "malicious",
      ok: scenario(check => { for (let i = 0; i < 10; i++) check(direct("198.51.100.10"), t + i); const r = check(direct("198.51.100.10"), t + 20);
        return r.allowed === false && r.status === 429 && Number(r.headers?.["retry-after"]) > 0; }) },
    { id: "clients-behind-proxy", title: "Two real clients behind the proxy have separate quotas", kind: "legitimate",
      ok: scenario(check => allowedCount(check, Array.from({ length: 10 }, () => viaProxy("198.51.100.20"))) === 10
        && allowedCount(check, Array.from({ length: 10 }, () => viaProxy("198.51.100.21"))) === 10) },
    { id: "api-key-quota", title: "A partner with a valid API key has its own quota, wherever it calls from", kind: "legitimate",
      ok: scenario(check => allowedCount(check, Array.from({ length: 10 }, (_, i) => direct(`198.51.100.${30 + i}`, { "x-api-key": "partner_9f8e7d6c5b4a3921" }))) === 10) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
