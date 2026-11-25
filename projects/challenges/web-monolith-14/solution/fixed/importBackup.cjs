// Restores a customer's backup archive into their folder on the server.
// `entries` is the archive's file list: [{ name, content }], with names as stored in the archive.
// `disk.write(fullPath, content)` writes a file (POSIX paths). Returns { ok, written } or { ok: false, error }.
const path = require("node:path").posix;

// Where an entry would land, or null when it would land outside `root`.
function targetFor(root, name) {
  if (typeof name !== "string" || name === "") return null;
  if (name.includes("\\") || name.includes("\0")) return null; // other separators, NUL
  if (path.isAbsolute(name) || /^[A-Za-z]:/.test(name)) return null; // absolute or drive-letter names
  const target = path.resolve(root, name);
  const relative = path.relative(root, target);
  if (relative === "" || relative === ".." || relative.startsWith("../") || path.isAbsolute(relative)) return null;
  return target;
}

exports.importBackup = function importBackup(entries, destination, disk) {
  const root = path.resolve(destination);
  const planned = [];
  // Check every entry before writing anything: one bad name rejects the whole archive.
  for (const entry of entries) {
    const target = targetFor(root, entry.name);
    if (!target) return { ok: false, error: `unsafe entry name: ${JSON.stringify(entry.name)}` };
    planned.push([target, entry.content]);
  }
  for (const [target, content] of planned) disk.write(target, content);
  return { ok: true, written: planned.length };
};
