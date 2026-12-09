// Avatar upload for the lab forum. file: { name, type, bytes (Buffer) }.
// Returns { ok: true, storedAs } with the path under /uploads, or { ok: false, reason }.
const { randomUUID } = require("node:crypto");
const MAX_BYTES = 2 * 1024 * 1024;

// Decide the type from the content itself; the name and the browser's type are hints at best.
function sniff(bytes) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

exports.acceptUpload = function acceptUpload(file) {
  if (!Buffer.isBuffer(file?.bytes) || file.bytes.length === 0) return { ok: false, reason: "empty" };
  if (file.bytes.length > MAX_BYTES) return { ok: false, reason: "larger than 2 MB" };
  const kind = sniff(file.bytes);
  if (!kind) return { ok: false, reason: "only PNG, JPEG or WebP images" };
  // Never reuse the client's file name: a random name with our own extension.
  return { ok: true, storedAs: `/uploads/${randomUUID()}.${kind}` };
};
