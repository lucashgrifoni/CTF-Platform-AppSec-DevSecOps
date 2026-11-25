// Runs a dependency's command-line entry with the current Node, wherever npm installed it:
// gitpage/node_modules (nested) or the repository root (hoisted by npm workspaces).
//
//   node scripts/bin.mjs <package> [<bin name>] -- [args...]
//
// Calling the entry file through Node avoids the .cmd shims npm creates on Windows, which break
// on paths containing "&". A fixed `node node_modules/<pkg>/...` path does not work here, because
// npm hoists most gitpage dependencies to the root node_modules.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const separator = argv.indexOf("--");
const [pkg, binName = pkg] = separator === -1 ? argv : argv.slice(0, separator);
const args = separator === -1 ? [] : argv.slice(separator + 1);

function findPackageDir(name) {
  for (let dir = process.cwd(); ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (existsSync(path.join(candidate, "package.json"))) return candidate;
    if (path.dirname(dir) === dir) return null;
  }
}

const packageDir = pkg ? findPackageDir(pkg) : null;
if (!packageDir) {
  console.error(`bin.mjs: package "${pkg}" is not installed. Run npm ci at the repository root.`);
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));
const entry = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.[binName];
if (!entry) {
  console.error(`bin.mjs: package "${pkg}" has no command named "${binName}".`);
  process.exit(1);
}

const result = spawnSync(process.execPath, [path.join(packageDir, entry), ...args], { stdio: "inherit" });
process.exit(result.status ?? 1);
