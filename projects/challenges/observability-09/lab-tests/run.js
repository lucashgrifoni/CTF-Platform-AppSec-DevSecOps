const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { detect } = require(path.join(workspacePath, "egressDetect.cjs"));
  const e = (url, destIp, destPort = 443, bytesOut = 900, sourceHost = "app-2") => ({ at: "2026-12-09T14:00:00Z", sourceHost, method: "GET", url, destIp, destPort, bytesOut });
  const rules = entries => { try { return (detect(entries) ?? []).map(f => f.rule); } catch { return null; } };
  const flags = (entries, rule) => Boolean(rules(entries)?.includes(rule));
  const cases = [
    { id: "metadata-dns", title: "Flag metadata access through a hostname that resolves to 169.254.169.254", kind: "malicious",
      ok: flags([e("http://metadata.lab-rebind.test/latest/meta-data/iam/", "169.254.169.254", 80)], "metadata-access") },
    { id: "metadata-encoded", title: "Flag metadata access written as a decimal IP", kind: "malicious",
      ok: flags([e("http://2852039166/latest/meta-data/", "169.254.169.254", 80)], "metadata-access") },
    { id: "internal", title: "Flag an app server reaching an internal database address", kind: "malicious",
      ok: flags([e("http://10.0.12.7:5432/", "10.0.12.7", 5432)], "internal-address") },
    { id: "port", title: "Flag an outbound connection on an unusual port", kind: "malicious",
      ok: flags([e("http://198.51.100.9:6379/", "198.51.100.9", 6379)], "unusual-port") },
    { id: "scheme", title: "Flag a gopher:// or file:// request", kind: "malicious",
      ok: flags([e("gopher://198.51.100.9:70/_x", "198.51.100.9", 70)], "unusual-scheme") },
    { id: "exfil", title: "Flag an app server uploading more than 50 MB", kind: "malicious",
      ok: flags(Array.from({ length: 6 }, () => e("https://files.lab-share.test/upload", "203.0.113.40", 443, 10 * 1024 * 1024)), "large-upload") },
    { id: "normal", title: "Normal calls to partner APIs raise nothing", kind: "legitimate",
      ok: rules([e("https://api.partner.test/v1/charge", "203.0.113.10", 443), e("https://hooks.lab-crm.test/event", "198.51.100.30", 443, 4000),
        e("http://203.0.113.11/health", "203.0.113.11", 80, 200)])?.length === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
