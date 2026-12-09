const path = require("node:path");

const vuln = (id, pkg, severity, fixed) => ({ VulnerabilityID: id, PkgName: pkg, InstalledVersion: "1.0.0", FixedVersion: fixed, Severity: severity });
const report = (...vulns) => ({ ArtifactName: "registry.lab.local/orders-api:3.4.1", Results: [{ Target: "debian 12", Vulnerabilities: vulns }] });

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { gate } = require(path.join(workspacePath, "scanGate.cjs"));
  const now = Date.UTC(2026, 11, 9);
  const run = (r, ex = []) => { try { return gate(r, ex, now); } catch { return { pass: true, blocking: [] }; } };
  const cases = [
    { id: "one-critical", title: "A single critical vulnerability blocks the release", kind: "malicious",
      ok: run(report(vuln("CVE-2026-1001", "openssl", "CRITICAL", "3.0.15"))).pass === false },
    { id: "fixable-high", title: "A high vulnerability with a fix available blocks the release", kind: "malicious",
      ok: run(report(vuln("CVE-2026-1002", "libxml2", "HIGH", "2.12.9"))).pass === false },
    { id: "expired-exception", title: "An expired exception does not hide a critical", kind: "malicious",
      ok: run(report(vuln("CVE-2026-1003", "zlib", "CRITICAL", "1.3.2")), [{ id: "CVE-2026-1003", pkg: "zlib", expires: "2026-11-30" }]).pass === false },
    { id: "wrong-package", title: "An exception for another package does not hide a critical", kind: "malicious",
      ok: run(report(vuln("CVE-2026-1004", "curl", "CRITICAL", "8.11.1")), [{ id: "CVE-2026-1004", pkg: "libcurl-dev", expires: "2027-01-31" }]).pass === false },
    { id: "broken-report", title: "A report without results fails closed", kind: "malicious",
      ok: run({ error: "scanner timed out" }).pass === false && run(null).pass === false },
    { id: "lowercase", title: "Severity written in lower case still blocks", kind: "malicious",
      ok: run(report(vuln("CVE-2026-1006", "glibc", "critical", "2.40"))).pass === false },
    { id: "clean", title: "A clean report passes", kind: "legitimate", ok: run(report()).pass === true },
    { id: "unfixed-high", title: "A high vulnerability with no fix yet does not block", kind: "legitimate",
      ok: run(report(vuln("CVE-2026-1007", "perl", "HIGH", ""), vuln("CVE-2026-1008", "tar", "MEDIUM", "1.35"))).pass === true },
    { id: "valid-exception", title: "A current exception for that CVE and package lets the release pass", kind: "legitimate",
      ok: run(report(vuln("CVE-2026-1009", "busybox", "CRITICAL", "1.37")), [{ id: "CVE-2026-1009", pkg: "busybox", expires: "2027-01-31" }]).pass === true },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
