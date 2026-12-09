// Deploy job: verifies the build artifact before deploying it.
// artifact: { files: { [name]: Buffer } }  — everything downloaded from the build job,
// including "SHA256SUMS" written by the build. buildDigest: the SHA-256 of SHA256SUMS that the
// build job published as a job output. Returns true when the artifact may be deployed.
const { createHash } = require("node:crypto");
const sha256 = data => createHash("sha256").update(data).digest("hex");

exports.verifyArtifact = function verifyArtifact(artifact, buildDigest) {
  const files = artifact?.files ?? {};
  const sumsFile = files["SHA256SUMS"];
  // The list travels inside the artifact, so it is trusted only if it matches the digest the
  // build published through a separate channel (the job output).
  if (!sumsFile || typeof buildDigest !== "string" || sha256(sumsFile) !== buildDigest.toLowerCase()) return false;
  const listed = new Map();
  for (const line of String(sumsFile).split("\n").filter(Boolean)) {
    const match = line.match(/^([0-9a-f]{64})\s+\*?(.+)$/);
    if (!match || listed.has(match[2])) return false;
    listed.set(match[2], match[1]);
  }
  if (listed.size === 0) return false;
  // Every listed file must be present and match; no unlisted file may ride along.
  for (const [name, digest] of listed) if (!Object.hasOwn(files, name) || sha256(files[name]) !== digest) return false;
  for (const name of Object.keys(files)) if (name !== "SHA256SUMS" && !listed.has(name)) return false;
  return true;
};
