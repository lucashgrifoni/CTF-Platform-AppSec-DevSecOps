/**
 * Lab — image reference without a digest (anti-reproducibility).
 * Do not use in production. See challenge cicd-security-09.
 *
 * @returns {{ imageRef: string, pinnedByDigest: boolean }}
 */
function containerBaseForBuildUnsafe() {
  return {
    imageRef: "node:latest",
    pinnedByDigest: false,
  };
}

module.exports = { containerBaseForBuildUnsafe };
