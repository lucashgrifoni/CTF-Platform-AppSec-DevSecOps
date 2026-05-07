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

  const hasPathJoin = raw.includes("path.join(");
  const hasPathResolve = raw.includes("path.resolve(");
  const hasStartsWith = raw.includes("startsWith(") || raw.includes(".startsWith(");
  const mentionsBaseDir = raw.includes("baseDir");

  // The defensive goal is to ensure boundary: resolve + prefix validation.
  if (hasPathJoin) {
    findings.push({
      code: "unsafe-path-join",
      message: "The implementation still contains `path.join(` without base directory boundary validation.",
      severity: "high",
    });
  }

  if (!hasPathResolve) {
    findings.push({
      code: "missing-path-resolve",
      message: "Expected use of `path.resolve(` to obtain the canonical resolved path.",
      severity: "medium",
    });
  }

  if (!hasStartsWith) {
    findings.push({
      code: "missing-boundary-check",
      message: "Expected a boundary check such as `startsWith(baseDir)` on the resolved path.",
      severity: "medium",
    });
  }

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
      "Remove unsafe `path.join(` and implement canonical resolution (path.resolve).",
      "Include boundary validation of the resolved path against baseDir.",
    ],
    findings,
  };
}

module.exports = {
  validate,
};

