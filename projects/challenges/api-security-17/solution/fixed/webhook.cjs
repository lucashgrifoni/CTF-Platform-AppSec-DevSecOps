const crypto = require("node:crypto");

exports.createReceiver = function createReceiver({ secret, now }) {
  const seen = new Set();
  return function receive({ rawBody, timestamp, signature }) {
    if (!Buffer.isBuffer(rawBody) || typeof timestamp !== "string" || !/^\d{1,12}$/.test(timestamp)) return false;
    if (Math.abs(now() - Number(timestamp)) > 300) return false;
    if (typeof signature !== "string" || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;

    const expected = crypto.createHmac("sha256", secret).update(timestamp + ".").update(rawBody).digest();
    if (!crypto.timingSafeEqual(expected, Buffer.from(signature, "hex"))) return false;

    let event;
    try {
      event = JSON.parse(rawBody.toString("utf8"));
    } catch {
      return false;
    }
    if (typeof event?.id !== "string" || event.id.length === 0 || seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  };
};
