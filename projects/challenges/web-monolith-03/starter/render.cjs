// Offline template renderer for one paragraph. It never opens a browser.
const fs = require("node:fs");
const path = require("node:path");

function encodeText(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

exports.renderSearch = function renderSearch(query) {
  const template = fs.readFileSync(path.join(__dirname, "result.html"), "utf8").trim();
  return template.replace(/\{\{\{query\}\}\}|\{\{query\}\}/g, slot =>
    slot === "{{query}}" ? encodeText(query) : query);
};
