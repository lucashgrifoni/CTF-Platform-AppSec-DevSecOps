// Checks a downloaded package tarball against the lockfile's integrity string
// (Subresource Integrity format, for example "sha512-<base64>").
const { createHash, timingSafeEqual } = require("node:crypto");

// Only collision-resistant algorithms, strongest first.
const strength = ["sha512", "sha384", "sha256"];

exports.verifyTarball = function verifyTarball(tarball, integrity) {
  if (typeof integrity !== "string") return false;
  const entries = integrity.trim().split(/\s+/).map(token => {
    const match = token.match(/^(sha512|sha384|sha256)-([A-Za-z0-9+/]+={0,2})(?:\?.*)?$/);
    return match ? { algorithm: match[1], digest: match[2] } : null;
  }).filter(Boolean);
  // Like the SRI rule: only the strongest algorithm present counts.
  const best = strength.find(algorithm => entries.some(entry => entry.algorithm === algorithm));
  if (!best) return false;
  const actual = createHash(best).update(tarball).digest();
  return entries.filter(entry => entry.algorithm === best).some(entry => {
    const expected = Buffer.from(entry.digest, "base64");
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  });
};
