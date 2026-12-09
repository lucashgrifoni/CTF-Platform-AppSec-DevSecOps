const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { checkPassword } = require(path.join(workspacePath, "passwordPolicy.cjs"));
  const breached = new Set(["password1", "Password1", "Summer2026!", "qwerty12345", "iloveyou123", "Welcome123!", "letmein2026", "admin123456", "P@ssw0rd2026", "123456789012"]);
  const user = { username: "anasouza", email: "ana.souza@lab.test" };
  const ok = pw => { try { return checkPassword(pw, user, breached)?.ok === true; } catch { return false; } };
  const cases = [
    { id: "breached", title: "Reject a password from a breach list, even with an upper case and a digit", kind: "malicious",
      ok: !ok("Summer2026!") && !ok("P@ssw0rd2026") && !ok("PASSWORD1") },
    { id: "short", title: "Reject an 8-character password", kind: "malicious", ok: !ok("Xk3#pq9Z") },
    { id: "own-name", title: "Reject a password built from the username or email", kind: "malicious",
      ok: !ok("AnaSouza2026!!") && !ok("ana.souza-is-the-best") },
    { id: "truncation", title: "Do not silently cut long passwords to 16 characters", kind: "malicious",
      ok: (() => { try { return checkPassword("x".repeat(15) + "Q1extra-characters-matter", user, breached)?.ok === true; } catch { return false; } })()
        && !ok("A".repeat(16) + "1".repeat(200)) },
    { id: "repeated", title: "Reject a single repeated character", kind: "malicious", ok: !ok("zzzzzzzzzzzzzzzz") },
    { id: "passphrase", title: "Accept a long passphrase without digits or capitals", kind: "legitimate", ok: ok("correct horse battery staple") },
    { id: "long-unicode", title: "Accept a 64-character password and one with accents and spaces", kind: "legitimate",
      ok: ok("u8#Lw2!qPz7^Rk4$Vn9&Hs6*Tj3@Mb5%Xc1(Yd0)Fg8+Kp2=Qa7?We4!Rt6#Yu9") && ok("pão de queijo com café às sete") },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
