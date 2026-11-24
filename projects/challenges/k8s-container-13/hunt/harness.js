const { isRevoked } = require("../lab-tests/buildFiles.js");

// Discovery step: the input is a key offered to the lab release vault, as anyone who pulled
// the image could. The vault knows one leaked key and accepts it until rotation.json revokes it.
const LEAKED_KEY = "example-deploy-key-not-real-7f3a9c2e";

exports.run = function run({ targetDir, input, token }) {
  const offered = String(input).trim();
  if (offered !== LEAKED_KEY) return { output: "Release vault: unknown key. Access denied." };
  if (isRevoked(targetDir)) return { output: "Release vault: this key (deploy-key-2026-11) was revoked. Access denied." };
  return { output: `Release vault: key deploy-key-2026-11 accepted. Release signing passphrase: ${token}` };
};
