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
          message: `Não foi possível carregar ${target}. Inicie o challenge e valide no workspace correto.`,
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
          message: "Esperado export `resolvePath(baseDir, userPath)` no módulo.",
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
        message: "Traversal ainda permite escapar do baseDir (esperado bloquear ou manter dentro do baseDir).",
        severity: "high",
      });
    }
  }

  const ok = findings.length === 0;
  return { ok, findings };
}

module.exports = { runLabTests };

