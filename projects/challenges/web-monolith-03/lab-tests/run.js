const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { renderSearch } = require(path.join(workspacePath, "render.cjs"));
  const examples = [
    ["tag-shaped", "Show tag-shaped text literally", "malicious", "<label>", "&lt;label&gt;"],
    ["closing-tag", "Keep a closing marker inside the paragraph", "malicious", "</p>", "&lt;/p&gt;"],
    ["entity-shaped", "Preserve the literal spelling of an entity", "malicious", "&lt;", "&amp;lt;"],
    ["plain-search", "Display an ordinary search term", "legitimate", "blue notebook", "blue notebook"],
    ["ampersand", "Display a name containing an ampersand", "legitimate", "Arts & Crafts", "Arts &amp; Crafts"],
  ];
  const cases = examples.map(([id, title, kind, query, expected]) => ({
    id, title, kind, ok: renderSearch(query) === "<p>Searched: " + expected + "</p>", severity: "high",
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: manifest.id + ":v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
