// Fetches a page for the link preview. `transport(url)` is the app's HTTP client.
exports.fetchPreview = function fetchPreview(url, transport) {
  if (String(url).includes("169.254.169.254")) {
    return { ok: false, reason: "The metadata address is blocked." };
  }
  return { ok: true, body: transport(String(url)) };
};
