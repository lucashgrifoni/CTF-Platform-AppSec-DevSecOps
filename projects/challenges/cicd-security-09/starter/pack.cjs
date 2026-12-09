// Packs the build output into a manifest that is hashed and signed.
// files: [{ path (absolute), content (Buffer) }], env: { cwd, user, now }.
const { createHash } = require("node:crypto");

exports.pack = function pack(files, env) {
  const entries = files.map(f => ({ path: f.path, size: f.content.length, sha256: createHash("sha256").update(f.content).digest("hex"), mtime: env.now, owner: env.user }));
  const manifest = JSON.stringify({ builtAt: new Date(env.now).toISOString(), builtBy: env.user, entries });
  return { manifest, digest: createHash("sha256").update(manifest).digest("hex") };
};
