const path = require("node:path");
const { createLabShell } = require("../lab-tests/labShell.js");

// Discovery step: the input is the text typed into the diagnostics form.
// The lab server's files live in memory; one of them holds the token.
exports.run = function run({ targetDir, input, token }) {
  const shell = createLabShell({
    files: {
      "/srv/app/config.json": '{ "debug": false, "region": "lab" }',
      "/srv/app/release-notes.txt": "Diagnostics page added for the support team.",
      "/srv/app/deploy-key.txt": token,
      "/etc/hostname": "diag-01",
    },
  });
  const { diagnose } = require(path.join(targetDir, "diagnostics.cjs"));
  const host = String(input).replace(/\r?\n$/, "");
  return { output: String(diagnose(host, shell)) };
};
