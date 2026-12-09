// Response headers for the lab app's HTML pages.
exports.pageHeaders = function pageHeaders() {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "X-Powered-By": "Express 5.2.1",
  };
};
