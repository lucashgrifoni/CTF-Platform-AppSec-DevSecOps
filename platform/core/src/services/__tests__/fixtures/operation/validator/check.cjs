const fs = require("node:fs");
const path = require("node:path");

exports.validate = (workspace) => ({
  ok: JSON.parse(fs.readFileSync(path.join(workspace, "state.json"), "utf8")).fixed,
  findings: [],
});
