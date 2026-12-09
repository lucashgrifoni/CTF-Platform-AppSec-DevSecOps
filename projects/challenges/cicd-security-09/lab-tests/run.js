const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { pack } = require(path.join(workspacePath, "pack.cjs"));
  const epoch = 1765224000;
  const files = root => [
    { path: path.join(root, "dist", "app.js"), content: Buffer.from("console.log('v2');\n") },
    { path: path.join(root, "dist", "lib", "util.js"), content: Buffer.from("module.exports = 1;\n") },
    { path: path.join(root, "dist", "index.html"), content: Buffer.from("<!doctype html>\n") },
  ];
  const run = (root, user, now, order = x => x, content) => {
    try {
      const list = order(files(root)).map(f => (content && f.path.endsWith("app.js") ? { ...f, content } : f));
      return pack(list, { cwd: root, user, now, sourceDateEpoch: epoch }).digest;
    } catch { return null; }
  };
  const a = run(path.resolve("/builds/runner-1/lab-app"), "runner", Date.UTC(2026, 11, 9, 10));
  const cases = [
    { id: "time", title: "Building an hour later gives the same digest", kind: "malicious",
      ok: a !== null && a === run(path.resolve("/builds/runner-1/lab-app"), "runner", Date.UTC(2026, 11, 9, 11)) },
    { id: "machine", title: "Building on another machine and user gives the same digest", kind: "malicious",
      ok: a !== null && a === run(path.resolve("/home/dana/src/lab-app"), "dana", Date.UTC(2026, 11, 9, 10)) },
    { id: "order", title: "Files listed in a different order give the same digest", kind: "malicious",
      ok: a !== null && a === run(path.resolve("/builds/runner-1/lab-app"), "runner", Date.UTC(2026, 11, 9, 10), list => [...list].reverse()) },
    { id: "content-matters", title: "A changed file gives a different digest", kind: "legitimate",
      ok: a !== null && run(path.resolve("/builds/runner-1/lab-app"), "runner", Date.UTC(2026, 11, 9, 10), x => x, Buffer.from("console.log('v3');\n")) !== a },
    { id: "relative-paths", title: "The manifest lists paths relative to the project", kind: "legitimate",
      ok: (() => { try { const m = JSON.parse(pack(files(path.resolve("/x/lab-app")), { cwd: path.resolve("/x/lab-app"), user: "u", now: 0, sourceDateEpoch: epoch }).manifest);
        return m.entries.map(e => e.path).join(",") === "dist/app.js,dist/index.html,dist/lib/util.js"; } catch { return false; } })() },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
