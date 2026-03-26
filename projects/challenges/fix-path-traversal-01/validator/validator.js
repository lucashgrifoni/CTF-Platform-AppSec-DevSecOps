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
      evidenceHints: ["Certifique-se de que o challenge foi iniciado (starter copiado)."],
      findings: [
        {
          code: "missing-file",
          message: `Arquivo ausente no workspace: ${targetPath}`,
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

  // O objetivo defensivo é garantir boundary: resolve + validação de prefixo.
  if (hasPathJoin) {
    findings.push({
      code: "unsafe-path-join",
      message: "A implementação ainda contém `path.join(` sem validação de boundary do diretório base.",
      severity: "high",
    });
  }

  if (!hasPathResolve) {
    findings.push({
      code: "missing-path-resolve",
      message: "Esperado uso de `path.resolve(` para obter o caminho canônico resolvido.",
      severity: "medium",
    });
  }

  if (!hasStartsWith) {
    findings.push({
      code: "missing-boundary-check",
      message: "Esperado check de boundary como `startsWith(baseDir)` no caminho resolvido.",
      severity: "medium",
    });
  }

  if (!mentionsBaseDir) {
    findings.push({
      code: "missing-base-dir",
      message: "Esperado que a lógica use explicitamente o diretório base (`baseDir`).",
      severity: "low",
    });
  }

  const ok = findings.length === 0;

  return {
    ok,
    evidenceHints: [
      "Remova `path.join(` inseguro e implemente resolução canônica (path.resolve).",
      "Inclua validação de boundary do caminho resolvido contra baseDir.",
    ],
    findings,
  };
}

module.exports = {
  validate,
};

