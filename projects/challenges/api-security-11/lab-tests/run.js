const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { apiHeaders } = require(path.join(workspacePath, "apiHeaders.cjs"));
  const get = route => {
    try {
      const h = apiHeaders(route) ?? {};
      return Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), String(v)]));
    } catch { return null; }
  };
  const account = get({ path: "/api/me", authenticated: true });
  const catalog = get({ path: "/api/catalog", authenticated: false, publicCache: true });
  const cases = [
    { id: "no-store", title: "Authenticated responses are not stored by browsers or shared caches", kind: "malicious",
      ok: Boolean(account) && /\bno-store\b/.test(account["cache-control"] ?? "") },
    { id: "authenticated-public-flag", title: "A route marked publicCache but authenticated is still no-store", kind: "malicious",
      ok: /\bno-store\b/.test(get({ path: "/api/orders", authenticated: true, publicCache: true })?.["cache-control"] ?? "") },
    { id: "nosniff", title: "Browsers may not sniff JSON as HTML or script", kind: "malicious",
      ok: account?.["x-content-type-options"] === "nosniff" && /application\/json/.test(account["content-type"] ?? "") },
    { id: "csp", title: "A JSON response opened as a page can run no script and cannot be framed", kind: "malicious",
      ok: /default-src 'none'/.test(account?.["content-security-policy"] ?? "") && /frame-ancestors 'none'/.test(account?.["content-security-policy"] ?? "") },
    { id: "fingerprint", title: "The framework and version are not advertised", kind: "malicious", ok: Boolean(account) && !("x-powered-by" in account) && !("server" in account) },
    { id: "hsts", title: "Clients are told to use HTTPS only", kind: "malicious", ok: /max-age=\d{7,}/.test(account?.["strict-transport-security"] ?? "") },
    { id: "public-cache", title: "The public catalog can still be cached", kind: "legitimate",
      ok: Boolean(catalog) && /\bpublic\b/.test(catalog["cache-control"] ?? "") && /max-age=\d+/.test(catalog["cache-control"] ?? "") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
