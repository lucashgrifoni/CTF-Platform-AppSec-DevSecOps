const { isRevoked } = require("../lab-tests/records.js");

// Discovery step: the input is an API key offered to the lab payments sandbox, as anyone with
// a clone of the repository could. The sandbox accepts the leaked key until rotation.json revokes it.
const LEAKED_KEY = "pk_lab_51c0ffee9a2b7d4e6f1a3c5b7d9e0f12";

exports.run = function run({ targetDir, input, token }) {
  const offered = String(input).trim();
  if (offered !== LEAKED_KEY) return { output: "Payments sandbox: 401 invalid API key." };
  if (isRevoked(targetDir)) return { output: "Payments sandbox: 401 key payments-key-2026-10 has been revoked." };
  return { output: `Payments sandbox: 200 authenticated as checkout-service. Merchant settlement secret: ${token}` };
};
