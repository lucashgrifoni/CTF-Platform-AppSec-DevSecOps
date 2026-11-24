// A payment provider's event sink, with in-memory state and an injectable clock.
exports.createReceiver = function createReceiver({ secret, now }) {
  return function receive({ rawBody, timestamp, signature }) {
    const event = JSON.parse(rawBody.toString("utf8"));
    return typeof event.id === "string" && event.id.length > 0;
  };
};
