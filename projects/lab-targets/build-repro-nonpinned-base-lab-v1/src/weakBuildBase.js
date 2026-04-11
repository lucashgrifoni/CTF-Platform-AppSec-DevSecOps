/**
 * Laboratório — referência de imagem sem digest (anti-reprodutibilidade).
 * Não usar em produção. Ver desafio cicd-security-09.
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
