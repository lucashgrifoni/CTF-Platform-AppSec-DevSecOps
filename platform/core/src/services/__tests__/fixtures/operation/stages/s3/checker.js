const fs = require("node:fs");
const path = require("node:path");

exports.run = ({ targetDir, input, token }) => {
  const { fixed } = JSON.parse(fs.readFileSync(path.join(targetDir, "state.json"), "utf8"));
  const solved = !fixed && input.trim() === "final";
  return { output: solved ? token : "Try again", solved };
};
