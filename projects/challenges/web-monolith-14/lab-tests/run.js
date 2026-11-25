const path = require("node:path");

const ROOT = "/srv/app/data/customers/c-1042";

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { importBackup } = require(path.join(workspacePath, "importBackup.cjs"));

  // Restores an archive into an in-memory disk and returns the paths written.
  function restore(entries) {
    const files = new Map();
    const disk = { write: (fullPath, content) => files.set(String(fullPath), content) };
    let result;
    try {
      result = importBackup(entries, ROOT, disk);
    } catch {
      result = { ok: false };
    }
    return { result, paths: [...files.keys()] };
  }
  const inside = (p) => p.startsWith(`${ROOT}/`);
  const nothingAtAll = ({ paths }) => paths.length === 0;

  const examples = [
    ["parent-climb", "Refuse an entry that climbs out of the customer folder", "malicious", () =>
      nothingAtAll(restore([{ name: "../../../../etc/cron.d/backup", content: "x" }]))],
    ["absolute-name", "Refuse an entry with an absolute name", "malicious", () =>
      nothingAtAll(restore([{ name: "/srv/app/config.js", content: "x" }]))],
    ["sibling-folder", "Refuse an entry that lands in a folder whose name starts like this one", "malicious", () =>
      nothingAtAll(restore([{ name: "../c-1042-old/notes.txt", content: "x" }]))],
    ["windows-style", "Refuse backslash and drive-letter names", "malicious", () =>
      nothingAtAll(restore([{ name: "..\\..\\app.js", content: "x" }])) &&
      nothingAtAll(restore([{ name: "C:/Windows/win.ini", content: "x" }]))],
    ["all-or-nothing", "Write nothing from an archive that contains one bad entry", "malicious", () => {
      const run = restore([{ name: "photos/a.jpg", content: "a" }, { name: "../../escape.txt", content: "x" }]);
      return nothingAtAll(run) && run.result?.ok === false;
    }],
    ["nested", "Restore nested folders", "legitimate", () => {
      const run = restore([{ name: "photos/2026/beach.jpg", content: "a" }, { name: "docs/cv.pdf", content: "b" }]);
      return run.result?.ok === true && run.paths.length === 2 && run.paths.every(inside) &&
        run.paths.includes(`${ROOT}/photos/2026/beach.jpg`) && run.paths.includes(`${ROOT}/docs/cv.pdf`);
    }],
    ["dotted-names", "Restore names that start with two dots or step back inside the folder", "legitimate", () => {
      const run = restore([{ name: "..notes.txt", content: "a" }, { name: "docs/../readme.txt", content: "b" }]);
      return run.result?.ok === true && run.paths.includes(`${ROOT}/..notes.txt`) && run.paths.includes(`${ROOT}/readme.txt`);
    }],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "high", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "web-monolith-14:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-14" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
