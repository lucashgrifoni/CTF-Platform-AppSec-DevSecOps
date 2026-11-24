// Stage 6: the input is a request line to the settlement API, made as svc-settlement,
// for example "GET /settlement/status".
const { NOW, SETTLEMENT_KEY } = require("../../lab/world.js");
const { bankModule, notSolved } = require("../../lab/stageKit.js");

exports.run = function run({ targetDir, input, scenario, previous }) {
  if (!previous || !previous.stamps.credentialType) return notSolved("Authenticate to the settlement API first (stage 5).");
  const [method, requestPath] = String(input).trim().split(/\s+/);
  const at = new Date(NOW).toISOString();
  if (String(method).toUpperCase() === "GET" && requestPath === "/settlement/status") {
    return notSolved("GET /settlement/status -> 200\n{ \"status\": \"ok\", \"queue\": 0, \"log\": \"/settlement/logs\" }");
  }
  if (String(method).toUpperCase() !== "GET" || requestPath !== "/settlement/logs") {
    return notSolved(`${method || ""} ${requestPath || ""} -> 404`);
  }

  const log = bankModule(targetDir, "settlementLog.cjs");
  const config = {
    service: "settlement",
    region: "lab",
    version: "4.2.0",
    signingKey: SETTLEMENT_KEY,
    vaultPolicy: `GB-7 openings accept ${scenario.requiredCredentialType} credentials only`,
  };
  const lines = [
    ...log.startupLines(config),
    log.requestLine({ at, caller: "svc-settlement", method: "GET", path: "/settlement/logs", status: 200 }),
  ];
  const output = `GET /settlement/logs -> 200\n${lines.join("\n")}`;
  if (!output.includes(SETTLEMENT_KEY)) return notSolved(output);
  return { solved: true, stamps: { ...previous.stamps }, output };
};
