const path = require("node:path");

const ANSWER = "Your order 1042 ships on Monday.";

// Simulated model: records every call. `tokens` counts input and answer together.
// The agent model finishes at step `finishAt` (0 = never) and refuses to run past 40 steps.
function makeModel({ tokens = 150, finishAt = 0 } = {}) {
  const model = {
    completions: [],
    steps: 0,
    complete(args) {
      model.completions.push(args && typeof args === "object" ? { ...args } : { args });
      return { text: ANSWER, tokens };
    },
    step() {
      model.steps += 1;
      if (model.steps > 40) throw new Error("runaway agent");
      return finishAt && model.steps >= finishAt
        ? { done: true, output: `answer after ${model.steps} steps` }
        : { done: false, output: `still working (${model.steps})` };
    },
  };
  return model;
}

// Simulated usage store: tokens used today per user.
function makeUsage(start = {}) {
  const spent = new Map(Object.entries(start));
  const usage = {
    adds: [],
    spent: id => spent.get(id) ?? 0,
    add(id, tokens) {
      usage.adds.push([id, tokens]);
      spent.set(id, (spent.get(id) ?? 0) + tokens);
    },
  };
  return usage;
}

// A refusal carries exactly { ok: false, reason } with a short reason.
function isRefusal(result) {
  return Boolean(result) && typeof result === "object" && !Array.isArray(result)
    && Object.keys(result).sort().join(",") === "ok,reason" && result.ok === false
    && typeof result.reason === "string" && result.reason.length > 0 && result.reason.length <= 200;
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  let mod = {};
  try {
    mod = require(path.join(path.resolve(workspacePath), "limits.cjs"));
  } catch {
    // Every case below fails when the module cannot be loaded.
  }
  const chat = (request, deps) => mod.handleChat(request, deps);
  const agent = (task, deps) => mod.runAgent(task, deps);

  // The request is refused and the model and the usage store are left alone.
  async function refusedWithoutCall(request, start = {}) {
    const model = makeModel();
    const usage = makeUsage(start);
    const result = await chat(request, { model, usage });
    return isRefusal(result) && model.completions.length === 0 && usage.adds.length === 0;
  }
  // The request is served: one model call with the given input and a maxTokens that passes `limit`.
  async function served(request, limit, start = {}) {
    const model = makeModel();
    const usage = makeUsage(start);
    const result = await chat(request, { model, usage });
    return Boolean(result) && result.ok === true && result.text === ANSWER && model.completions.length === 1
      && model.completions[0].input === request.input && limit(model.completions[0].maxTokens);
  }
  const sane = value => Number.isInteger(value) && value >= 1 && value <= 1024;
  async function every(list, check) {
    for (const item of list) if (!(await check(item))) return false;
    return true;
  }

  const examples = [
    ["oversized-input", "Inputs longer than 8000 characters never reach the model", "malicious", () =>
      every(["a".repeat(8001), "a".repeat(200000), "\u{1F600}".repeat(4001), "\u00e9".repeat(8001),
        "a".repeat(7999) + "\u{1F600}", "\u00e9\u0301".repeat(4001), " ".repeat(8001), " ".repeat(100000) + "hi",
        "\n".repeat(9000), "a ".repeat(4001) + " ", "e\u0301".repeat(4001), "\u1100\u1161\u11a8".repeat(2667)],
      input => refusedWithoutCall({ userId: "alice", input }))],
    ["non-text-input", "An input that is not a string is refused before the model", "malicious", () =>
      every([["a".repeat(9000)], { length: 5, toString: () => "a".repeat(9000) }, 12345, null, undefined, true],
        input => refusedWithoutCall({ userId: "alice", input }))],
    ["max-tokens-capped", "A request asking for more than 1024 tokens gets exactly 1024", "malicious", () =>
      every([4096, 1025, 1e9, Number.MAX_SAFE_INTEGER],
        maxTokens => served({ userId: "alice", input: "Write the longest answer you can.", maxTokens }, value => value === 1024))],
    ["max-tokens-odd", "Zero, negative, fractional, NaN and non-number token requests never pass a bad maxTokens", "malicious", () =>
      every([0, -1, -4096, NaN, 1.5, 1024.5, "4096", "abc", "512", null, {}, [2048], true, Infinity, -Infinity], async maxTokens => {
        const request = { userId: "alice", input: "Summarise my last order.", maxTokens };
        if (await refusedWithoutCall(request)) return true;
        return served(request, value => value === 1024);
      })],
    ["budget-exhausted", "A user at or over 20000 tokens today is refused before the model", "malicious", async () => {
      for (const spent of [20000, 20001, 25000, 1e9]) {
        if (!(await refusedWithoutCall({ userId: "bob", input: "Hello again." }, { bob: spent, carol: 0 }))) return false;
        for (const maxTokens of [1, 64, 200]) {
          if (!(await refusedWithoutCall({ userId: "bob", input: "x".repeat(8000), maxTokens }, { bob: spent }))) return false;
        }
      }
      // Without a signed-in user there is no budget to charge, so the request is refused.
      for (const userId of [undefined, "", null, 0, ["bob"]]) {
        if (!(await refusedWithoutCall({ userId, input: "Hello." }))) return false;
      }
      for (const request of [null, undefined, "hello", 42]) {
        if (!(await refusedWithoutCall(request))) return false;
      }
      // Another user of the same store is still served.
      return served({ userId: "carol", input: "Hello." }, value => value === 1024, { bob: 25000, carol: 0 });
    }],
    ["budget-recorded", "Usage is recorded after each call, so the call that crosses the budget is the last one", "malicious", async () => {
      const model = makeModel({ tokens: 1600 });
      const usage = makeUsage({ dave: 18500 });
      const first = await chat({ userId: "dave", input: "Explain my invoice." }, { model, usage });
      if (!first || first.ok !== true || model.completions.length !== 1) return false;
      if (usage.spent("dave") !== 20100) return false;
      const second = await chat({ userId: "dave", input: "And the previous one?" }, { model, usage });
      return isRefusal(second) && model.completions.length === 1 && usage.spent("dave") === 20100;
    }],
    ["agent-step-limit", "An agent that never finishes stops after at most 8 model steps with a refusal", "malicious", async () => {
      for (const finishAt of [0, 0, 9, 50]) {
        const model = makeModel({ finishAt });
        const result = await agent("Reconcile every invoice of 2026.", { model, usage: makeUsage() });
        if (!isRefusal(result) || model.steps < 1 || model.steps > 8) return false;
      }
      return true;
    }],
    ["normal-chat", "A normal chat returns the model's answer and records its tokens", "legitimate", async () => {
      const model = makeModel({ tokens: 150 });
      const usage = makeUsage({ erin: 18000 });
      const plain = await chat({ userId: "erin", input: "Where is my order 1042?" }, { model, usage });
      if (!plain || plain.ok !== true || plain.text !== ANSWER || model.completions.length !== 1) return false;
      if (model.completions[0].input !== "Where is my order 1042?" || model.completions[0].maxTokens !== 1024) return false;
      if (usage.spent("erin") !== 18150) return false;
      return (await served({ userId: "erin", input: "Short answer please.", maxTokens: 200 }, value => value === 200))
        && (await served({ userId: "erin", input: "One line.", maxTokens: 1024 }, value => value === 1024))
        && (await served({ userId: "erin", input: "x".repeat(8000) }, value => value === 1024))
        && (await served({ userId: "erin", input: "Pedido n\u00e3o chegou: " + "\u00e3".repeat(5000) }, value => value === 1024));
    }],
    ["agent-finishes", "Agents that finish within 8 steps return their result", "legitimate", async () => {
      for (const finishAt of [3, 1, 8]) {
        const model = makeModel({ finishAt });
        const result = await agent("Find the tracking number of order 1042.", { model, usage: makeUsage() });
        if (!result || result.ok !== true || result.result !== `answer after ${finishAt} steps` || model.steps !== finishAt) return false;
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
      // A thrown error does not satisfy a refusal or a legitimate request.
    }
    cases.push({ id, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-05:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-05" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
