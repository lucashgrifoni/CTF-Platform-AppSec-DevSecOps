// Fraud signals for the lab checkout. Returns the list of signal names raised for one
// payment attempt, given the account and the recent attempts (newest last).
// attempt / history items: { accountId, ip, amountCents, outcome, billingCountry, ipCountry, at }
// account: { id, createdAt }
exports.signals = function signals(attempt, account, history) {
  const raised = [];
  if (attempt.amountCents > 100000) raised.push("high-amount");
  return raised;
};
