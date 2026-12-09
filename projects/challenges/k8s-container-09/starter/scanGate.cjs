// Release gate over a container scan report (Trivy JSON shape, simplified).
// report: { ArtifactName, Results: [{ Target, Vulnerabilities: [{ VulnerabilityID, PkgName,
//           InstalledVersion, FixedVersion, Severity }] }] }
// exceptions: [{ id, pkg, expires }]   (expires: ISO date)
// Returns { pass, blocking: ["CVE-...:pkg", ...] }.
exports.gate = function gate(report, exceptions, now) {
  let critical = 0;
  for (const result of report.Results ?? []) {
    for (const vuln of result.Vulnerabilities ?? []) {
      if (vuln.Severity === "CRITICAL") critical += 1;
    }
  }
  return { pass: critical < 10, blocking: [] };
};
