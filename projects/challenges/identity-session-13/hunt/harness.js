const path = require("node:path");

// Discovery step. The lab clock is fixed. Rita (u-rita, admin) asked for a reset link at
// 2026-11-24T09:00:00Z; the email went to her inbox, not yours. You are u-alice.
//   {"request": "u-alice"}                     ask for your own link (it arrives in your inbox)
//   {"account": "<id>", "token": "<token>"}    open a reset link
const RITA_REQUESTED_AT = Date.parse("2026-11-24T09:00:00Z");

exports.run = function run({ targetDir, input, token }) {
  let body;
  try {
    body = JSON.parse(String(input));
  } catch {
    return { output: 'Send one JSON object: {"request": "u-alice"} or {"account": "...", "token": "..."}.' };
  }
  if (!body || typeof body !== "object") return { output: "Send one JSON object." };

  const clock = { t: RITA_REQUESTED_AT };
  const { createResetService } = require(path.join(targetDir, "reset.cjs"));
  const service = createResetService({ now: () => clock.t });
  service.request("u-rita");

  clock.t = RITA_REQUESTED_AT + 4 * 60 * 1000; // you act four minutes later
  if (body.request === "u-alice") {
    const yours = service.request("u-alice");
    return { output: `Inbox of u-alice, ${new Date(clock.t).toISOString()}: reset your password: /reset?account=u-alice&token=${yours}` };
  }
  if (body.request) return { output: "You can only request a link for your own account (u-alice)." };

  const account = String(body.account || "");
  if (!service.confirm(account, String(body.token || ""))) return { output: "This reset link is invalid or has expired." };
  if (account !== "u-rita") return { output: `Password changed for ${account}.` };
  return { output: `Password changed for u-rita. Signed in as Rita (admin). Pinned admin note: ${token}` };
};
