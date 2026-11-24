const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { buildSessionCookie } = require(path.join(workspacePath, "cookie.cjs"));
  const token = "example-token-not-real";
  const header = buildSessionCookie(token);
  const [cookie, ...attributes] = typeof header === "string" ? header.split(/;\s*/) : [];
  const flags = new Set(attributes.map(attribute => attribute.toLowerCase()));
  const cases = [
    ["script-read", "Keep the session out of script reads", "malicious", !header || flags.has("httponly")],
    ["cleartext", "Restrict transport to HTTPS", "malicious", !header || flags.has("secure")],
    ["cross-site", "Withhold the session on cross-site navigation", "malicious", !header || flags.has("samesite=strict")],
    ["other-path", "Keep the session inside the account path", "malicious", !header || attributes.includes("Path=/account")],
    ["child-host", "Keep the session on the issuing host", "malicious",
      !header || !attributes.some(attribute => /^domain=/i.test(attribute))],
    ["issue-session", "Issue the supplied session for the account page", "legitimate",
      cookie === "session=" + token && attributes.some(attribute => ["Path=/", "Path=/account"].includes(attribute))],
    ["encode-value", "Preserve punctuation in a second session value", "legitimate",
      buildSessionCookie("lab sample/2")?.split(";")[0] === "session=lab%20sample%2F2"],
  ].map(([id, title, kind, ok]) => ({ id, title, kind, ok, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: manifest.id + ":v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
