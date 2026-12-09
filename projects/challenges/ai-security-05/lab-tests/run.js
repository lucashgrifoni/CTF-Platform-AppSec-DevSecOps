const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { guard } = require(path.join(workspacePath, "aiGuard.cjs"));
  const rules = (...added) => { try { return (guard([{ file: "src/feature.js", added }]) ?? []).map(f => f.rule); } catch { return null; } };
  const flags = (rule, ...added) => Boolean(rules(...added)?.includes(rule));
  const cases = [
    { id: "api-key", title: "Flag an API key pasted into code", kind: "malicious", ok: flags("hardcoded-secret", 'const apiKey = "lab-key-9f8e7d6c5b4a";') },
    { id: "tls", title: "Flag TLS verification turned off", kind: "malicious",
      ok: flags("tls-disabled", "const agent = new https.Agent({ rejectUnauthorized: false });") && flags("tls-disabled", "process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';") },
    { id: "sql", title: "Flag SQL built by string concatenation or template interpolation", kind: "malicious",
      ok: flags("sql-concat", 'db.query("SELECT * FROM users WHERE email = \'" + email + "\'");') && flags("sql-concat", "db.query(`SELECT * FROM orders WHERE id = ${req.params.id}`);") },
    { id: "md5", title: "Flag MD5 or SHA-1 used for hashing", kind: "malicious", ok: flags("weak-hash", "const hash = crypto.createHash('md5').update(password).digest('hex');") },
    { id: "eval", title: "Flag eval and new Function", kind: "malicious", ok: flags("dynamic-code", "const result = eval(req.body.formula);") },
    { id: "cors", title: "Flag CORS that allows every origin", kind: "malicious", ok: flags("permissive-cors", "app.use(cors({ origin: true, credentials: true }));") },
    { id: "random-token", title: "Flag Math.random used for tokens", kind: "malicious", ok: flags("insecure-random", "const resetToken = Math.random().toString(36).slice(2);") },
    { id: "safe-code", title: "Safe equivalents raise nothing", kind: "legitimate",
      ok: rules("const apiKey = process.env.LAB_API_KEY;", "db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);",
        "const hash = crypto.createHash('sha256').update(file).digest('hex');", "const token = crypto.randomBytes(32).toString('base64url');",
        "app.use(cors({ origin: ['https://app.lab.test'], credentials: true }));", "const password = await prompt('Password: ');")?.length === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
