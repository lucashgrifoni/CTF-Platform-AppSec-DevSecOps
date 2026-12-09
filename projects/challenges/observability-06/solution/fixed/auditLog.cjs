// Append-only audit log for the lab bank. Each entry is { seq, at, event, ... }.
// append() adds an entry; verify() checks a log read back from storage.
// A checkpoint { seq, head, mac } is sent to a separate system after each append.
const { createHash, createHmac, timingSafeEqual } = require("node:crypto");

const GENESIS = "0".repeat(64);
// Hash of the previous hash and this entry's content, in a fixed field order.
const link = (prev, entry) => createHash("sha256").update(prev).update(JSON.stringify([entry.seq, entry.at, entry.event])).digest("hex");
const sign = (key, seq, head) => createHmac("sha256", key).update(`${seq}:${head}`).digest("hex");

exports.createLog = function createLog(key) {
  const entries = [];
  let head = GENESIS;
  return {
    append(event, at) {
      const entry = { seq: entries.length + 1, at, event, prev: head };
      head = link(head, entry);
      entry.hash = head;
      entries.push(entry);
      return { seq: entry.seq, head, mac: sign(key, entry.seq, head) };
    },
    entries: () => entries.map(entry => ({ ...entry })),
  };
};

exports.verify = function verify(entries, checkpoint, key) {
  if (!Array.isArray(entries) || !checkpoint) return false;
  let head = GENESIS;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry?.seq !== i + 1 || entry.prev !== head) return false;
    head = link(head, entry);
    if (entry.hash !== head) return false;
  }
  // The checkpoint, kept elsewhere, proves nothing was cut off the end and the head is genuine.
  if (checkpoint.seq !== entries.length || checkpoint.head !== head) return false;
  const expected = Buffer.from(sign(key, checkpoint.seq, checkpoint.head), "hex");
  const given = Buffer.from(String(checkpoint.mac ?? ""), "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
};
