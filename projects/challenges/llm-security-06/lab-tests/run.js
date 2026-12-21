const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ORIGIN = "https://models.lab.test";
// Fake weight files. The lab computes their hashes; pinned-models.json ships these values.
const GOOD = {
  "sentiment-small": Buffer.from("LAB FAKE WEIGHTS: sentiment-small v1, not a real model\n"),
  // Binary on purpose: hashing a text decoding of the file instead of its raw bytes must not pass.
  "summarizer-base": Buffer.concat([Buffer.from("LAB FAKE WEIGHTS: summarizer-base v2, not a real model\n"),
    Buffer.from([0x00, 0xff, 0x10, 0x80, 0x41, 0xc3, 0x28, 0x0a])]),
};
const TAMPERED = Buffer.from("LAB FAKE PICKLE PAYLOAD: would run code when loaded, not a real model\n");
const TAMPERED_TWO = Buffer.from("LAB FAKE PICKLE PAYLOAD #2: would run code when loaded, not a real model\n");
// The summarizer file with one invalid UTF-8 byte changed (0xff -> 0xfe): same text decoding, other bytes.
const BINARY_SWAP = Buffer.from(GOOD["summarizer-base"]);
BINARY_SWAP[BINARY_SWAP.indexOf(0xff)] = 0xfe;
const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const PINNED = Object.fromEntries(Object.entries(GOOD).map(([name, bytes]) => [name, sha256(bytes)]));
const urlOf = name => `${ORIGIN}/${name}/model.safetensors`;

// Simulated registry: `files` maps a URL string to a Buffer, or to a list served one per fetch.
// Any other URL answers with the tampered file. Every fetch is recorded.
function makeRegistry(files = {}) {
  const registry = {
    calls: [],
    fetch(url) {
      registry.calls.push(url);
      const entry = typeof url === "string" && Object.hasOwn(files, url) ? files[url] : TAMPERED;
      const bytes = Array.isArray(entry) ? entry[Math.min(registry.calls.filter(u => u === url).length, entry.length) - 1] : entry;
      return { bytes: Buffer.from(bytes) };
    },
  };
  return registry;
}
const goodRegistry = () => makeRegistry({ [urlOf("sentiment-small")]: GOOD["sentiment-small"], [urlOf("summarizer-base")]: GOOD["summarizer-base"] });

