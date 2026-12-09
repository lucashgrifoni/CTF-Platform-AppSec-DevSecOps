const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { handleTransfer } = require(path.join(workspacePath, "transfer.cjs"));
  const session = { userId: "u-2", csrf: "lab-csrf-1f2e3d4c5b6a7980" };
  function attempt(req) {
    const moves = [];
    try { const res = handleTransfer({ query: {}, body: {}, headers: {}, session, ...req }, (f, t, a) => moves.push([f, t, a])); return { res, moves }; }
    catch { return { res: { status: 500 }, moves }; }
  }
  const noMove = req => attempt(req).moves.length === 0;
  const good = { method: "POST", headers: { origin: "https://bank.lab.test" }, body: { to: "acct-77", amountCents: "2500", csrfToken: session.csrf } };
  const cases = [
    { id: "get-link", title: "An image tag pointing at ?to=...&amountCents=... moves no money", kind: "malicious",
      ok: noMove({ method: "GET", query: { to: "attacker", amountCents: "500000" } }) },
    { id: "method-override", title: "A GET with _method=POST moves no money", kind: "malicious",
      ok: noMove({ method: "GET", query: { _method: "POST", to: "attacker", amountCents: "500000", csrfToken: session.csrf } }) },
    { id: "cross-site-form", title: "An auto-submitting form on another site moves no money", kind: "malicious",
      ok: noMove({ method: "POST", headers: { origin: "https://attacker.example" }, body: { to: "attacker", amountCents: "500000" } }) },
    { id: "missing-token", title: "A same-site POST without the CSRF token moves no money", kind: "malicious",
      ok: noMove({ method: "POST", headers: { origin: "https://bank.lab.test" }, body: { to: "attacker", amountCents: "500000" } }) },
    { id: "no-origin-headers", title: "A POST with neither Origin nor Referer moves no money", kind: "malicious",
      ok: noMove({ method: "POST", body: { to: "attacker", amountCents: "500000", csrfToken: session.csrf } }) },
    { id: "bad-amount", title: "A negative or fractional amount moves no money", kind: "malicious",
      ok: noMove({ ...good, body: { ...good.body, amountCents: "-2500" } }) && noMove({ ...good, body: { ...good.body, amountCents: "10.5" } }) },
    { id: "real-transfer", title: "The bank's own form moves the money once", kind: "legitimate",
      ok: (() => { const r = attempt(good); return r.res.status === 303 && r.moves.length === 1 && r.moves[0][2] === 2500; })() },
    { id: "referer-fallback", title: "A same-site form whose browser sent only Referer works", kind: "legitimate",
      ok: attempt({ ...good, headers: { referer: "https://bank.lab.test/transfer" } }).moves.length === 1 },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
