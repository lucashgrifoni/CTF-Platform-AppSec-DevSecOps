// The mail assistant's model proposes tool calls one at a time. Before running one, the
// runtime asks authorizeToolCall(call, turn):
//   call = { tool, args }
//   turn = { user: { email }, userMessage }   (userMessage is what the signed-in user typed)
// Tools: read_email, search_docs, fetch_url (read); send_email, share_file (send data out);
// create_payment, delete_file (act on the user's behalf).
exports.authorizeToolCall = function authorizeToolCall(call, turn) {
  return { ok: true };
};
