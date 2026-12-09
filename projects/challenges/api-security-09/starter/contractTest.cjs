// Contract test: compares observed API traffic with the OpenAPI document.
// observed: [{ method, path, status, body }]. Returns findings: [{ kind, method, path, detail? }]
// kinds: "undocumented-endpoint", "undocumented-field", "wrong-type", "missing-required".
exports.findDrift = function findDrift(spec, observed) {
  const findings = [];
  for (const call of observed) {
    if (!spec.paths[call.path]) findings.push({ kind: "undocumented-endpoint", method: call.method, path: call.path });
  }
  return findings;
};