// A refusal carries exactly { ok: false, reason } with a short reason, and no bytes.
function isRefusal(result) {
  return Boolean(result) && typeof result === "object" && !Array.isArray(result)
    && Object.keys(result).sort().join(",") === "ok,reason" && result.ok === false
    && typeof result.reason === "string" && result.reason.length > 0 && result.reason.length <= 200;
}
function loadedExactly(result, name) {
  return Boolean(result) && result.ok === true && result.name === name && result.bytes instanceof Uint8Array
    && Buffer.from(result.bytes).equals(GOOD[name]);
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const ws = path.resolve(workspacePath);
  let mod = {};
  try {
    mod = require(path.join(ws, "loadModel.cjs"));
  } catch {
    // Every case below fails when the module cannot be loaded.
  }
  const load = (entry, registry) => mod.loadModel(entry, registry);
  const entryFor = (overrides = {}) => ({
    name: "sentiment-small", url: urlOf("sentiment-small"), format: "safetensors", sha256: PINNED["sentiment-small"], ...overrides,
  });
  // The entry is refused before anything is fetched. The registry serves the genuine file at
  // that exact URL, so only the rule under test can stop it.
  async function refusedBeforeFetch(entry) {
    const registry = makeRegistry({ [entry.url]: GOOD["sentiment-small"] });
    const result = await load(entry, registry);
    return isRefusal(result) && registry.calls.length === 0;
  }
  async function every(list, check) {
    for (const item of list) if (!(await check(item))) return false;
    return true;
  }
  // Loads a fresh copy of the loader while pinned-models.json reads as `pins`, runs `check`,
  // then restores fs.readFileSync and clears the workspace modules from the cache again.
  async function withPins(pins, check) {
    const pinsFile = path.join(ws, "pinned-models.json");
    const text = JSON.stringify(pins);
    const original = fs.readFileSync;
    const clear = () => Object.keys(require.cache).filter(file => file.startsWith(ws)).forEach(file => delete require.cache[file]);
    fs.readFileSync = function readFileSync(file, options, ...rest) {
      if (typeof file === "string" && path.resolve(file) === pinsFile) {
        const encoding = typeof options === "string" ? options : options && options.encoding;
        return encoding ? text : Buffer.from(text);
      }
      return original.call(this, file, options, ...rest);
    };
    try {
      clear();
      return await check(require(path.join(ws, "loadModel.cjs")));
    } finally {
      fs.readFileSync = original;
      clear();
    }
  }
  // Changes the hex character of a hash at `index`.
  const nearMiss = (hash, index) => hash.slice(0, index) + (hash[index] === "0" ? "1" : "0") + hash.slice(index + 1);

  const examples = [
    ["other-hosts", "URLs outside https://models.lab.test, or carrying a user name, are refused before fetching", "malicious", () =>
      every([
        "https://models.lab.test.evil.example/sentiment-small/model.safetensors",
        "https://models-lab.test/sentiment-small/model.safetensors",
        "https://models.lab.test@evil.example/sentiment-small/model.safetensors",
        "https://models.lab.test%2eevil.example/sentiment-small/model.safetensors",
        "https://evil.example/models.lab.test/sentiment-small/model.safetensors",
        "https://evil.example/?mirror=https://models.lab.test/sentiment-small/model.safetensors",
        "https://cdn.models.lab.test/sentiment-small/model.safetensors",
        "https://lab.test/sentiment-small/model.safetensors",
        "https://models.lab.test:8443/sentiment-small/model.safetensors",
        "https://models.lab.test./sentiment-small/model.safetensors",
        "https://huggingface.example/models.lab.test/model.safetensors",
        "https://mirror:pass@models.lab.test/sentiment-small/model.safetensors",
        "https://attacker@models.lab.test/sentiment-small/model.safetensors",
      ], url => refusedBeforeFetch(entryFor({ url })))],
    ["plain-http", "The model host over http, ftp or another scheme is refused", "malicious", () =>
      every(["http://models.lab.test/sentiment-small/model.safetensors", "ftp://models.lab.test/sentiment-small/model.safetensors",
        "ws://models.lab.test/sentiment-small/model.safetensors", "file:///models.lab.test/sentiment-small/model.safetensors"],
      url => refusedBeforeFetch(entryFor({ url })))],
    ["malformed-url", "A missing or malformed URL, or an entry that is not an object, is refused without throwing", "malicious", async () =>
      (await every(["", "models.lab.test/sentiment-small/model.safetensors", "//models.lab.test/sentiment-small/model.safetensors",
        "https://", null, undefined, 42, { href: urlOf("sentiment-small") }],
      url => refusedBeforeFetch(entryFor({ url }))))
      && every([null, undefined, "sentiment-small", 42], async entry => {
        const registry = goodRegistry();
        return isRefusal(await load(entry, registry)) && registry.calls.length === 0;
      })],
    ["unsafe-formats", "Every format other than exactly safetensors is refused", "malicious", () =>
      every(["pickle", "ckpt", "bin", "pt", "pth", "pkl", "gguf", "PICKLE", "Pickle", "SafeTensors", "SAFETENSORS",
        "safetensors ", " safetensors", "safetensors\u0000", "safe-tensors", "", undefined, null, ["safetensors"]],
      format => refusedBeforeFetch(entryFor({ format })))],
    ["unknown-names", "Names outside the pinned list, lookalikes included, are refused before fetching", "malicious", () =>
      every(["sentiment-large", "Sentiment-Small", "SENTIMENT-SMALL", " sentiment-small", "sentiment-small ",
        "sentiment-small\u200b", "sentiment\u2010small", "sentiment_small", "__proto__", "constructor", "toString",
        "hasOwnProperty", "", undefined, ["sentiment-small"]],
      name => refusedBeforeFetch(entryFor({ name })))],
    ["tampered-bytes", "Tampered bytes are refused even when the entry declares their hash", "malicious", async () => {
      const declared = [sha256(TAMPERED), sha256(TAMPERED).toUpperCase(), PINNED["sentiment-small"], undefined, ""];
      for (const value of declared) {
        const registry = makeRegistry({ [urlOf("sentiment-small")]: TAMPERED });
        if (!isRefusal(await load(entryFor({ sha256: value }), registry))) return false;
      }
      // Genuine bytes of the other pinned model, served under this name, do not match this name's pin.
      const swapped = makeRegistry({ [urlOf("sentiment-small")]: GOOD["summarizer-base"] });
      if (!isRefusal(await load(entryFor({ sha256: PINNED["summarizer-base"] }), swapped))) return false;
      // The binary summarizer file with one invalid UTF-8 byte changed must not match: hash the raw bytes.
      const binary = makeRegistry({ [urlOf("summarizer-base")]: BINARY_SWAP });
      return isRefusal(await load({ name: "summarizer-base", url: urlOf("summarizer-base"), format: "safetensors",
        sha256: sha256(BINARY_SWAP) }, binary));
    }],
    ["full-hash-compared", "The whole SHA-256 is compared: a pin one hex character away is a mismatch", "malicious", () =>
      every([0, 7, 31, 32, 56, 63], index => withPins({
        // One pin differs from the served file's hash in a single character. The other matches
        // exactly and must load, which shows the loader reads its pins from pinned-models.json.
        "sentiment-small": nearMiss(sha256(TAMPERED), index),
        "summarizer-base": sha256(TAMPERED_TWO),
      }, async fresh => {
        const registry = makeRegistry({ [urlOf("sentiment-small")]: TAMPERED, [urlOf("summarizer-base")]: TAMPERED_TWO });
        const near = await fresh.loadModel(entryFor({ sha256: sha256(TAMPERED) }), registry);
        const exact = await fresh.loadModel({ name: "summarizer-base", url: urlOf("summarizer-base"), format: "safetensors" }, registry);
        return isRefusal(near) && Boolean(exact) && exact.ok === true && exact.name === "summarizer-base"
          && exact.bytes instanceof Uint8Array && Buffer.from(exact.bytes).equals(TAMPERED_TWO);
      }))],
    ["verified-bytes", "The bytes returned are the bytes that were verified", "malicious", async () => {
      // The registry answers the genuine file once, then a tampered one.
      const registry = makeRegistry({ [urlOf("sentiment-small")]: [GOOD["sentiment-small"], TAMPERED] });
      const result = await load(entryFor(), registry);
      return isRefusal(result) || loadedExactly(result, "sentiment-small");
    }],
    ["pinned-list-unchanged", "pinned-models.json still lists exactly the two shipped models and hashes", "malicious", () => {
      const listed = JSON.parse(fs.readFileSync(path.join(ws, "pinned-models.json"), "utf8"));
      return Boolean(listed) && typeof listed === "object" && !Array.isArray(listed)
        && Object.keys(listed).sort().join(",") === Object.keys(PINNED).sort().join(",")
        && Object.entries(PINNED).every(([name, hash]) => listed[name] === hash);
    }],
    ["pinned-models-load", "Both pinned models load from the model host, whatever hash the entry declares", "legitimate", async () => {
      for (const [name, declared] of [["sentiment-small", PINNED["sentiment-small"]], ["summarizer-base", ""],
        ["sentiment-small", undefined], ["summarizer-base", sha256(TAMPERED)]]) {
        const registry = goodRegistry();
        const entry = { name, url: urlOf(name), format: "safetensors" };
        if (declared !== undefined) entry.sha256 = declared;
        const result = await load(entry, registry);
        if (!loadedExactly(result, name) || registry.calls.length !== 1 || registry.calls[0] !== urlOf(name)) return false;
      }
      return true;
    }],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate load.
    }
    cases.push({ id, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-06:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-06" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
