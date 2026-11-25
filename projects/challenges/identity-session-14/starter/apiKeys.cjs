exports.checkKey = function checkKey(expected, supplied) {
  if (typeof expected !== "string" || typeof supplied !== "string") return false;
  if (expected.length !== supplied.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (expected[i] !== supplied[i]) return false;
  }
  return true;
};
