// CORS for the lab API. Returns the headers to add to a response for a request
// with the given Origin header (undefined when the browser sent none).
exports.corsHeaders = function corsHeaders(origin) {
  if (!origin) return {};
  if (origin.endsWith("lab.test") || origin === "null") {
    return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" };
  }
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" };
};
