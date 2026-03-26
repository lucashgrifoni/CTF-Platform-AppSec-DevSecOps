const path = require("node:path");

/**
 * Vulnerável na fundação: faz join sem garantir boundary do diretório base.
 * O participante deve corrigir para remediação/hardening.
 */
function resolvePath(baseDir, userPath) {
  // VULN: traversal pode escapar do baseDir
  return path.join(baseDir, userPath);
}

module.exports = {
  resolvePath,
};

