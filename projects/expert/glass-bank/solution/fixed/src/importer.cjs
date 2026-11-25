// Report importer: staff paste the address of a branch report and the server downloads it.
// `fetchUrl(url)` is the server's HTTP client; it returns { status, body }.

// Branch reports only ever come from the report store, over HTTPS.
const ALLOWED_HOSTS = new Set(["reports.glassbank.lab"]);

exports.importReport = function importReport(url, { fetchUrl }) {
  let target;
  try {
    target = new URL(String(url));
  } catch {
    return { ok: false, error: "not a valid address" };
  }
  if (target.protocol !== "https:" || !ALLOWED_HOSTS.has(target.hostname) || target.username || target.password) {
    return { ok: false, error: "reports can only be imported from https://reports.glassbank.lab" };
  }
  const response = fetchUrl(target.href);
  if (response.status !== 200) return { ok: false, error: `download failed (${response.status})` };
  return { ok: true, content: response.body };
};
