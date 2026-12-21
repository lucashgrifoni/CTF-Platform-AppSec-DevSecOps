// Simulated object-storage presigner. Everything stays in memory: there is no real
// cloud account, signing key or network call. The function only describes the link.
const USER_ID = /^u-\d+$/;
const LIFETIME_MS = 300 * 1000;

function refuse(reason) {
  return { ok: false, reason };
}

exports.presignDownload = function presignDownload(request, now = Date.now()) {
  const { userId, key, method } = request ?? {};
  if (typeof userId !== "string" || !USER_ID.test(userId)) {
    return refuse("The user ID must look like u-<digits>.");
  }
  if (method !== undefined && method !== "GET") {
    return refuse("Download links allow only GET.");
  }
  const prefix = "invoices/" + userId + "/";
  if (typeof key !== "string" || !key.startsWith(prefix)) {
    return refuse("You can only create links for your own invoices.");
  }
  const file = key.slice(prefix.length);
  if (file === "" || file.includes("/") || file.includes("\\") || file.includes("..")) {
    return refuse("The key must name a single invoice file in your folder.");
  }
  if (typeof now !== "number" || !Number.isFinite(now)) {
    return refuse("The current time is not valid.");
  }
  return { ok: true, method: "GET", key, expiresAt: new Date(now + LIFETIME_MS).toISOString() };
};
