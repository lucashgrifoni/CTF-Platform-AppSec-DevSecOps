/**
 * Laboratório — planeamento de caminho de upload a partir do nome do cliente.
 * Não executa I/O. Ver desafio web-monolith-06.
 *
 * @param {string} userChosenFilename nome reportado pelo cliente (laboratório)
 * @returns {{ storagePath: string }}
 */
function planUploadStorage(userChosenFilename) {
  // Intencional: sem basename(), sem rejeitar "..", sem MIME vs extensão, sem limite de tamanho aqui.
  return { storagePath: `uploads/${userChosenFilename}` };
}

module.exports = { planUploadStorage };
