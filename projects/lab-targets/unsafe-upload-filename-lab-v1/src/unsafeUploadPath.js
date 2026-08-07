/**
 * Lab — planning an upload path from the client-supplied filename.
 * Performs no I/O. See challenge web-monolith-06.
 *
 * @param {string} userChosenFilename name reported by the client (lab)
 * @returns {{ storagePath: string }}
 */
function planUploadStorage(userChosenFilename) {
  // Intentional: no basename(), no ".." rejection, no MIME vs extension check, no size limit here.
  return { storagePath: `uploads/${userChosenFilename}` };
}

module.exports = { planUploadStorage };
