const fs = require("node:fs");
const path = require("node:path");

// A fictional note with one lookup word. Only the note's visibility is editable.
exports.run = function run({ targetDir, input, token }) {
  const note = JSON.parse(fs.readFileSync(path.join(targetDir, "note.json"), "utf8"));
  const show = note.visible === true && input.replace(/\r?\n$/, "") === "class-note";
  return { output: show ? token : "" };
};
