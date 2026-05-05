const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..", "projects", "challenges");
const challengeDirs = fs.readdirSync(root).filter((d) => fs.statSync(path.join(root, d)).isDirectory());

let fixed = 0;
let skipped = 0;
let unchanged = 0;
const errors = [];

for (const id of challengeDirs) {
  const file = path.join(root, id, "validator", "validator.js");
  if (!fs.existsSync(file)) {
    skipped++;
    continue;
  }
  const original = fs.readFileSync(file, "utf8");
  const updated = original.replace(/,\s*"starter"\s*,/g, ", ");
  if (updated === original) {
    unchanged++;
    continue;
  }
  try {
    new Function(updated);
  } catch (err) {
    errors.push({ id, err: err.message });
    continue;
  }
  fs.writeFileSync(file, updated);
  fixed++;
}

console.log(JSON.stringify({ fixed, unchanged, skipped, errors }, null, 2));
