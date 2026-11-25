const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that invoiceImport.cjs is present and exports importInvoice(xml, { files })." }] };
  }
  return { ok: false, findings: [{ code: "xml-entity-handling", severity: "high",
    message: "Check what the reader is allowed to do with a document's DOCTYPE and entities, and that ordinary invoices still import." }] };
};
