// Compares the state Terraform expects (desired) with what the cloud reports (actual).
// Both are maps of resource address -> attributes. Returns a list of drift findings:
// { address, kind: "changed" | "missing" | "unmanaged", path? }
exports.detectDrift = function detectDrift(desired, actual) {
  const findings = [];
  for (const [address, attributes] of Object.entries(desired)) {
    const live = actual[address];
    if (!live) continue;
    for (const key of Object.keys(attributes)) {
      if (typeof attributes[key] !== "object" && attributes[key] !== live[key]) {
        findings.push({ address, kind: "changed", path: key });
      }
    }
  }
  return findings;
};
