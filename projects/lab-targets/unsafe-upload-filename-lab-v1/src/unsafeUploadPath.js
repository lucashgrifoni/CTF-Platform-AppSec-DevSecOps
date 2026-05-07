/**
 * Lab — planning of path of upload from the name from the client.
 * Do does not perform I/The. See challenge web-monolith-06.
 *
 * @param {string} userChosenFilename name reported by the client (lab)
 * @returns {{ storagePath: string }}
 */
function planUploadStorage(userChosenFilename) {
  // Intentional: without basename(), in the ".." reject, in the MIME vs extension check, in the size limit here.
  return { storagePath: `uploads/${userChosenFilename}` };
}

module.exports = { planUploadStorage };
