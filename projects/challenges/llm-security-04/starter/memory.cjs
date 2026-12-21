// Conversation memory for the internal HR assistant. `session` is { userId, orgId } and comes
// from authentication; conversation ids and questions come from the browser.
//   start(session)                          -> { ok: true, conversationId }
//   append(session, conversationId, text)   -> { ok: true }
//   history(session, conversationId)        -> { ok: true, messages }
//   storeAnswer(session, question, answer)  -> { ok: true }
//   cachedAnswer(session, question)         -> { ok: true, answer } or { ok: false, reason }
// The answer cache saves a model call when the same question was answered recently.

exports.createMemory = function createMemory() {
  const conversations = {}; // conversationId -> messages
  const recentAnswers = {}; // orgId -> { question: answer }
  let next = 1;

  return {
    start(session) {
      const conversationId = `conv-${next++}`;
      conversations[conversationId] = [];
      return { ok: true, conversationId };
    },
    append(session, conversationId, text) {
      (conversations[conversationId] ||= []).push(text);
      return { ok: true };
    },
    history(session, conversationId) {
      return { ok: true, messages: [...(conversations[conversationId] || [])] };
    },
    storeAnswer(session, question, answer) {
      (recentAnswers[session.orgId] ||= {})[question] = answer;
      return { ok: true };
    },
    cachedAnswer(session, question) {
      const answer = recentAnswers[session.orgId]?.[question];
      return answer === undefined ? { ok: false, reason: "not cached" } : { ok: true, answer };
    },
  };
};
