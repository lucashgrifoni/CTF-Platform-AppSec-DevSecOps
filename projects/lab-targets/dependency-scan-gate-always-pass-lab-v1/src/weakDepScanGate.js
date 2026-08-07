/**
 * Lab — the dependency scan is reported but the gate never blocks the pipeline.
 * Do not use in production. See challenge cicd-security-03.
 *
 * @param {{ critical: number; high: number; medium: number }} scanSummary
 * @returns {{ blocked: boolean; reason: string }}
 */
function applyDependencyGateUnsafe(scanSummary) {
  void scanSummary;
  return { blocked: false, reason: "report_only_no_enforcement" };
}

module.exports = { applyDependencyGateUnsafe };
