// Response headers for the lab API. `route` is { path, authenticated, publicCache }.
exports.apiHeaders = function apiHeaders(route) {
  return {
    "Content-Type": "application/json",
    "X-Powered-By": "Express 5.2.1",
  };
};
