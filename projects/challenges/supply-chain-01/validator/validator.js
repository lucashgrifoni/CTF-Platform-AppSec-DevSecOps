const { runLabTests } = require("../lab-tests/run");

exports.validate = function validate(workspacePath) {
  try {
    const result = runLabTests({ workspacePath, manifest: { id: "supply-chain-01" } });
    if (result.ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that update-policy.json is present and contains valid JSON." }] };
  }
  return { ok: false, findings: [{ code: "mission-policy", severity: "medium",
    message: "Check lockfile consistency, change review and the two permitted operations." }] };
};
