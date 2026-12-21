// Fetches a page for the link preview. `transport(url)` is the app's HTTP client.
// Previews are for named public sites, so IP literals and local names are refused
// after parsing, when every alternative notation has collapsed to the real address.
const IPV4_LITERAL = /^\d{1,3}(\.\d{1,3}){3}$/;

exports.fetchPreview = function fetchPreview(url, transport) {
  let parsed;
  try {
    parsed = new URL(String(url));
  } catch {
    return { ok: false, reason: "The preview URL is not valid." };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "Only http and https pages can be previewed." };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.startsWith("[") || IPV4_LITERAL.test(host)) {
    return { ok: false, reason: "Previews are limited to named public sites." };
  }
  return { ok: true, body: transport(parsed.href) };
};
