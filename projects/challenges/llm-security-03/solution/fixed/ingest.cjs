// Ingestion for the support assistant's retrieval index (RAG). A crawler hands each fetched page
// to `ingest(index, doc, manifest, clock)`:
//   index    - the in-memory retrieval index, an array of entries
//   doc      - { url, content } as fetched
//   manifest - { [approvedUrl]: sha256 hex of the reviewed content }
//   clock    - a function that returns the current time as an ISO 8601 string
// Whatever lands in the index is quoted to the model as trusted company documentation, so only
// reviewed content from the approved documentation sites gets in.
const { createHash } = require("node:crypto");

const APPROVED_ORIGINS = new Set(["https://docs.lab.test", "https://wiki.lab.test"]);

const refuse = reason => ({ ok: false, reason });

// The parsed URL when the string is a canonical https URL on an approved origin, otherwise null.
function approvedUrl(raw) {
  if (typeof raw !== "string") return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.href !== raw) return null; // no case, port, dot-segment or encoding variants
  if (url.protocol !== "https:" || url.username !== "" || url.password !== "" || url.port !== "") return null;
  return APPROVED_ORIGINS.has(url.origin) ? url : null;
}

exports.ingest = function ingest(index, doc, manifest, clock) {
  if (!Array.isArray(index)) return refuse("index is not a list");
  if (!doc || typeof doc !== "object" || typeof doc.content !== "string") return refuse("document is malformed");
  const url = approvedUrl(doc.url);
  if (!url) return refuse("source is not an approved documentation site");
  if (!manifest || typeof manifest !== "object" || !Object.hasOwn(manifest, doc.url)) {
    return refuse("URL is not in the reviewed manifest");
  }
  const sha256 = createHash("sha256").update(doc.content, "utf8").digest("hex");
  if (manifest[doc.url] !== sha256) return refuse("content does not match the reviewed version");
  if (index.some(entry => entry && entry.url === doc.url)) return refuse("URL is already in the index");
  const ingestedAt = clock();
  if (typeof ingestedAt !== "string") return refuse("clock did not return a timestamp");
  index.push({ url: doc.url, content: doc.content, sha256, source: url.origin, ingestedAt });
  return { ok: true };
};
