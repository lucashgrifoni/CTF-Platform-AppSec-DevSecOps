const path = require("node:path");

/**
 * Vulnerable in the foundation: performs join without ensuring the base directory boundary.
 * The participant must fix it for remediation/hardening.
 */
function resolvePath(baseDir, userPath) {
  // VULN: traversal can escape baseDir
  return path.join(baseDir, userPath);
}

module.exports = {
  resolvePath,
};

