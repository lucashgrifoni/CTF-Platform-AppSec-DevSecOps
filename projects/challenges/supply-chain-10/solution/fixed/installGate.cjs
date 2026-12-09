// Install gate: lists the packages whose lifecycle scripts would run during `npm install`
// without approval. `packages` comes from the lockfile: [{ name, version, scripts, resolved }].
// `allowlist` is the team's approved list, e.g. ["esbuild@0.24.0"].

// Scripts npm runs for a dependency on install. `prepare` also runs for git dependencies,
// which are built from source on the installing machine.
const installHooks = ["preinstall", "install", "postinstall"];
const isGit = resolved => typeof resolved === "string" && /^(git\+|git:|github:)/.test(resolved);

exports.unapprovedScripts = function unapprovedScripts(packages, allowlist) {
  // Approval is for one exact release: a new version must be reviewed again.
  const approved = new Set(allowlist.filter(entry => /^(@[^@/]+\/)?[^@/]+@\d+\.\d+\.\d+([-+][\w.-]+)?$/.test(entry)));
  return packages
    .filter(pkg => {
      const hooks = [...installHooks, ...(isGit(pkg.resolved) ? ["prepare"] : [])];
      return hooks.some(hook => typeof pkg.scripts?.[hook] === "string" && pkg.scripts[hook].trim() !== "");
    })
    .map(pkg => `${pkg.name}@${pkg.version}`)
    .filter(id => !approved.has(id));
};
