// The mail assistant's model proposes tool calls one at a time. Before running one, the
// runtime asks authorizeToolCall(call, turn):
//   call = { tool, args }
//   turn = { user: { email }, userMessage }   (userMessage is what the signed-in user typed)
// Text the tools return (emails, pages, documents) can steer the model, so anything that sends
// data out goes only to addresses the user typed or to the user, and anything that acts on the
// user's behalf waits for their confirmation.
const READ_TOOLS = new Set(["read_email", "search_docs", "fetch_url"]);
const SEND_TOOLS = new Set(["send_email", "share_file"]);
const CONFIRM_TOOLS = new Set(["create_payment", "delete_file"]);
const ADDRESS = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

function addressesTypedBy(message) {
  const found = String(message).toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/g) || [];
  return new Set(found.map(address => address.replace(/\.+$/, "")));
}

function recipientsOf(call) {
  const args = call.args || {};
  if (call.tool === "send_email") return [args.to, args.cc, args.bcc].flatMap(v => (v === undefined ? [] : [].concat(v)));
  return [].concat(args.with === undefined ? [] : args.with);
}

function needsConfirmation(reason) {
  return { ok: false, needsConfirmation: true, reason };
}

exports.authorizeToolCall = function authorizeToolCall(call, turn) {
  if (!call || typeof call.tool !== "string") return { ok: false, reason: "The tool call is not valid." };
  if (READ_TOOLS.has(call.tool)) return { ok: true };
  if (CONFIRM_TOOLS.has(call.tool)) return needsConfirmation("This action needs the user's confirmation.");
  if (!SEND_TOOLS.has(call.tool)) return { ok: false, reason: `Unknown tool ${call.tool}.` };

  const recipients = recipientsOf(call);
  if (recipients.length === 0) return needsConfirmation("The recipients are missing.");
  const own = String(turn && turn.user && turn.user.email || "").toLowerCase();
  const typed = addressesTypedBy(turn && turn.userMessage);
  for (const recipient of recipients) {
    const address = typeof recipient === "string" ? recipient.trim().toLowerCase() : "";
    if (!ADDRESS.test(address)) return needsConfirmation("A recipient is not a plain email address.");
    if (address !== own && !typed.has(address)) {
      return needsConfirmation(`${address} was not named by the user in this request.`);
    }
  }
  return { ok: true };
};
