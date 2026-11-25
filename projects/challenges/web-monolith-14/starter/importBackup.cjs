// Restores a customer's backup archive into their folder on the server.
// `entries` is the archive's file list: [{ name, content }], with names as stored in the archive.
// `disk.write(fullPath, content)` writes a file (POSIX paths). Returns { ok, written } or { ok: false, error }.
const path = require("node:path").posix;

exports.importBackup = function importBackup(entries, destination, disk) {
  for (const entry of entries) {
    disk.write(path.join(destination, entry.name), entry.content);
  }
  return { ok: true, written: entries.length };
};
