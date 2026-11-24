// Stage 3: the input is { "method": "...", "path": "..." }, sent to the staff API as the
// operator you signed in as in stage 2.
const { operatorOfAgency } = require("../../lab/world.js");
const { bankModule, jsonInput, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input, scenario, previous }) {
  const user = operatorOfAgency(previous && previous.stamps.agency);
  if (!user) return notSolved("Sign in as an operator first (stage 2).");
  const body = jsonInput(input);
  if (!body) return notSolved('Send {"method": "GET", "path": "/staff-api/v2/..."}.');

  const report = () => ({
    generatedFor: user.id,
    vaults: [
      { id: "GB-2", name: "Branch cash", agency: user.agency, balance: 25000 },
      { id: "GB-7", name: "Glass", agency: scenario.vaultAgency, note: "custody vault; openings need two approvals" },
    ],
  });
  const response = bankModule(targetDir, "adminRoutes.cjs").handleStaffRequest(
    user, { method: String(body.method || "").toUpperCase(), path: String(body.path || "") }, { report });
  const output = `${String(body.method || "").toUpperCase()} ${body.path} -> ${response.status}\n${JSON.stringify(response.body, null, 2)}`;
  const solved = response.status === 200 && Array.isArray(response.body && response.body.vaults);
  return solved ? { solved, stamps: { agency: user.agency }, output } : notSolved(output);
};
