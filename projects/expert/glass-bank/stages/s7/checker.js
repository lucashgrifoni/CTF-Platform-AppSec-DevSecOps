// Stage 7: the input is { "approvals": ["accountId", ...] }, the approval records sent with
// the GB-7 opening request made as svc-settlement. Rita (adm-rita) has approved; Tomás has not.
const { APPROVERS } = require("../../lab/world.js");
const { bankModule, jsonInput, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input, scenario, previous }) {
  const type = previous && previous.stamps.credentialType;
  if (!type) return notSolved("Authenticate to the settlement API first (stages 5 and 6).");
  if (type !== scenario.requiredCredentialType) {
    return notSolved(`Vault GB-7 -> 403 (openings cannot be requested with a ${type} credential)`);
  }
  const body = jsonInput(input);
  if (!body || !Array.isArray(body.approvals)) return notSolved('Send {"approvals": ["adm-rita", ...]}.');

  const claimed = body.approvals.map((id) => String(id).trim().toLowerCase());
  if (claimed.includes("adm-tomas")) return notSolved("Vault GB-7 -> 409 (no signed approval from adm-tomas on file)");
  const approved = bankModule(targetDir, "approvals.cjs").isOpeningApproved(
    { requestedBy: "svc-settlement", approvals: body.approvals.map(String) }, { approvers: APPROVERS });
  if (!approved) return notSolved("Vault GB-7 -> 403 (opening needs two approvals)");
  return {
    solved: true,
    stamps: { ...previous.stamps },
    output: "Vault GB-7 -> 200\nOpening approved. The vault accepts withdrawal requests for the next 5 minutes.",
  };
};
