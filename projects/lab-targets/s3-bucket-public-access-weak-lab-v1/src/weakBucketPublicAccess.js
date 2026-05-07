/**
 * Lab — flags of block-public-access all permissives (anti-pattern).
 * Do not use in production. See challenge iac-security-01.
 *
 * @returns {{ blockPublicAcls: boolean, blockPublicPolicy: boolean, ignorePublicAcls: boolean, restrictPublicBuckets: boolean }}
 */
function s3CompatiblePublicAccessBlocksUnsafe() {
  return {
    blockPublicAcls: false,
    blockPublicPolicy: false,
    ignorePublicAcls: false,
    restrictPublicBuckets: false,
  };
}

module.exports = { s3CompatiblePublicAccessBlocksUnsafe };
