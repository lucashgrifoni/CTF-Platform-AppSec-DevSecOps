// Report importer: staff paste the address of a branch report and the server downloads it.
// `fetchUrl(url)` is the server's HTTP client; it returns { status, body }.

exports.importReport = function importReport(url, { fetchUrl }) {
  const response = fetchUrl(url);
  if (response.status !== 200) return { ok: false, error: `download failed (${response.status})` };
  return { ok: true, content: response.body };
};
