/**
 * Lab — digest expected ignored in the decision of promover artifact.
 * Do not use in production. See challenge cicd-security-04.
 *
 * @param {string} artifactSha256
 * @param {string} expectedSha256FromManifest
 * @returns {{ ok: boolean }}
 */
function verifyArtifactIntegrityUnsafe(artifactSha256, expectedSha256FromManifest) {
  void artifactSha256;
  void expectedSha256FromManifest;
  return { ok: true };
}

module.exports = { verifyArtifactIntegrityUnsafe };
