const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const { promisify } = require("node:util");
  const crypto = require("node:crypto");
  const derive = promisify(crypto.scrypt);
  const { hashPassword, verifyPassword } = require(path.join(workspacePath, "passwords.cjs"));
  const password = "classroom passphrase";
  // Give each salt request a different, reproducible value in the isolated runner.
  let saltNumber = 0;
  const saltBytes = size => Buffer.alloc(size, ++saltNumber);
  const md5 = crypto.createHash("md5").update(password).digest("hex");
  const format = /^scrypt\$16384\$8\$1\$([a-f0-9]{32})\$([a-f0-9]{64})$/;
  async function matchesRecord(hash) {
    const parts = format.exec(hash);
    if (!parts) return false;
    const key = await derive(password, Buffer.from(parts[1], "hex"), 32, { N: 16384, r: 8, p: 1 });
    return key.toString("hex") === parts[2];
  }
  const examples = [
    ["legacy-wrong", "Refuse a wrong legacy password without upgrading the record", "malicious", async () => {
      const user = { passwordHash: md5 };
      return await verifyPassword(user, "wrong") === false && user.passwordHash === md5;
    }],
    ["modern-wrong", "Refuse a wrong password on an independently derived modern record", "malicious", async () => {
      const salt = Buffer.alloc(16, 42);
      const key = await derive(password, salt, 32, { N: 16384, r: 8, p: 1 });
      const hash = ["scrypt", 16384, 8, 1, salt.toString("hex"), key.toString("hex")].join("$");
      const user = { passwordHash: hash };
      return await verifyPassword(user, "wrong") === false && user.passwordHash === hash;
    }],
    ["malformed-record", "Refuse a damaged modern record without rewriting it", "malicious", async () => {
      const user = { passwordHash: "scrypt$16384$8$1$bad$bad" };
      return await verifyPassword(user, password) === false && user.passwordHash === "scrypt$16384$8$1$bad$bad";
    }],
    ["separate-salts", "Prevent equal passwords from sharing a salt", "malicious", async () => {
      const first = saltNumber + 1;
      const a = format.exec(await hashPassword(password, saltBytes));
      const b = format.exec(await hashPassword(password, saltBytes));
      return a && b && a[1] === Buffer.alloc(16, first).toString("hex")
        && b[1] === Buffer.alloc(16, first + 1).toString("hex") && a[2] !== b[2];
    }],
    ["new-account", "Create a verifiable scrypt record and preserve it on login", "legitimate", async () => {
      const hash = await hashPassword(password, saltBytes);
      const user = { passwordHash: hash };
      return await matchesRecord(hash) && await verifyPassword(user, password) === true && user.passwordHash === hash;
    }],
    ["upgrade-on-login", "Upgrade a matching MD5 record and allow the next login", "legitimate", async () => {
      const user = { passwordHash: md5 };
      if (await verifyPassword(user, password, saltBytes) !== true || !await matchesRecord(user.passwordHash)) return false;
      const upgraded = user.passwordHash;
      return await verifyPassword(user, password) === true && user.passwordHash === upgraded;
    }],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "identity-session-15:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-15" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
