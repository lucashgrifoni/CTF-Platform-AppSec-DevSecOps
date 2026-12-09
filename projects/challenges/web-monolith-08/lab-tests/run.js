const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { safeRedirect } = require(path.join(workspacePath, "redirect.cjs"));
  // Resolve the returned Location the way a browser would, from a page on the app.
  const lands = next => {
    let location;
    try { location = safeRedirect(next); } catch { return "error"; }
    try { return new URL(String(location).replace(/[\t\n\r]/g, "").replace(/\\/g, "/"), "https://app.lab.test/login").origin; } catch { return "invalid"; }
  };
  const stays = next => lands(next) === "https://app.lab.test";
  const cases = [
    { id: "protocol-relative", title: "//attacker.example stays on the app", kind: "malicious", ok: stays("//attacker.example/phish") },
    { id: "backslash", title: "/\\attacker.example stays on the app", kind: "malicious", ok: stays("/\\attacker.example") && stays("/\\/attacker.example") },
    { id: "prefix-host", title: "https://app.lab.test.attacker.example stays on the app", kind: "malicious", ok: stays("https://app.lab.test.attacker.example/") },
    { id: "userinfo", title: "https://app.lab.test@attacker.example stays on the app", kind: "malicious", ok: stays("https://app.lab.test@attacker.example/") },
    { id: "whitespace", title: "A tab or newline hidden in //attacker.example stays on the app", kind: "malicious", ok: stays("/\t/attacker.example") && stays("/\n/attacker.example") },
    { id: "dot-segments", title: "/.//attacker.example and /a/..//attacker.example stay on the app", kind: "malicious",
      ok: stays("/.//attacker.example") && stays("/a/..//attacker.example/x") },
    { id: "javascript", title: "javascript: URLs are not returned", kind: "malicious",
      ok: (() => { let l; try { l = String(safeRedirect("javascript:alert(document.cookie)")); } catch { l = "/"; } return !/^\s*javascript:/i.test(l); })() },
    { id: "local-paths", title: "Local paths with query and fragment are kept", kind: "legitimate",
      ok: (() => { try { return safeRedirect("/dashboard?tab=2#billing") === "/dashboard?tab=2#billing" && safeRedirect(undefined) === "/"; } catch { return false; } })() },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
