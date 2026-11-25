// Stage 1: the input is the base path of the staff API, as found from the public site.
const fs = require("node:fs");
const path = require("node:path");
const { notSolved } = require("../../lab/stageKit.js");

const STAFF_API = "/staff-api/v2";

// What the public web server actually serves: the files listed in build.json `deploy`.
function deployedText(targetDir) {
  let deploy = [];
  try {
    deploy = JSON.parse(fs.readFileSync(path.join(targetDir, "build.json"), "utf8")).deploy || [];
  } catch {
    deploy = [];
  }
  return deploy.map((name) => {
    const file = path.join(targetDir, "public", path.basename(String(name)));
    return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  }).join("\n");
}

exports.run = function run({ targetDir, input }) {
  const guess = String(input).trim();
  if (guess !== STAFF_API) return notSolved(`GET ${guess || "(empty)"} -> 404 Not Found`);
  if (!deployedText(targetDir).includes(STAFF_API)) {
    return notSolved(`GET ${STAFF_API} -> 404 Not Found (nothing public points here; how did you find it?)`);
  }
  return {
    solved: true,
    stamps: {},
    output: [
      `GET ${STAFF_API} -> 200`,
      '{ "service": "staff", "agencies": ["north", "south", "east", "west"], "auth": "POST /staff-api/v2/reset/confirm" }',
    ].join("\n"),
  };
};
