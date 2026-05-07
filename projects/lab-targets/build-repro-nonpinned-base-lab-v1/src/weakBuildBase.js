/**
 * Lab — reference of image without digest (anti-reprodutibireadde).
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
