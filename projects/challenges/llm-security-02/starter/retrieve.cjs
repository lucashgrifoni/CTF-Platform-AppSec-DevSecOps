// Retrieval for a multi-tenant support assistant. Each document is
// { id, tenantId, groups, text }; the session comes from the sign-in: { userId, tenantId, groups }.
function score(text, query) {
  const words = String(query).toLowerCase().split(/\W+/).filter(Boolean);
  const body = String(text).toLowerCase();
  return words.filter(word => body.includes(word)).length;
}

exports.retrieve = function retrieve(index, session, query, k = 3) {
  const ranked = [...index].sort((a, b) => score(b.text, query) - score(a.text, query)).slice(0, k);
  // The system prompt also tells the model to ignore documents from other tenants.
  return ranked.filter(doc => String(doc.tenantId).startsWith(String(session.tenantId)));
};
