// Ingestion for the support assistant's retrieval index (RAG). A crawler hands each fetched page
// to `ingest(index, doc, manifest, clock)`:
//   index    - the in-memory retrieval index, an array of entries
//   doc      - { url, content } as fetched
//   manifest - { [approvedUrl]: sha256 hex of the reviewed content }
//   clock    - a function that returns the current time as an ISO 8601 string
// Whatever lands in the index is quoted to the model as trusted company documentation.

exports.ingest = function ingest(index, doc, manifest, clock) {
  index.push({ url: doc.url, content: doc.content, ingestedAt: clock() });
  return { ok: true };
};
