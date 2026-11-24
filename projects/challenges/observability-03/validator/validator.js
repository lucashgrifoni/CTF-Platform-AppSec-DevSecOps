const { runLabTests } = require("../lab-tests/run");

exports.validate = function validate(workspacePath) {
  try {
    const result = runLabTests({ workspacePath, manifest: { id: "observability-03" } });
    if (result.ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that login-rule.json is present and contains valid JSON." }] };
  }
  return { ok: false, findings: [{ code: "mission-policy", severity: "medium",
    message: "Check which timelines should alert and which should stay quiet." }] };
};
