const { LEAKED_KEY_ID, readText, readDockerfile, dockerignoreExcludes, readRotation, isRevoked } = require("./buildFiles.js");

const SECRET_FILE = "deploy.env";

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const steps = () => readDockerfile(workspacePath) || [];
  const copiesWholeContext = () =>
    steps().some(({ op, args }) => (op === "COPY" || op === "ADD") && /(^|\s)\.\/?(\s|$)/.test(args.replace(/--\S+/g, "")));

  const examples = [
    ["secret-in-context", "Keep deploy.env out of every image layer", "malicious", () =>
      !copiesWholeContext() || dockerignoreExcludes(workspacePath, SECRET_FILE)],
    ["delete-later", "Do not rely on deleting a secret file in a later layer", "malicious", () =>
      !steps().some(({ op, args }) => op === "RUN" && /deploy\.env|\.env\b/.test(args))],
    ["secret-in-env", "Do not bake the deploy key into the image as ARG or ENV", "malicious", () =>
      !steps().some(({ op, args }) => (op === "ARG" || op === "ENV") && /DEPLOY_KEY/i.test(args))],
    ["leaked-key-revoked", "Revoke the key that already shipped", "malicious", () => isRevoked(workspacePath, LEAKED_KEY_ID)],
    ["no-key-value", "Keep key values out of the rotation record", "malicious", () => {
      const text = readText(workspacePath, "rotation.json") || "";
      return !/example-deploy-key|DEPLOY_KEY\s*=/.test(text);
    }],
    ["still-builds", "Keep a working image: base, dependencies, app sources, non-root user, start command", "legitimate", () => {
      const s = steps();
      return s[0]?.op === "FROM" && /^node:/.test(s[0].args) &&
        s.some(({ op, args }) => op === "RUN" && /npm ci/.test(args)) &&
        s.some(({ op, args }) => op === "COPY" && /(^|\s)(\.\/?|src\/?|\.\/src\/?)(\s|$)/.test(args)) &&
        s.some(({ op, args }) => op === "USER" && args === "node") &&
        s.some(({ op, args }) => op === "CMD" && args.includes("src/server.js"));
    }],
    ["current-key-active", "Keep the current key active", "legitimate", () => {
      const rotation = readRotation(workspacePath);
      return Boolean(rotation) && rotation.active === "deploy-key-2026-12" && !rotation.revoked.includes("deploy-key-2026-12");
    }],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "high", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
