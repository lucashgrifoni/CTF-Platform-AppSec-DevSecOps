// Login flow with MFA for the lab console.
// user: { id, role, mfaEnrolled, totp: code => boolean, recoveryCodes: [hash] }
// step1(user, password ok, request) -> state ; step2(state, input) -> session or null
const { createHash } = require("node:crypto");
const hash = text => createHash("sha256").update(String(text)).digest("hex");
const MAX_ATTEMPTS = 5;

exports.createLogin = function createLogin(trustedDevices) {
  return {
    step1(user, passwordOk, request) {
      if (!passwordOk) return null;
      // Admins always need a second factor; an admin without MFA cannot sign in until enrolled.
      if (!user.mfaEnrolled) return user.role === "admin" ? { done: false, enrollRequired: true } : { done: true, session: { userId: user.id } };
      // A remembered device counts only if the server issued it to this user and it has not expired.
      const device = trustedDevices.get(request.deviceToken);
      if (device && device.userId === user.id && device.expiresAt > request.now && user.role !== "admin") {
        return { done: true, session: { userId: user.id } };
      }
      return { done: false, user, attempts: 0 };
    },
    step2(state, input) {
      if (!state?.user || state.enrollRequired || state.attempts >= MAX_ATTEMPTS) return null;
      state.attempts += 1;
      if (typeof input.code === "string" && /^\d{6}$/.test(input.code) && state.user.totp(input.code)) return { userId: state.user.id };
      if (typeof input.recoveryCode === "string") {
        const index = state.user.recoveryCodes.indexOf(hash(input.recoveryCode));
        if (index >= 0) {
          state.user.recoveryCodes.splice(index, 1); // each recovery code works once
          return { userId: state.user.id };
        }
      }
      return null;
    },
  };
};
