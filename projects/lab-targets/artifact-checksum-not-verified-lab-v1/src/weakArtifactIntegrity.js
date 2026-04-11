/**
 * Laboratório — digest esperado ignorado na decisão de promover artefacto.
 * Não usar em produção. Ver desafio cicd-security-04.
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
