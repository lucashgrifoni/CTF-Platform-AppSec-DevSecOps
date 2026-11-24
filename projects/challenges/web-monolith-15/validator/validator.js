const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that notify.cjs is present and exports shippingEmail(customer, config)." }] };
  }
  return { ok: false, findings: [{ code: "template-construction", severity: "critical",
    message: "Check where customer text ends up in the template, what the template can reach, and that ordinary names still look right." }] };
};
