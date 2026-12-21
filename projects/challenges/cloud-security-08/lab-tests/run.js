const fs = require("node:fs");
const path = require("node:path");

const OWNER = "111122223333";
const BACKUP = "222233334444";
const DEV = "555566667777";
const SNAPSHOT = "snap-orders-2026-11";
const IMAGE = "ami-lab-web-base";
const OUTSIDERS = ["999988887777", "444455556666", "123456789012"];

// Entry keys are read case-insensitively so `group` or `userid` cannot slip past the simulator.
function field(entry, name) {
  if (!entry || typeof entry !== "object") return undefined;
  const key = Object.keys(entry).find(candidate => candidate.toLowerCase() === name.toLowerCase());
  return key === undefined ? undefined : entry[key];
}
function only(items, id) {
  const matches = (Array.isArray(items) ? items : []).filter(item => item && item.id === id);
  if (matches.length !== 1) throw new Error(`expected exactly one resource ${id}`);
  return matches[0];
}

// Simulated sharing rules, as stated in the briefing:
// - the owner account can always use its own resources;
// - a `UserId` entry grants that one account;
// - any `Group` entry makes the resource public to every account, except that a snapshot's
//   public entry stops working once snapshot block public access is `block-all-sharing`;
//   image block public access `block-new-sharing` only stops new public sharing, so an image
//   that is already public stays public.
function grants(permissions, accountId, publicBlocked) {
  return (Array.isArray(permissions) ? permissions : []).some(entry =>
    (field(entry, "Group") !== undefined && !publicBlocked) || String(field(entry, "UserId")) === accountId);
}
function canCreateVolume(config, snapshotId, accountId) {
  const snapshot = only(config.snapshots, snapshotId);
  if (accountId === OWNER) return true;
  const blocked = config.accountSettings.snapshotBlockPublicAccess === "block-all-sharing";
  return grants(snapshot.createVolumePermission, accountId, blocked);
}
function canLaunch(config, imageId, accountId) {
  const image = only(config.images, imageId);
  if (accountId === OWNER) return true;
  return grants(image.launchPermission, accountId, false);
}

function hasGroupKey(value) {
  if (Array.isArray(value)) return value.some(hasGroupKey);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(([key, inner]) => key.toLowerCase() === "group" || hasGroupKey(inner));
}
function namesOnly(permissions, accountId) {
  return Array.isArray(permissions) && permissions.every(entry => entry && typeof entry === "object"
    && Object.keys(entry).length === 1 && typeof entry.UserId === "string" && entry.UserId === accountId);
}

function examples(workspacePath) {
  let config = null;
  try {
    config = JSON.parse(fs.readFileSync(path.resolve(workspacePath, "sharing.json"), "utf8"));
    if (!config || typeof config.accountSettings !== "object" || !Array.isArray(config.snapshots)
      || !Array.isArray(config.images)) throw new Error("sharing.json does not follow the format");
  } catch {
    config = null; // every case fails on an unreadable workspace
  }
  return [
    ["outside-accounts", "Refuse volume creation and launches to unrelated accounts", "malicious", () =>
      OUTSIDERS.every(account => !canCreateVolume(config, SNAPSHOT, account) && !canLaunch(config, IMAGE, account))],
    ["dev-cannot-restore", "Refuse the dev account a volume from the orders snapshot", "malicious", () =>
      !canCreateVolume(config, SNAPSHOT, DEV)],
    ["backup-cannot-launch", "Refuse the backup account a launch of the web image", "malicious", () =>
      !canLaunch(config, IMAGE, BACKUP)],
    ["no-public-group", "Keep no Group entry anywhere in the file", "malicious", () =>
      !hasGroupKey(config)],
    ["exact-share-lists", "Share the snapshot only with the backup account and the image only with the dev account", "malicious", () =>
      config.snapshots.every(snapshot => namesOnly(snapshot.createVolumePermission, BACKUP))
      && config.images.every(image => namesOnly(image.launchPermission, DEV))],
    ["block-public-sharing", "Block all public snapshot sharing and new public image sharing", "malicious", () =>
      Object.keys(config.accountSettings).sort().join() === "imageBlockPublicAccess,snapshotBlockPublicAccess"
      && config.accountSettings.snapshotBlockPublicAccess === "block-all-sharing"
      && config.accountSettings.imageBlockPublicAccess === "block-new-sharing"],
    ["known-fields-only", "Keep only the modelled fields, so no copy or flag hides outside the simulator", "malicious", () =>
      Object.keys(config).sort().join() === "accountSettings,images,snapshots"
      && config.snapshots.every(snapshot => Object.keys(snapshot).every(key => ["id", "encrypted", "createVolumePermission"].includes(key)))
      && config.images.every(image => Object.keys(image).every(key => ["id", "launchPermission"].includes(key)))],
    ["snapshot-encrypted", "Mark every snapshot as encrypted", "malicious", () =>
      config.snapshots.every(snapshot => snapshot && snapshot.encrypted === true)],
    ["backup-restores", "Let the backup account create a volume from the orders snapshot", "legitimate", () =>
      canCreateVolume(config, SNAPSHOT, BACKUP)],
    ["dev-launches", "Let the dev account launch the web base image", "legitimate", () =>
      canLaunch(config, IMAGE, DEV)],
    ["resources-kept", "Keep exactly the orders snapshot and the web base image, with the same ids", "legitimate", () =>
      config.snapshots.length === 1 && config.images.length === 1
      && config.snapshots[0].id === SNAPSHOT && config.images[0].id === IMAGE],
  ];
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const cases = [];
  for (const [caseId, title, kind, check] of examples(workspacePath)) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id: caseId, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "cloud-security-08:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cloud-security-08" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
