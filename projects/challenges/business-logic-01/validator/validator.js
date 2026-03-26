module.exports.validate = async function validate(_workspacePath) {
  return {
    ok: false,
    findings: [
      {
        code: "not-implemented",
        message: "Challenge scaffolded: implementação ainda não disponível.",
        severity: "critical",
      },
    ],
    evidenceHints: [
      "Este challenge ainda é um placeholder (draft).",
      "Quando implementado, este validator deverá produzir findings pedagógicos e determinísticos.",
    ],
    details: {
      challengeId: "business-logic-01",
      status: "draft",
    },
  };
};
