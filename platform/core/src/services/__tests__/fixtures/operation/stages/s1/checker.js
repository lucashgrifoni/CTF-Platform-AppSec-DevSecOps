const fs = require("node:fs");
const path = require("node:path");

exports.run = ({ targetDir, input }) => {
  const { fixed } = JSON.parse(fs.readFileSync(path.join(targetDir, "state.json"), "utf8"));
  const [command, agency] = input.trim().split(/\s+/);
  return !fixed && command === "open" && agency
    ? { output: "Opened", solved: true, stamps: { agency } }
    : { output: "Closed", solved: false };
};
