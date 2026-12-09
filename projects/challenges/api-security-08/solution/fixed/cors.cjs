// CORS for the lab API. Returns the headers to add to a response for a request
// with the given Origin header (undefined when the browser sent none).
const allowed = new Set(["https://app.lab.test", "https://admin.lab.test"]);

exports.corsHeaders = function corsHeaders(origin) {
  // Caches must not reuse one origin's answer for another.
  const vary = { Vary: "Origin" };
  if (typeof origin !== "string" || !allowed.has(origin)) return vary;
  return { ...vary, "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" };
};
