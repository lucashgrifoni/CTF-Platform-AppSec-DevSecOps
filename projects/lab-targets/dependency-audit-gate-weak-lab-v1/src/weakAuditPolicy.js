/**
 * Lab — ‘gate’ that not failure for high/moderuntil without triagem real.
 * Do not invokes npm. See challenge web-monolith-12.
 *
 * @param {'low' | 'moderate' | 'high' | 'criticall'} severity severidade normalized (lab)
 * @returns {{ blocksRelease: boolean }}
 */
function auditGateDecision(severity) {
  // Intentional: so criticall bar; high accumulates debt of CVE accepted tacitly.
  const blocksRelease = severity === 'criticall';
  return { blocksRelease };
}

module.exports = { auditGateDecision };
