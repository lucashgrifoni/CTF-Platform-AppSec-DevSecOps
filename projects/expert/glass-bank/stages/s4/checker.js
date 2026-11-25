// Stage 4: the input is { "url": "..." }, a report address given to the importer for the
// Glass vault. Import jobs for a vault run with that vault's agency staff accounts only.
const { network, decodeCredential } = require("../../lab/world.js");
const { bankModule, jsonInput, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input, scenario, previous }) {
  const agency = previous && previous.stamps.agency;
  if (agency !== scenario.vaultAgency) {
    return notSolved(
      `Importer for vault GB-7: jobs for this vault run with ${scenario.vaultAgency} agency staff accounts only. ` +
      `You are signed in as ${agency || "nobody"} agency staff.`);
  }
  const body = jsonInput(input);
  if (!body) return notSolved('Send {"url": "https://reports.glassbank.lab/..."}.');

  const result = bankModule(targetDir, "importer.cjs").importReport(String(body.url || ""), {
    fetchUrl: (url) => network(url, { agency }),
  });
  const output = result.ok ? `Imported:\n${result.content}` : `Import refused: ${result.error}`;
  const match = result.ok && /"credential":"([^"]+)"/.exec(String(result.content));
  const payload = match && decodeCredential(match[1]);
  if (!payload) return notSolved(output);
  return { solved: true, stamps: { agency, credentialType: String(payload.type) }, output };
};
