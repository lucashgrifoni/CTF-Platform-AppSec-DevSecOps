// Release gate over a container scan report (Trivy JSON shape, simplified).
// report: { ArtifactName, Results: [{ Target, Vulnerabilities: [{ VulnerabilityID, PkgName,
//           InstalledVersion, FixedVersion, Severity }] }] }
// exceptions: [{ id, pkg, expires }]   (expires: ISO date)
// Returns { pass, blocking: ["CVE-...:pkg", ...] }.
exports.gate = function gate(report, exceptions, now) {
  // A report the gate cannot read is a failed scan, not a clean one.
  if (!report || !Array.isArray(report.Results)) return { pass: false, blocking: ["invalid-report"] };
  const active = (exceptions ?? []).filter(entry => Date.parse(entry.expires) > now);
  const excepted = vuln => active.some(entry => entry.id === vuln.VulnerabilityID && entry.pkg === vuln.PkgName);
  const blocking = [];
  for (const result of report.Results) {
    for (const vuln of result?.Vulnerabilities ?? []) {
      const severity = String(vuln.Severity ?? "UNKNOWN").toUpperCase();
      const fixable = typeof vuln.FixedVersion === "string" && vuln.FixedVersion.trim() !== "";
      const blocks = severity === "CRITICAL" || (severity === "HIGH" && fixable);
      if (blocks && !excepted(vuln)) blocking.push(`${vuln.VulnerabilityID}:${vuln.PkgName}`);
    }
  }
  return { pass: blocking.length === 0, blocking };
};
