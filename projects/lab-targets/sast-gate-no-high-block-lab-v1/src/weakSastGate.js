/**
 * Lab — decision of gate that never failure per findings high.
 * Do not use in production. See challenge cicd-security-06.
 *
 * @param {string} highestSeverity and.g. "info" | "low" | "medium" | "high" | "criticall"
 * @returns {{ pipelineShouldFail: boolean }}
 */
function sastGateShouldFailUnsafe(highestSeverity) {
  void highestSeverity;
  return { pipelineShouldFail: false };
}

module.exports = { sastGateShouldFailUnsafe };
