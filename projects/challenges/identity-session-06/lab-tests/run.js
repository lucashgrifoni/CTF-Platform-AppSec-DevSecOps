const path = require("node:path");
const { createHash } = require("node:crypto");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createLogin } = require(path.join(workspacePath, "mfaLogin.cjs"));
  const h = t => createHash("sha256").update(t).digest("hex");
  const now = Date.UTC(2026, 11, 9);
  const makeUser = (extra = {}) => ({ id: "u-2", role: "user", mfaEnrolled: true, totp: code => code === "482913", recoveryCodes: [h("lab-recovery-aaaa"), h("lab-recovery-bbbb")], ...extra });
  const devices = () => new Map([["dev-good", { userId: "u-2", expiresAt: now + 86400000 }], ["dev-old", { userId: "u-2", expiresAt: now - 1000 }], ["dev-bia", { userId: "u-9", expiresAt: now + 86400000 }]]);
  function scenario(run) { try { return run(createLogin(devices())); } catch { return false; } }
  const signedInAtStep1 = (login, user, req) => login.step1(user, true, { now, ...req })?.done === true;
  const cases = [
    { id: "remember-flag", title: "A rememberDevice flag in the request does not skip MFA", kind: "malicious",
      ok: scenario(l => !signedInAtStep1(l, makeUser(), { rememberDevice: true })) },
    { id: "foreign-device", title: "Another user's trusted device token does not skip MFA", kind: "malicious",
      ok: scenario(l => !signedInAtStep1(l, makeUser(), { deviceToken: "dev-bia" })) },
    { id: "expired-device", title: "An expired trusted device does not skip MFA", kind: "malicious",
      ok: scenario(l => !signedInAtStep1(l, makeUser(), { deviceToken: "dev-old" })) },
    { id: "admin-without-mfa", title: "An admin without MFA enrolled cannot sign in with a password alone", kind: "malicious",
      ok: scenario(l => !signedInAtStep1(l, makeUser({ role: "admin", mfaEnrolled: false }), {})) },
    { id: "recovery-reuse", title: "A recovery code works only once", kind: "malicious",
      ok: scenario(l => { const u = makeUser(); const a = l.step2(l.step1(u, true, { now }), { recoveryCode: "lab-recovery-aaaa" });
        const b = l.step2(l.step1(u, true, { now }), { recoveryCode: "lab-recovery-aaaa" }); return a?.userId === "u-2" && b === null; }) },
    { id: "brute-force", title: "After 5 wrong codes, even the right code is refused in that login attempt", kind: "malicious",
      ok: scenario(l => { const s = l.step1(makeUser(), true, { now }); for (let i = 0; i < 5; i++) l.step2(s, { code: String(100000 + i) }); return l.step2(s, { code: "482913" }) === null; }) },
    { id: "totp", title: "The right TOTP code signs the user in", kind: "legitimate",
      ok: scenario(l => l.step2(l.step1(makeUser(), true, { now }), { code: "482913" })?.userId === "u-2") },
    { id: "trusted-device", title: "The user's own unexpired trusted device skips MFA", kind: "legitimate",
      ok: scenario(l => signedInAtStep1(l, makeUser(), { deviceToken: "dev-good" })) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
