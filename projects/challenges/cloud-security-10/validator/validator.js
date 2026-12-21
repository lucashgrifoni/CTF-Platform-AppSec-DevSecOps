const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "high",
      message: "Check that topic-policy.json and queue-policy.json are valid JSON policies with a Statement list." }] };
  }
  return { ok: false, findings: [{ code: "queue-topic-policy", severity: "high",
    message: "Review the failed lab cases for the two policies and keep orders-api publishing, the admin role subscribing and SNS delivering to the queue." }] };
};
