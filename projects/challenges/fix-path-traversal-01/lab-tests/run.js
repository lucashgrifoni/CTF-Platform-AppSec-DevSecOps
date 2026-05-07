const path = require("node:path");

function runLabTests({ workspacePath }) {
  const findings = [];
  const target = path.join(workspacePath, "lib", "pathResolver.js");
  let mod;
  try {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    mod = require(target);
  } catch (e) {
    return {
      ok: false,
      findings: [
        {
          code: "missing-module",
          message: `Could not load ${target}. Start the challenge and validate in the correct workspace.`,
          severity: "high",
        },
      ],
    };
  }

  if (typeof mod.resolvePath !== "function") {
    return {
      ok: false,
      findings: [
        {
          code: "missing-export",
          message: "Expected export `resolvePath(baseDir, userPath)` in the module.",
          severity: "high",
        },
      ],
    };
  }

  const baseDir = path.join(workspacePath, "fixtures-base");
  const attempt = "../outside.txt";
  let out = "";
  let threw = false;
  try {
    out = String(mod.resolvePath(baseDir, attempt));
  } catch {
    threw = true;
  }

  if (!threw) {
    const normalized = path.resolve(out);
    const baseNorm = path.resolve(baseDir);
    if (!normalized.startsWith(baseNorm)) {
      findings.push({
        code: "lab-test-traversal-escape",
        message: "Traversal still allows escaping baseDir (expected to block or keep within baseDir).",
        severity: "high",
      });
    }
  }

  const ok = findings.length === 0;
  return { ok, findings };
}

module.exports = { runLabTests };

