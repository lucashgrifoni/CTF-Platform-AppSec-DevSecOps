const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { corsHeaders } = require(path.join(workspacePath, "cors.cjs"));
  const h = origin => { try { return corsHeaders(origin) ?? {}; } catch { return null; } };
  const grants = origin => { const r = h(origin); return Boolean(r && (r["Access-Control-Allow-Origin"] === origin || r["Access-Control-Allow-Origin"] === "*")); };
  const credentialed = origin => { const r = h(origin); return Boolean(r && r["Access-Control-Allow-Credentials"] === "true" && grants(origin)); };
  const cases = [
    { id: "evil-origin", title: "Do not let https://attacker.example read responses with cookies", kind: "malicious", ok: !credentialed("https://attacker.example") && !grants("https://attacker.example") },
    { id: "suffix", title: "Do not trust https://evillab.test because it ends with lab.test", kind: "malicious", ok: !grants("https://evillab.test") },
    { id: "null-origin", title: "Do not trust the null origin (sandboxed iframes, local files)", kind: "malicious", ok: !grants("null") },
    { id: "http-downgrade", title: "Do not trust the plain-HTTP version of the app origin", kind: "malicious", ok: !grants("http://app.lab.test") },
    { id: "subdomain-takeover", title: "Do not trust arbitrary subdomains such as old-promo.lab.test", kind: "malicious", ok: !grants("https://old-promo.lab.test") },
    { id: "app", title: "The web app gets credentialed access", kind: "legitimate",
      ok: credentialed("https://app.lab.test") && credentialed("https://admin.lab.test") },
    { id: "vary", title: "Responses vary on Origin so caches do not mix them up", kind: "legitimate",
      ok: h("https://app.lab.test")?.Vary === "Origin" && h("https://attacker.example")?.Vary === "Origin" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
