/**
 * Example lab-only validator (CommonJS).
 * Copy to validator.js and implement validate(workspacePath).
 *
 * Contract: sync or async export
 *   validate(workspacePath: string) => { ok, findings[], evidenceHints?, details? }
 */
function validate(_workspacePath) {
  return {
    ok: false,
    findings: [
      {
        code: "not-implemented",
        message: "Replace this validator with deterministic rules for your challenge.",
        severity: "medium",
      },
    ],
    evidenceHints: ["Implement the validator as described in the challenge docs."],
  };
}

module.exports = { validate };
