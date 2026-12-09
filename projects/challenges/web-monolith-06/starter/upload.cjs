// Avatar upload for the lab forum. file: { name, type, bytes (Buffer) }.
// Returns { ok: true, storedAs } with the path under /uploads, or { ok: false, reason }.
exports.acceptUpload = function acceptUpload(file) {
  if (!file.type.startsWith("image/")) return { ok: false, reason: "not an image" };
  return { ok: true, storedAs: `/uploads/${file.name}` };
};
