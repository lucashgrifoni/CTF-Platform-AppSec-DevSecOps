/**
 * Laboratório — flags de block-public-access todos permissivos (anti-pattern).
 * Não usar em produção. Ver desafio iac-security-01.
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
