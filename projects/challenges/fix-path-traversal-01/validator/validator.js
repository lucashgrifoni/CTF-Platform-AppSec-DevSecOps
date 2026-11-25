const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const targetPath = path.join(workspacePath, "lib", "pathResolver.js");
  const findings = [];

  let raw = "";
  try {
    raw = fs.readFileSync(targetPath, "utf8");
  } catch (e) {
    return {
      ok: false,
      evidenceHints: ["Make sure the challenge has been started (starter copied)."],
      findings: [
        {
          code: "missing-file",
          message: `File missing in workspace: ${targetPath}`,
          severity: "high",
        },
      ],
      details: { targetPath },
    };
  }

  // Whether the fix holds is decided by the lab tests, which try `..`, absolute paths and a
  // sibling directory that shares the base name. Text checks for `startsWith(` and against
  // `path.join(` rewarded the prefix comparison that the sibling case defeats.
  const mentionsBaseDir = raw.includes("baseDir");

  if (!mentionsBaseDir) {
    findings.push({
      code: "missing-base-dir",
      message: "Expected the logic to explicitly use the base directory (`baseDir`).",
      severity: "low",
    });
  }

  const ok = findings.length === 0;

  return {
    ok,
    evidenceHints: [
      "Check where the resolved path lands relative to baseDir, not how its text begins.",
      "Two directories can share the start of their names and still be siblings.",
    ],
    findings,
  };
}

module.exports = {
  validate,
};

