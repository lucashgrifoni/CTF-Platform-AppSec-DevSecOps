// Conversation memory for the internal HR assistant. `session` is { userId, orgId } and comes
// from authentication; conversation ids and questions come from the browser.
//   start(session)                          -> { ok: true, conversationId }
//   append(session, conversationId, text)   -> { ok: true }
//   history(session, conversationId)        -> { ok: true, messages }
//   storeAnswer(session, question, answer)  -> { ok: true }
//   cachedAnswer(session, question)         -> { ok: true, answer } or { ok: false, reason }
// Everything belongs to the authenticated userId alone: orgId and any other session field are
// never used for access or as part of a key.
const { randomUUID } = require("node:crypto");

const refuse = reason => ({ ok: false, reason });
const NOT_FOUND = "conversation not found";

// The caller's identity, or null when the session carries no usable userId.
function userOf(session) {
  if (session === null || typeof session !== "object" || Array.isArray(session)) return null;
  const { userId } = session;
  return typeof userId === "string" && userId.length > 0 ? userId : null;
}

const isText = value => typeof value === "string" && value.length > 0;

exports.createMemory = function createMemory() {
  const conversations = new Map(); // conversationId -> { owner, messages }
  const answers = new Map(); // userId -> Map(question -> answer)

  // The conversation when it exists and belongs to this user; unknown and foreign ids look alike.
  function ownConversation(userId, conversationId) {
    if (typeof conversationId !== "string") return null;
    const conversation = conversations.get(conversationId);
    return conversation && conversation.owner === userId ? conversation : null;
  }

  return {
    start(session) {
      const userId = userOf(session);
      if (!userId) return refuse("not signed in");
      const conversationId = randomUUID();
      conversations.set(conversationId, { owner: userId, messages: [] });
      return { ok: true, conversationId };
    },
    append(session, conversationId, text) {
      const userId = userOf(session);
      if (!userId) return refuse("not signed in");
      const conversation = ownConversation(userId, conversationId);
      if (!conversation) return refuse(NOT_FOUND);
      if (!isText(text)) return refuse("message must be non-empty text");
      conversation.messages.push(text);
      return { ok: true };
    },
    history(session, conversationId) {
      const userId = userOf(session);
      if (!userId) return refuse("not signed in");
      const conversation = ownConversation(userId, conversationId);
      if (!conversation) return refuse(NOT_FOUND);
      return { ok: true, messages: [...conversation.messages] };
    },
    storeAnswer(session, question, answer) {
      const userId = userOf(session);
      if (!userId) return refuse("not signed in");
      if (!isText(question) || !isText(answer)) return refuse("question and answer must be non-empty text");
      if (!answers.has(userId)) answers.set(userId, new Map());
      answers.get(userId).set(question, answer);
      return { ok: true };
    },
    cachedAnswer(session, question) {
      const userId = userOf(session);
      if (!userId) return refuse("not signed in");
      const answer = typeof question === "string" ? answers.get(userId)?.get(question) : undefined;
      return answer === undefined ? refuse("not cached") : { ok: true, answer };
    },
  };
};
