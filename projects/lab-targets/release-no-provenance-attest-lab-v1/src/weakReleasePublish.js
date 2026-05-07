/**
 * Lab — publication of release without signature or provenance.
 * Do not use in production. See challenge cicd-security-12.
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
