// Response headers for the lab API. `route` is { path, authenticated, publicCache }.
exports.apiHeaders = function apiHeaders(route) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    // JSON is never a document: no scripts, no framing, no referrer leaks.
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
  // Personal or authenticated data must not be stored by browsers or shared caches.
  headers["Cache-Control"] = route?.publicCache === true && route.authenticated !== true ? "public, max-age=300" : "no-store";
  return headers;
};
