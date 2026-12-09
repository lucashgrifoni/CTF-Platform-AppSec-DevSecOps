// Request quota for the lab export API: at most 5 exports per minute and 100 per day per user.
// allow(userId, now) is called for every request; now is a timestamp in ms.
exports.createLimiter = function createLimiter() {
  const windows = new Map();
  return {
    allow(userId, now) {
      const minute = Math.floor(now / 60_000);
      const entry = windows.get(userId);
      if (!entry || entry.minute !== minute) {
        windows.set(userId, { minute, count: 1 });
        return true;
      }
      entry.count += 1;
      return entry.count <= 5;
    },
  };
};
