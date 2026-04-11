/**
 * Laboratório — publicação de release sem assinatura nem provenance.
 * Não usar em produção. Ver desafio cicd-security-12.
 *
 * @param {string} artifactPath
 * @returns {{ published: boolean, signingApplied: boolean, provenanceAttached: boolean }}
 */
function publishReleaseUnsafe(artifactPath) {
  void artifactPath;
  return {
    published: true,
    signingApplied: false,
    provenanceAttached: false,
  };
}

module.exports = { publishReleaseUnsafe };
