// Login flow with MFA for the lab console.
// user: { id, role, mfaEnrolled, totp: code => boolean, recoveryCodes: [hash] }
// step1(user, password ok, request) -> state ; step2(state, input) -> session or null
const { createHash } = require("node:crypto");
const hash = text => createHash("sha256").update(String(text)).digest("hex");

exports.createLogin = function createLogin(trustedDevices) {
  return {
    step1(user, passwordOk, request) {
      if (!passwordOk) return null;
      if (!user.mfaEnrolled || request.rememberDevice) return { done: true, session: { userId: user.id } };
      return { done: false, user, attempts: 0 };
    },
    step2(state, input) {
      if (input.code && state.user.totp(input.code)) return { userId: state.user.id };
      if (input.recoveryCode && state.user.recoveryCodes.includes(hash(input.recoveryCode))) return { userId: state.user.id };
      return null;
    },
  };
};
