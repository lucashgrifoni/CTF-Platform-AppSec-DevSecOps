// After login, the lab app sends the user to ?next=... . Returns the Location to use.
exports.safeRedirect = function safeRedirect(next) {
  if (!next) return "/";
  if (next.startsWith("/") || next.startsWith("https://app.lab.test")) return next;
  return "/";
};
