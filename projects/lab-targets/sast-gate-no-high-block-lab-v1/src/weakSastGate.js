/**
 * Lab — a gate decision that never fails on high findings.
 * Do not use in production. See challenge cicd-security-06.
 *
 * @param {string} highestSeverity e.g. "info" | "low" | "medium" | "high" | "critical"
 * @returns {{ pipelineShouldFail: boolean }}
 */
function sastGateShouldFailUnsafe(highestSeverity) {
  void highestSeverity;
  return { pipelineShouldFail: false };
}

module.exports = { sastGateShouldFailUnsafe };
