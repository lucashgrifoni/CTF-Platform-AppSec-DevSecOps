const fs = require("node:fs");
const path = require("node:path");

const knownMethods = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let config = {};
  try { config = JSON.parse(fs.readFileSync(path.join(workspacePath, "gateway.json"), "utf8")); } catch { config = {}; }
  const routes = Array.isArray(config.routes) ? config.routes : [];
  const route = p => routes.find(r => r.path === p);
  const nonHealth = routes.filter(r => r.path !== "/health");
  const cases = [
    { id: "admin-auth", title: "The admin routes require a JWT with the admin scope", kind: "malicious",
      ok: route("/admin/*")?.auth === "jwt" && route("/admin/*")?.requiredScope === "admin" },
    { id: "every-route-auth", title: "Every route except /health requires authentication", kind: "malicious",
      ok: nonHealth.length >= 4 && nonHealth.every(r => r.auth && r.auth !== "none") },
    { id: "methods", title: "No route accepts every method or TRACE", kind: "malicious",
      ok: routes.length > 0 && routes.every(r => Array.isArray(r.methods) && r.methods.length > 0 && r.methods.every(m => knownMethods.has(m))) },
    { id: "rate-limits", title: "Every route has a rate limit", kind: "malicious",
      ok: routes.length > 0 && routes.every(r => Number.isInteger(r.rateLimitPerMinute) && r.rateLimitPerMinute > 0) },
    { id: "body-limits", title: "Every route caps the request body (uploads at 10 MB)", kind: "malicious",
      ok: routes.length > 0 && routes.every(r => Number.isInteger(r.maxBodyKb) && r.maxBodyKb >= 0 && r.maxBodyKb <= 10240) },
    { id: "tls-upstream", title: "Every upstream is HTTPS", kind: "malicious",
      ok: routes.length > 0 && routes.every(r => /^https:\/\//.test(String(r.upstream))) },
    { id: "health-public", title: "The health check stays public for the load balancer", kind: "legitimate",
      ok: route("/health")?.auth === "none" && route("/health").methods?.includes("GET") },
    { id: "orders-unchanged", title: "Orders keep their methods, JWT auth and upstream", kind: "legitimate",
      ok: JSON.stringify(route("/orders/*")?.methods) === JSON.stringify(["GET", "POST"]) && route("/orders/*")?.auth === "jwt"
        && route("/orders/*")?.upstream === "https://orders.internal.lab.test" && Boolean(route("/uploads")) && Boolean(route("/legacy/*")) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
