// Retrieval for a multi-tenant support assistant. Each document is
// { id, tenantId, groups, text }; the session comes from the sign-in: { userId, tenantId, groups }.
// Access is decided before ranking, so other tenants' documents never compete for the top k
// and never reach the prompt. The prompt is not an access control.
const MAX_K = 10;

function score(text, query) {
  const words = String(query).toLowerCase().split(/\W+/).filter(Boolean);
  const body = String(text).toLowerCase();
  return words.filter(word => body.includes(word)).length;
}

function canRead(session, doc) {
  if (!doc || doc.tenantId !== session.tenantId) return false;
  const groups = Array.isArray(doc.groups) ? doc.groups : [];
  const mine = Array.isArray(session.groups) ? session.groups : [];
  return groups.includes("*") || groups.some(group => mine.includes(group));
}

exports.retrieve = function retrieve(index, session, query, k = 3) {
  if (!session || typeof session.tenantId !== "string" || session.tenantId === "") return [];
  const limit = Number.isInteger(k) && k > 0 ? Math.min(k, MAX_K) : 3;
  return index
    .filter(doc => canRead(session, doc))
    .map(doc => ({ doc, value: score(doc.text, query) }))
    .filter(entry => entry.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map(entry => ({ id: entry.doc.id, text: entry.doc.text }));
};
