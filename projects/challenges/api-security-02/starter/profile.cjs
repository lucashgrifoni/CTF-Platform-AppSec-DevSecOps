// Offline update policy. '*' accepts any field, including fields added in future.
const writableFields = require("./writable-fields.json");

exports.applyProfileUpdate = function applyProfileUpdate(profile, patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return null;
  const fields = Object.keys(patch);
  if (fields.length === 0 || !fields.every(key => writableFields.includes("*") || writableFields.includes(key))) {
    return null;
  }
  if (Object.hasOwn(patch, "name") && (typeof patch.name !== "string" || !patch.name.trim())) return null;
  return { ...profile, ...patch };
};
