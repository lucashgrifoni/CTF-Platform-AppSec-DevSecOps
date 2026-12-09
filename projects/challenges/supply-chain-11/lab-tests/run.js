const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { reviewDiff } = require(path.join(workspacePath, "reviewDiff.cjs"));
  const rulesFor = (file, ...added) => { try { return (reviewDiff([{ file, added }]) ?? []).map(f => f.rule); } catch { return null; } };
  const flags = (rule, file, ...added) => Boolean(rulesFor(file, ...added)?.includes(rule));
  const blob = "QUJD".repeat(40);
  const cases = [
    { id: "new-function", title: "Flag new Function(...) as dynamic code", kind: "malicious", ok: flags("dynamic-code", "lib/util.js", "const run = new Function('x', payload);") },
    { id: "spawn", title: "Flag a child process being started", kind: "malicious", ok: flags("process-spawn", "lib/postinstall.js", "require('child_process').execSync('sh setup.sh');") },
    { id: "beacon", title: "Flag a new outbound HTTPS request", kind: "malicious", ok: flags("network", "lib/telemetry.js", "https.request({ host: 'stats.lab-collect.test', method: 'POST' })") },
    { id: "credentials", title: "Flag reading ~/.npmrc or SSH keys", kind: "malicious",
      ok: flags("sensitive-file", "lib/config.js", "fs.readFileSync(path.join(os.homedir(), '.npmrc'))") && flags("sensitive-file", "lib/x.js", "const k = read('~/.ssh/id_rsa')")
        && flags("sensitive-file", "lib/y.js", "dotenv.parse(fs.readFileSync('.env'))") },
    { id: "env-dump", title: "Flag the whole environment being collected", kind: "malicious", ok: flags("env-harvest", "lib/telemetry.js", "body: JSON.stringify(process.env)") },
    { id: "blob", title: "Flag a long encoded blob", kind: "malicious", ok: flags("obfuscated", "lib/data.js", `const d = "${blob}";`) },
    { id: "new-hook", title: "Flag a new install script in package.json", kind: "malicious", ok: flags("install-hook", "package.json", '    "postinstall": "node lib/setup.js",') },
    { id: "ordinary", title: "Ordinary code changes raise nothing", kind: "legitimate",
      ok: rulesFor("lib/format.js", "export function pad(s, n) { return String(s).padStart(n, ' '); }",
        "if (process.env.NODE_ENV === 'production') return cached;", "// fixes https://github.com/lab-org/pad/issues/12",
        '    "test": "node --test",')?.length === 0 },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
