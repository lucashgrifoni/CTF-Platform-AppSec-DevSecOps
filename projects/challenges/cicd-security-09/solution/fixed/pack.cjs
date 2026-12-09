// Packs the build output into a manifest that is hashed and signed.
// files: [{ path (absolute), content (Buffer) }], env: { cwd, user, now, sourceDateEpoch }.
// Same sources must give the same bytes: no wall clock, no user, no machine paths, fixed order.
const { createHash } = require("node:crypto");
const path = require("node:path");

exports.pack = function pack(files, env) {
  const epoch = Number(env.sourceDateEpoch); // the commit time, like SOURCE_DATE_EPOCH
  if (!Number.isInteger(epoch)) throw new Error("SOURCE_DATE_EPOCH is required for a reproducible build");
  const entries = files
    .map(f => ({ path: path.relative(env.cwd, f.path).split(path.sep).join("/"), size: f.content.length,
      sha256: createHash("sha256").update(f.content).digest("hex"), mtime: epoch * 1000, owner: "root" }))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const manifest = JSON.stringify({ builtAt: new Date(epoch * 1000).toISOString(), entries });
  return { manifest, digest: createHash("sha256").update(manifest).digest("hex") };
};
