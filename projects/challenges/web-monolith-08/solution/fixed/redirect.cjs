// After login, the lab app sends the user to ?next=... . Returns the Location to use.
// Only paths on this site are allowed, judged the way a browser would resolve them.
const BASE = "https://app.lab.test";

exports.safeRedirect = function safeRedirect(next) {
  if (typeof next !== "string" || next === "") return "/";
  // Browsers ignore tabs and newlines in URLs and treat "\" like "/": refuse them outright.
  if (/[\u0000-\u001f\\]/.test(next)) return "/";
  if (!next.startsWith("/") || next.startsWith("//")) return "/";
  let url;
  try { url = new URL(next, BASE); } catch { return "/"; }
  if (url.origin !== BASE) return "/";
  return url.pathname + url.search + url.hash;
};
