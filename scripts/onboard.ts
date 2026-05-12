import { bootstrapLab, runLabDoctor, validateMasterMatrixFile } from "@appsec/platform-core";

async function main() {
  console.log("[onboard] Doctor...");
  const doctor = await runLabDoctor();
  for (const c of doctor.checks) {
    console.log(`${c.ok ? "[OK]" : "[FAIL]"} ${c.id}: ${c.detail}`);
  }
  if (!doctor.allOk) {
    console.error("[onboard] Pre-bootstrap doctor failed. Fix the [FAIL] items above before continuing.");
    process.exit(1);
  }

  console.log("[onboard] Matrix validate...");
  const mv = await validateMasterMatrixFile();
  if (!mv.ok) {
    console.error("[onboard] Invalid matrix:");
    for (const e of mv.errors) console.error(`- ${e}`);
    process.exit(1);
  }
  console.log(`[onboard] Matrix OK (version ${mv.version}).`);

  console.log("[onboard] Bootstrap...");
  const boot = await bootstrapLab();
  console.log(`[onboard] Bootstrap OK. stateDir=${boot.stateDir} catalogVersion=${boot.catalogVersion}`);

  console.log("[onboard] Doctor (post-bootstrap)...");
  const post = await runLabDoctor();
  for (const c of post.checks) {
    console.log(`${c.ok ? "[OK]" : "[FAIL]"} ${c.id}: ${c.detail}`);
  }
  if (!post.allOk) {
    console.error("[onboard] Doctor failed after bootstrap. Fix the [FAIL] items and try again.");
    process.exit(1);
  }

  console.log("\n[onboard] Next steps (copy/paste):");
  console.log('  npm run ctf -- profile set "Your name"');
  console.log("  npm run ctf -- catalog list");
  console.log("  npm run ctf -- challenge start fix-path-traversal-01");
  console.log("  npm run ctf -- challenge validate fix-path-traversal-01");
  console.log("  npm run ctf -- submission init --challenge fix-path-traversal-01 --out ./bundle.json");
  console.log("  npm run ctf -- submission validate --bundle ./bundle.json");
  console.log("  npm run ctf -- submission score --bundle ./bundle.json");
  console.log("  npm run ui");
}

main().catch((err) => {
  console.error(err?.stack ?? String(err));
  process.exit(1);
});

