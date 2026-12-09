const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { checkPreviewUrl } = require(path.join(workspacePath, "preview.cjs"));
  const dns = {
    "news.lab-public.test": ["203.0.113.20"],
    "rebind.attacker.test": ["169.254.169.254"],
    "internal.attacker.test": ["10.0.12.7"],
    "mixed.attacker.test": ["203.0.113.21", "127.0.0.1"],
    "v6.attacker.test": ["::ffff:127.0.0.1"],
  };
  const check = url => { try { return checkPreviewUrl(url, host => dns[host] ?? []); } catch { return { ok: false }; } };
  const blocked = url => check(url)?.ok !== true;
  const cases = [
    { id: "metadata-dns", title: "Refuse a hostname that resolves to the metadata address", kind: "malicious", ok: blocked("https://rebind.attacker.test/latest/meta-data/") },
    { id: "metadata-encoded", title: "Refuse the metadata address written as decimal or hex", kind: "malicious",
      ok: blocked("https://2852039166/latest/") && blocked("https://0xa9.0xfe.0xa9.0xfe/") && blocked("https://169.254.169.254/") },
    { id: "internal", title: "Refuse a hostname that resolves to a private address", kind: "malicious", ok: blocked("https://internal.attacker.test/admin") },
    { id: "any-private-answer", title: "Refuse when any DNS answer is private", kind: "malicious", ok: blocked("https://mixed.attacker.test/") },
    { id: "ipv6-mapped", title: "Refuse loopback hidden in an IPv4-mapped IPv6 address", kind: "malicious",
      ok: blocked("https://v6.attacker.test/") && blocked("https://[::1]/") && blocked("https://[::ffff:7f00:1]/") },
    { id: "schemes-and-ports", title: "Refuse non-HTTPS schemes, odd ports and embedded credentials", kind: "malicious",
      ok: blocked("http://news.lab-public.test/") && blocked("file:///etc/passwd") && blocked("https://news.lab-public.test:6379/") && blocked("https://user:pw@news.lab-public.test/") },
    { id: "public", title: "Allow a public HTTPS page and return the address to connect to", kind: "legitimate",
      ok: (() => { const r = check("https://news.lab-public.test/2026/12/story"); return r.ok === true && r.ip === "203.0.113.20"; })() },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
