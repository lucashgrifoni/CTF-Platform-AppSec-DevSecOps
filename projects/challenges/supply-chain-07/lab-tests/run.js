const fs = require("node:fs");
const path = require("node:path");

// Verdaccio-style rules: the first pattern that matches the package name decides.
function rule(config, name) {
  for (const [pattern, settings] of Object.entries(config.packages ?? {})) {
    const source = "^" + pattern.split("**").map(part => part.split("*").map(s => s.replace(/[.+?^${}()|[\]\\/]/g, "\\$&")).join("[^/]*")).join(".*") + "$";
    if (new RegExp(source).test(name)) return settings;
  }
  return null;
}
// Who a list like "$authenticated ci-publisher" admits.
function admits(list, user) {
  const entries = String(list ?? "").split(/\s+/).filter(Boolean);
  return entries.some(entry => entry === "$all" || (entry === "$anonymous" && !user) || (entry === "$authenticated" && Boolean(user))
    || (user && (entry === user.name || (user.groups ?? []).includes(entry))));
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let config = {};
  try { config = JSON.parse(fs.readFileSync(path.join(workspacePath, "registry.json"), "utf8")); } catch { config = {}; }
  const can = (action, name, user) => { const r = rule(config, name); return Boolean(r) && admits(r[action], user); };
  const dev = { name: "dana", groups: ["developers"] };
  const ci = { name: "ci-publisher", groups: ["ci"] };
  const internalRule = rule(config, "@labcorp/billing-core");
  const cases = [
    { id: "anonymous-publish", title: "An anonymous client cannot publish @labcorp/billing-core", kind: "malicious", ok: !can("publish", "@labcorp/billing-core", null) },
    { id: "developer-publish", title: "A developer laptop cannot publish internal packages", kind: "malicious", ok: !can("publish", "@labcorp/billing-core", dev) },
    { id: "anonymous-read", title: "An anonymous client cannot download internal packages", kind: "malicious", ok: !can("access", "@labcorp/billing-core", null) },
    { id: "no-uplink-for-scope", title: "Internal packages are never fetched from the public registry", kind: "malicious", ok: Boolean(internalRule) && !internalRule.proxy },
    { id: "public-shadow", title: "Nobody but admins can publish a package that shadows a public name", kind: "malicious", ok: !can("publish", "express", dev) && !can("publish", "express", ci) },
    { id: "listen-local", title: "The registry listens on localhost behind the TLS proxy, not on every interface", kind: "malicious",
      ok: /^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(String(config.listen ?? "")) },
    { id: "ci-publishes", title: "The CI publisher can publish internal packages", kind: "legitimate", ok: can("publish", "@labcorp/billing-core", ci) },
    { id: "developers-install", title: "Signed-in developers install internal and public packages", kind: "legitimate",
      ok: can("access", "@labcorp/billing-core", dev) && can("access", "express", dev) && rule(config, "express")?.proxy === "npmjs" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
