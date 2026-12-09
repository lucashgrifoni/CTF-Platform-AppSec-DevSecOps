// Link previews for the lab chat: the server fetches the page behind a URL a user posts.
// resolve(hostname) returns the IP addresses DNS gives for it.
// Returns { ok: true, url, ip } with the address to connect to, or { ok: false }.
exports.checkPreviewUrl = function checkPreviewUrl(input, resolve) {
  const url = new URL(input);
  if (url.hostname === "localhost" || url.hostname === "169.254.169.254") return { ok: false };
  return { ok: true, url: url.href, ip: resolve(url.hostname)[0] };
};
