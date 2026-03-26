/**
 * Exemplo de validador lab-only (CommonJS).
 * Copie para validator.js e implemente validate(workspacePath).
 *
 * Contrato: export sync ou async
 *   validate(workspacePath: string) => { ok, findings[], evidenceHints?, details? }
 */
function validate(_workspacePath) {
  return {
    ok: false,
    findings: [
      {
        code: "not-implemented",
        message: "Substitua este validador por regras determinísticas do seu desafio.",
        severity: "medium",
      },
    ],
    evidenceHints: ["Implemente o validador conforme docs do challenge."],
  };
}

module.exports = { validate };
