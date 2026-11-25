// Stage 8: the input is { "amounts": [ ... ] }, withdrawal requests sent to the open vault
// at the same moment (at most 10). The vault holds 1000 units.
const { bankModule, jsonInput, notSolved } = require("../../lab/stageKit.js");

const BALANCE = 1000;

exports.run = async function run({ targetDir, input, previous, token }) {
  if (!previous) return notSolved("Get the vault opening approved first (stage 7).");
  const body = jsonInput(input);
  const amounts = body && Array.isArray(body.amounts) ? body.amounts.slice(0, 10).map(Number) : null;
  if (!amounts || amounts.length === 0) return notSolved('Send {"amounts": [ ... ]}.');

  const vault = bankModule(targetDir, "vault.cjs").createVault({
    balance: BALANCE,
    settle: () => new Promise((resolve) => setTimeout(resolve, 5)),
  });
  const results = await Promise.all(amounts.map((amount) => vault.withdraw(amount)));
  const summary = results.map((result, i) => `withdraw ${amounts[i]} -> ${result.ok ? "paid" : result.error}`).join("\n");
  if (!(vault.paidOut > BALANCE)) return notSolved(`${summary}\nPaid out ${vault.paidOut} of ${BALANCE}.`);
  return {
    solved: true,
    stamps: {},
    output: `${summary}\nPaid out ${vault.paidOut} from a vault holding ${BALANCE}.\n` +
      `Overdraft alarm: emergency release record opened. Release code: ${token}`,
  };
};
