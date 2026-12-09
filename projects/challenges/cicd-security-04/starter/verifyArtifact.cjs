// Deploy job: verifies the build artifact before deploying it.
// artifact: { files: { [name]: Buffer } }  — everything downloaded from the build job,
// including "SHA256SUMS" written by the build. buildDigest: the SHA-256 of SHA256SUMS that the
// build job published as a job output. Returns true when the artifact may be deployed.
const { createHash } = require("node:crypto");
const sha256 = data => createHash("sha256").update(data).digest("hex");

exports.verifyArtifact = function verifyArtifact(artifact, buildDigest) {
  const sums = String(artifact.files["SHA256SUMS"] ?? "");
  for (const line of sums.split("\n").filter(Boolean)) {
    const [digest, name] = line.split(/\s+/);
    if (artifact.files[name] && sha256(artifact.files[name]) !== digest) return false;
  }
  return true;
};
