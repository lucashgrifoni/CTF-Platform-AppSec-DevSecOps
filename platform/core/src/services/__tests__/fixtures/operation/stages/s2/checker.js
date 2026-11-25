const fs = require("node:fs");
const path = require("node:path");

exports.run = ({ targetDir, previous, scenario }) => {
  const { fixed } = JSON.parse(fs.readFileSync(path.join(targetDir, "state.json"), "utf8"));
  const solved = !fixed && previous?.stamps.agency === scenario.vaultAgency;
  return { output: solved ? "Match" : "Try again", solved };
};
