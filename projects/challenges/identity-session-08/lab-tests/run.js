const path = require("node:path");

const clients = {"lab-web": {"redirectUris": ["https://app.lab.test/oauth/callback"]}, "lab-cli": {"redirectUris": ["http://127.0.0.1/callback"], "native": true}};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { validateRedirect } = require(path.join(workspacePath, "redirect.cjs"));
  const v = (client, uri) => { try { return validateRedirect(JSON.parse(JSON.stringify(clients)), client, uri); } catch { return null; } };
  const refused = (client, uri) => v(client, uri) === null;
  const cases = [
    { id: "prefix-host", title: "Refuse a host that only starts like the registered one", kind: "malicious",
      ok: refused("lab-web", "https://app.lab.test.attacker.example/oauth/callback") },
    { id: "path-suffix", title: "Refuse extra path segments after the registered callback", kind: "malicious",
      ok: refused("lab-web", "https://app.lab.test/oauth/callback/../../redirect?to=https://attacker.example")
        && refused("lab-web", "https://app.lab.test/oauth/callbackevil") },
    { id: "userinfo", title: "Refuse a URI that hides another host after an @", kind: "malicious",
      ok: refused("lab-web", "https://app.lab.test@attacker.example/oauth/callback") },
    { id: "http-downgrade", title: "Refuse the plain-HTTP version of the web callback", kind: "malicious",
      ok: refused("lab-web", "http://app.lab.test/oauth/callback") },
    { id: "loopback-other-path", title: "Refuse a loopback URI with another path for the CLI", kind: "malicious",
      ok: refused("lab-cli", "http://127.0.0.1:53111/steal") && refused("lab-cli", "http://localhost.attacker.example:53111/callback") },
    { id: "unknown-client", title: "Refuse an unknown or prototype client ID", kind: "malicious",
      ok: refused("unknown", "https://app.lab.test/oauth/callback") && refused("__proto__", "https://app.lab.test/oauth/callback") },
    { id: "exact-web", title: "Accept the exact registered web callback", kind: "legitimate",
      ok: v("lab-web", "https://app.lab.test/oauth/callback") === "https://app.lab.test/oauth/callback" },
    { id: "cli-port", title: "Accept the CLI's loopback callback on any port", kind: "legitimate",
      ok: v("lab-cli", "http://127.0.0.1:53111/callback") === "http://127.0.0.1:53111/callback" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
