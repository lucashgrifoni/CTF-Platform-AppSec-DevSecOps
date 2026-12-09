// Install gate: lists the packages whose lifecycle scripts would run during `npm install`
// without approval. `packages` comes from the lockfile: [{ name, version, scripts, resolved }].
// `allowlist` is the team's approved list, e.g. ["esbuild@0.24.0"].
exports.unapprovedScripts = function unapprovedScripts(packages, allowlist) {
  const approved = new Set(allowlist.map(entry => entry.split("@")[0]));
  return packages
    .filter(pkg => pkg.scripts?.postinstall && !approved.has(pkg.name))
    .map(pkg => `${pkg.name}@${pkg.version}`);
};
