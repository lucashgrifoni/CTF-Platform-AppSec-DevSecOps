/**
 * Lab — intentional vulnerable pattern (path traversal).
 * Do not use in production. See challenge fix-path-traversal-01.
 */
const path = require("node:path");
const fs = require("node:fs");

const BASE = path.resolve(__dirname, "..", "sandbox");

/**
 * @param {string} userRelativePath segment provided by the "user" (lab)
 * @returns {string} file contents
 */
function readUserFile(userRelativePath) {
  const resolved = path.resolve(BASE, userRelativePath);
  // Intentionally missing: ensure that `resolved` starts with BASE after normalization.
  return fs.readFileSync(resolved, "utf8");
}

module.exports = { readUserFile, BASE };
