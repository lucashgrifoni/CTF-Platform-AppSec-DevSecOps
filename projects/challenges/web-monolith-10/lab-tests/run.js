const path = require("node:path");

function csp(value) {
  const directives = {};
  for (const part of String(value ?? "").split(";")) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) directives[name.toLowerCase()] = sources;
  }
  return directives;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { pageHeaders } = require(path.join(workspacePath, "pageHeaders.cjs"));
  let h = null;
  try { h = Object.fromEntries(Object.entries(pageHeaders() ?? {}).map(([k, v]) => [k.toLowerCase(), String(v)])); } catch { h = null; }
  const policy = csp(h?.["content-security-policy"]);
  const scripts = policy["script-src"] ?? policy["default-src"] ?? [];
  const cases = [
    { id: "csp-inline", title: "Injected inline script and eval are blocked by CSP", kind: "malicious",
      ok: scripts.length > 0 && !scripts.includes("'unsafe-inline'") && !scripts.includes("'unsafe-eval'") && !scripts.includes("*") && !scripts.some(s => /^https?:$|^data:$/.test(s)) },
    { id: "csp-object-base", title: "Plugins and <base> injection are blocked", kind: "malicious",
      ok: (policy["object-src"] ?? []).includes("'none'") && (policy["base-uri"] ?? []).some(s => s === "'none'" || s === "'self'") },
    { id: "clickjacking", title: "Other sites cannot frame the pages", kind: "malicious",
      ok: (policy["frame-ancestors"] ?? []).includes("'none'") || /^(deny|sameorigin)$/i.test(h?.["x-frame-options"] ?? "") },
    { id: "hsts", title: "Browsers are told to use HTTPS for a year", kind: "malicious", ok: Number((h?.["strict-transport-security"] ?? "").match(/max-age=(\d+)/)?.[1] ?? 0) >= 31536000 },
    { id: "nosniff-referrer", title: "No content sniffing, and full URLs do not leak to other sites", kind: "malicious",
      ok: h?.["x-content-type-options"] === "nosniff" && /^(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)$/.test(h?.["referrer-policy"] ?? "") },
    { id: "banner", title: "The framework version is not advertised", kind: "malicious", ok: Boolean(h) && !("x-powered-by" in h) },
    { id: "page-works", title: "The page still loads its own scripts, styles and images", kind: "legitimate",
      ok: /text\/html/.test(h?.["content-type"] ?? "") && ["script-src", "style-src", "img-src"].every(d => (policy[d] ?? policy["default-src"] ?? []).includes("'self'")) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
