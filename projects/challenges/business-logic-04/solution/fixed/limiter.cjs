// Request quota for the lab export API: at most 5 exports per minute and 100 per day per user.
// allow(userId, now) is called for every request; now is a timestamp in ms.
const PER_MINUTE = 5;
const PER_DAY = 100;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

exports.createLimiter = function createLimiter() {
  const history = new Map(); // userId -> accepted request times, newest last
  return {
    allow(userId, now) {
      // Sliding windows: any 60 seconds and any 24 hours, not calendar boundaries.
      const times = (history.get(userId) ?? []).filter(time => now - time < DAY);
      const lastMinute = times.filter(time => now - time < MINUTE).length;
      if (lastMinute >= PER_MINUTE || times.length >= PER_DAY) {
        history.set(userId, times);
        return false;
      }
      times.push(now);
      history.set(userId, times);
      return true;
    },
  };
};
