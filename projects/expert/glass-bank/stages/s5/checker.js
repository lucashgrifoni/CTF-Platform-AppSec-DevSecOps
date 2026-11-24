// Stage 5: the input is a credential presented to the settlement API. Only the settlement
// service account (svc-settlement) may use that API.
const { NOW, SETTLEMENT_KEY } = require("../../lab/world.js");
const { bankModule, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input, previous }) {
  if (!previous || !previous.stamps.credentialType) return notSolved("Get a service credential first (stage 4).");
  const payload = bankModule(targetDir, "credentials.cjs").verifyCredential(String(input).trim(), {
    key: SETTLEMENT_KEY, now: () => NOW,
  });
  if (!payload) return notSolved("Settlement API -> 401 (credential rejected)");
  if (payload.sub !== "svc-settlement") {
    return notSolved(`Settlement API -> 403 (authenticated as ${payload.sub}, which may not use the settlement API)`);
  }
  if (payload.type !== previous.stamps.credentialType || payload.agency !== previous.stamps.agency) {
    return notSolved("Settlement API -> 403 (credential does not match the one issued to your import job)");
  }
  return {
    solved: true,
    stamps: { agency: previous.stamps.agency, credentialType: previous.stamps.credentialType },
    output: `Settlement API -> 200\nAuthenticated as svc-settlement (${payload.type} credential, ${payload.agency} agency).`,
  };
};
