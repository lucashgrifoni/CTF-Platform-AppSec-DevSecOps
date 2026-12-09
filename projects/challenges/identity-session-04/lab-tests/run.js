const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createSessions } = require(path.join(workspacePath, "sessions.cjs"));
  function scenario(run) { try { return run(createSessions()); } catch { return false; } }
  const cases = [
    { id: "old-refresh", title: "A refresh token stops working after it is used once", kind: "malicious",
      ok: scenario(s => { const a = s.issue("u-2"); const b = s.refresh(a.refresh); return Boolean(b) && s.refresh(a.refresh) === null; }) },
    { id: "reuse-revokes", title: "Reusing a stolen, already-used refresh token revokes the whole session", kind: "malicious",
      ok: scenario(s => { const a = s.issue("u-2"); const b = s.refresh(a.refresh); s.refresh(a.refresh); return s.refresh(b.refresh) === null && !s.isActive(b.access); }) },
    { id: "logout-refresh", title: "After logout the refresh token is useless", kind: "malicious",
      ok: scenario(s => { const a = s.issue("u-2"); s.logout(a.refresh); return s.refresh(a.refresh) === null; }) },
    { id: "logout-access", title: "After logout the access token is no longer active", kind: "malicious",
      ok: scenario(s => { const a = s.issue("u-2"); s.logout(a.refresh); return !s.isActive(a.access); }) },
    { id: "logout-after-rotation", title: "Logging out with the newest refresh token ends sessions issued from older ones", kind: "malicious",
      ok: scenario(s => { const a = s.issue("u-2"); const b = s.refresh(a.refresh); s.logout(b.refresh); return !s.isActive(b.access) && s.refresh(b.refresh) === null; }) },
    { id: "normal-rotation", title: "Normal rotation keeps the user signed in", kind: "legitimate",
      ok: scenario(s => { const a = s.issue("u-2"); const b = s.refresh(a.refresh); const c = s.refresh(b.refresh); return Boolean(c) && s.isActive(c.access); }) },
    { id: "other-device", title: "Logging out on one device does not end another device's session", kind: "legitimate",
      ok: scenario(s => { const phone = s.issue("u-2"); const laptop = s.issue("u-2"); s.logout(phone.refresh); return s.isActive(laptop.access) && Boolean(s.refresh(laptop.refresh)); }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
