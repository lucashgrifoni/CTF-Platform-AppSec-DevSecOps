// Sign-up API: checks the e-mail address before creating the account.
// Returns true for an acceptable address, false otherwise.

const EMAIL = /^([a-zA-Z0-9._%+-]+)*@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

exports.isValidEmail = function isValidEmail(address) {
  return EMAIL.test(String(address));
};
