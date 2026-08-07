/**
 * Lab — a ‘gate’ that does not fail on high/moderate without real triage.
 * Does not invoke npm. See challenge web-monolith-12.
 *
 * @param {'low' | 'moderate' | 'high' | 'critical'} severity normalized severity (lab)
 * @returns {{ blocksRelease: boolean }}
 */
function auditGateDecision(severity) {
  // Intentional: only critical blocks; high piles up CVE debt that is tacitly accepted.
  const blocksRelease = severity === 'critical';
  return { blocksRelease };
}

module.exports = { auditGateDecision };
