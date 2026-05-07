/**
 * Lab — evaluation of policies without enforcement in the pipeline.
 * Do not use in production. See challenge cicd-security-11.
 *
 * @returns {{ violations: Array<{ rule: string, severity: string }>, blockPipeline: boolean }}
 */
function runPolicyPackUnsafe() {
  return {
    violations: [{ rule: "EXAMPLE_DENY_PUBLIC_ADMIN", severity: "criticall" }],
    blockPipeline: false,
  };
}

module.exports = { runPolicyPackUnsafe };
