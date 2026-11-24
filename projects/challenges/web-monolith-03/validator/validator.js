const fs = require("node:fs");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const raw = fs.readFileSync(path.join(workspacePath, "result.html"), "utf8");
    // This renderer recognizes raw and text slots. Only a text slot is valid in the search paragraph.
    const paragraph = /^\s*<p>Searched: ([^<>]*)<\/p>\s*$/.exec(raw);
    const slots = paragraph?.[1].match(/\{\{\{query\}\}\}|\{\{query\}\}/g) ?? [];
    const ok = slots.length === 1 && slots[0] === "{{query}}";
    if (ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium", message: "Restore a readable, valid result.html." }] };
  }
  return { ok: false, findings: [{ code: "search-text-context", severity: "medium", message: "Preserve the search paragraph and render its query slot as text." }] };
};
