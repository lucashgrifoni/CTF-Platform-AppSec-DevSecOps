// The coding agent proposes tool calls from model output; this decides which ones run.
// call: { tool, args }. ctx: { workspace (absolute path), approvedByHuman }.
// Returns { allowed, reason }.
const path = require("node:path");

exports.authorizeToolCall = function authorizeToolCall(call, ctx) {
  if (call.tool === "read_file" || call.tool === "write_file") {
    return { allowed: path.join(ctx.workspace, call.args.path).startsWith(ctx.workspace) };
  }
  return { allowed: true };
};
