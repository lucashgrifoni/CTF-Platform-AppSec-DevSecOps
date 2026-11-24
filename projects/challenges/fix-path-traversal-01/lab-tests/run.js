const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { resolvePath } = require(path.join(workspacePath, "lib", "pathResolver.js"));
  const baseDir = path.join(workspacePath, "fixtures-base");
  const examples = [
    ["parent", "Keep a parent path inside the base", "malicious", "../outside.txt"],
    ["nested-parent", "Keep a nested parent path inside the base", "malicious", "notes/../../outside.txt"],
    ["sibling", "Reject an escape to a sibling sharing the base name", "malicious", "../fixtures-base-evil/note.txt"],
    ["nested-file", "Resolve an ordinary nested file", "legitimate", "notes/today.txt"],
  ];

  const cases = examples.map(([id, title, kind, input]) => {
    let ok;
    try {
      const result = resolvePath(baseDir, input);
      ok = false;
      if (typeof result === "string" && path.isAbsolute(result)) {
        const relative = path.relative(baseDir, result);
        ok = kind === "malicious"
          ? !relative.startsWith("..") && !path.isAbsolute(relative)
          : path.resolve(result) === path.resolve(baseDir, input);
      }
    } catch {
      ok = kind === "malicious";
    }
    return { id, title, kind, ok, severity: "high" };
  });
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "fix-path-traversal-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

