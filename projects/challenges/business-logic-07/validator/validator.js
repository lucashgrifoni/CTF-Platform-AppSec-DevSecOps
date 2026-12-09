const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    // Keep the player's files and any module cache outside the validator process.
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 5000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that refunds.cjs is present, exports requestRefund(order, refunds, request, now) and runs without errors." }] };
  }
  return { ok: false, findings: [{ code: "mission-policy", severity: "high",
    message: "Check the amount, the time window, the actor and the payment method rules." }] };
};
