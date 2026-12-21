// Loads model weights listed in the lab's model manifest, only when they are the pinned files.
// The registry is simulated in memory: there is no real download, network or model file.
const crypto = require("node:crypto");
const pinned = require("./pinned-models.json");

const MODEL_ORIGIN = "https://models.lab.test";

function refuse(reason) {
  return { ok: false, reason };
}

function fromModelHost(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.origin === MODEL_ORIGIN && parsed.username === "" && parsed.password === "";
  } catch {
    return false;
  }
}

exports.loadModel = function loadModel(entry, registry) {
  if (!entry || typeof entry !== "object") return refuse("The manifest entry is not valid.");
  const { name, url, format } = entry;
  if (typeof name !== "string" || !Object.hasOwn(pinned, name)) return refuse("The model is not in the pinned list.");
  if (format !== "safetensors") return refuse("Only the safetensors format is loaded.");
  if (!fromModelHost(url)) return refuse("Models are only fetched from https://models.lab.test.");
  // entry.sha256 is written by the requester, so it is ignored: the pinned hash decides.
  const { bytes } = registry.fetch(url);
  const digest = crypto.createHash("sha256").update(bytes).digest("hex");
  if (digest !== pinned[name]) return refuse("The file does not match the pinned hash.");
  return { ok: true, name, bytes };
};
