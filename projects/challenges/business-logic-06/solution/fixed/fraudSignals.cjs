// Fraud signals for the lab checkout. Returns the list of signal names raised for one
// payment attempt, given the account and the recent attempts (newest last).
// attempt / history items: { accountId, ip, amountCents, outcome, billingCountry, ipCountry, at }
// account: { id, createdAt }
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

exports.signals = function signals(attempt, account, history) {
  const raised = new Set();
  const recent = (ms, match) => history.filter(item => attempt.at - item.at >= 0 && attempt.at - item.at <= ms && match(item));
  // Card testing: many declined attempts from one account or one IP in 10 minutes.
  const declines = item => item.outcome === "declined";
  if (recent(10 * MINUTE, item => declines(item) && item.accountId === attempt.accountId).length >= 5
    || recent(10 * MINUTE, item => declines(item) && item.ip === attempt.ip).length >= 5) raised.add("card-testing");
  const newAccount = attempt.at - account.createdAt < 7 * DAY;
  // Velocity: a new account placing its fourth approved order within an hour.
  if (newAccount && recent(60 * MINUTE, item => item.outcome === "approved" && item.accountId === attempt.accountId).length >= 3) raised.add("velocity");
  if (attempt.billingCountry && attempt.ipCountry && attempt.billingCountry !== attempt.ipCountry) raised.add("geo-mismatch");
  if (attempt.amountCents > 100000 || (newAccount && attempt.amountCents > 50000)) raised.add("high-amount");
  return [...raised];
};
