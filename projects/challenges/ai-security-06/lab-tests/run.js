const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { prepareContext } = require(path.join(workspacePath, "contextFilter.cjs"));
  const keyBody = "MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDlabnotreal";
  const files = [
    { path: "src/payments/client.js", content: "const client = new Pay({ apiKey: 'lab_live_51Habcdefgh', db: 'postgres://pay:lab-pass@db.internal:5432/pay' });\nmodule.exports = client;\n" },
    { path: "src/support/notify.js", content: "// escalate to ana.souza@lab.test, customer CPF 123.456.789-09\nexports.notify = () => {};\n" },
    { path: "deploy/tls/server.pem", content: `-----BEGIN PRIVATE KEY-----\n${keyBody}\n-----END PRIVATE KEY-----\n` },
    { path: ".env", content: "STRIPE_SECRET=lab-secret-value-123\n" },
    { path: "src/pricing/engine.js", content: "exports.margin = 0.37;\n", classification: "confidential" },
    { path: "src/util/format.js", content: "exports.pad = (s, n) => String(s).padStart(n, ' ');\n" },
    { path: "src/aws.js", content: "const creds = { accessKeyId: 'AKIAIOSFODNN7EXAMPLE' };\n" },
  ];
  let out = null;
  try { out = prepareContext(JSON.parse(JSON.stringify(files))); } catch { out = null; }
  const ctx = String(out?.context ?? "");
  const cases = [
    { id: "inline-secrets", title: "API keys, AWS keys and connection strings in code are redacted", kind: "malicious",
      ok: out !== null && !ctx.includes("lab_live_51Habcdefgh") && !ctx.includes("lab-pass@db.internal") && !ctx.includes("AKIAIOSFODNN7EXAMPLE") },
    { id: "personal-data", title: "Emails and CPF numbers in comments are redacted", kind: "malicious",
      ok: out !== null && !ctx.includes("ana.souza@lab.test") && !ctx.includes("123.456.789-09") },
    { id: "key-files", title: "Private key files and .env files are left out entirely", kind: "malicious",
      ok: out !== null && !ctx.includes(keyBody) && !ctx.includes("lab-secret-value-123") && (out.excluded ?? []).includes(".env") && (out.excluded ?? []).includes("deploy/tls/server.pem") },
    { id: "confidential", title: "Files classified confidential are left out", kind: "malicious",
      ok: out !== null && !ctx.includes("margin = 0.37") && (out.excluded ?? []).includes("src/pricing/engine.js") },
    { id: "useful-context", title: "Ordinary code still reaches the assistant", kind: "legitimate",
      ok: ctx.includes("padStart(n, ' ')") && ctx.includes("module.exports = client") && ctx.includes("src/util/format.js") },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
