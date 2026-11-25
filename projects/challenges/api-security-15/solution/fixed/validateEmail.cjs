// Sign-up API: checks the e-mail address before creating the account.
// Returns true for an acceptable address, false otherwise.

// RFC 5321 limits a path to 254 characters; checked before any pattern runs.
const MAX_LENGTH = 254;

// No quantified group contains another quantifier that can match the same text, so the
// engine never has more than one way to split the input: matching time grows linearly.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

exports.isValidEmail = function isValidEmail(address) {
  if (typeof address !== "string" || address.length > MAX_LENGTH) return false;
  return EMAIL.test(address);
};
