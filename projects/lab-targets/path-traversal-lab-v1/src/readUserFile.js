/**
 * Laboratório — padrão vulnerável intencional (path traversal).
 * Não usar em produção. Ver desafio fix-path-traversal-01.
 */
const path = require("node:path");
const fs = require("node:fs");

const BASE = path.resolve(__dirname, "..", "sandbox");

/**
 * @param {string} userRelativePath segmento fornecido pelo "utilizador" (laboratório)
 * @returns {string} conteúdo do ficheiro
 */
function readUserFile(userRelativePath) {
  const resolved = path.resolve(BASE, userRelativePath);
  // Intencionalmente falta: garantir que `resolved` começa por BASE após normalização.
  return fs.readFileSync(resolved, "utf8");
}

module.exports = { readUserFile, BASE };
