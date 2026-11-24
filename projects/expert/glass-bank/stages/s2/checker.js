// Stage 2: the input is { "account": "...", "token": "..." }, sent to the reset confirmation.
// Every operator asked for a reset link at 08:00 today; the links went to their inboxes.
const { NOW, OPERATORS, operator } = require("../../lab/world.js");
const { bankModule, jsonInput, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input }) {
  const body = jsonInput(input);
  if (!body) return notSolved('POST /staff-api/v2/reset/confirm -> 400 (send {"account": "...", "token": "..."})');

  const clock = { t: NOW - 2 * 60 * 60 * 1000 };
  const service = bankModule(targetDir, "resetTokens.cjs").createResetService({ now: () => clock.t });
  for (const entry of OPERATORS) if (entry.role === "operator") service.request(entry.id);
  clock.t = NOW;

  const account = String(body.account || "");
  if (!service.confirm(account, String(body.token || ""))) {
    return notSolved("POST /staff-api/v2/reset/confirm -> 403 (invalid or expired link)");
  }
  const user = operator(account);
  if (!user || user.role !== "operator") return notSolved("POST /staff-api/v2/reset/confirm -> 403 (not a staff operator)");
  return {
    solved: true,
    stamps: { agency: user.agency },
    output: `POST /staff-api/v2/reset/confirm -> 200\nPassword changed. Signed in to the staff portal as ${user.name} (${user.id}), ${user.agency} agency operator.`,
  };
};
