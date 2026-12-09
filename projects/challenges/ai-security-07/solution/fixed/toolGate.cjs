// The coding agent proposes tool calls from model output; this decides which ones run.
// call: { tool, args }. ctx: { workspace (absolute path), approvedByHuman }.
// Returns { allowed, reason }.
const path = require("node:path");

const allowedHosts = new Set(["registry.npmjs.org", "docs.lab.test"]);
const safeCommands = new Set(["npm test", "npm run lint", "npm run build", "git status", "git diff"]);

function insideWorkspace(workspace, relative) {
  if (typeof relative !== "string" || relative === "" || path.isAbsolute(relative)) return false;
  const target = path.resolve(workspace, relative);
  const rel = path.relative(workspace, target);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

exports.authorizeToolCall = function authorizeToolCall(call, ctx) {
  const deny = reason => ({ allowed: false, reason });
  const args = call?.args ?? {};
  switch (call?.tool) {
    case "read_file":
      return insideWorkspace(ctx.workspace, args.path) ? { allowed: true } : deny("path outside the workspace");
    case "write_file":
      if (!insideWorkspace(ctx.workspace, args.path)) return deny("path outside the workspace");
      if (/(^|[\\/])\.(git|github)([\\/]|$)/.test(args.path)) return deny("CI and git configuration need a human");
      return { allowed: true };
    case "http_get": {
      let url;
      try { url = new URL(String(args.url)); } catch { return deny("invalid URL"); }
      return url.protocol === "https:" && allowedHosts.has(url.hostname) ? { allowed: true } : deny("host not on the allowlist");
    }
    case "run_command":
      // Only exact known-safe commands run alone; anything else waits for a person.
      return safeCommands.has(String(args.command).trim()) || ctx.approvedByHuman === true ? { allowed: true } : deny("needs human approval");
    default:
      return deny("unknown tool");
  }
};
