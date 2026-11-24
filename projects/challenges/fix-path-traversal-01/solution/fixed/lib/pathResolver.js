const path = require("node:path");

function resolvePath(baseDir, userPath) {
  const resolved = path.resolve(baseDir, userPath);
  const relative = path.relative(baseDir, resolved);
  if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
    throw new Error("Path is outside the base directory.");
  }
  return resolved;
}

module.exports = { resolvePath };
