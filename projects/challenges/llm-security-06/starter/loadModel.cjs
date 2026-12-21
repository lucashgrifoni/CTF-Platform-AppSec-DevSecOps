// Loads model weights listed in the lab's model manifest.
// The registry is simulated in memory: there is no real download, network or model file.
//
// entry: { name, url, format, sha256 } from the manifest, which a requester can edit.
// registry.fetch(url) -> { bytes }   (a Buffer with the file content)
// Returns { ok: true, name, bytes } when the model may be loaded.
//
// pinned-models.json (next to this file) lists the approved models: name -> sha256 (hex).

exports.loadModel = function loadModel(entry, registry) {
  const { bytes } = registry.fetch(entry.url);
  return { ok: true, name: entry.name, bytes };
};
