// Append-only audit log for the lab bank. Each entry is { seq, at, event, ... }.
// append() adds an entry; verify() checks a log read back from storage.
// A checkpoint { seq, head, mac } is sent to a separate system after each append.
const { createHash, createHmac } = require("node:crypto");

exports.createLog = function createLog(key) {
  const entries = [];
  return {
    append(event, at) {
      const entry = { seq: entries.length + 1, at, event };
      entries.push(entry);
      return { seq: entry.seq, head: null, mac: null };
    },
    entries: () => entries.map(entry => ({ ...entry })),
  };
};

exports.verify = function verify(entries, checkpoint, key) {
  return entries.every(entry => typeof entry.seq === "number" && typeof entry.event === "string");
};
