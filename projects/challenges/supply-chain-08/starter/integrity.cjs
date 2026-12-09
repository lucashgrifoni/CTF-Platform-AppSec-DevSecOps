// Checks a downloaded package tarball against the lockfile's integrity string
// (Subresource Integrity format, for example "sha512-<base64>").
const { createHash } = require("node:crypto");

exports.verifyTarball = function verifyTarball(tarball, integrity) {
  if (!integrity) return true; // older lockfiles have no integrity field
  const [algorithm, expected] = integrity.split(" ")[0].split("-");
  const actual = createHash(algorithm).update(tarball).digest("base64");
  return actual === expected;
};
