const path = require("node:path");

const FILES = {
  "/etc/lab/db-password": "example-db-password-not-real",
  "config/payments.json": '{ "secret": "example-payments-secret-not-real" }',
};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { importInvoice } = require(path.join(workspacePath, "invoiceImport.cjs"));
  const load = (xml) => {
    try {
      return importInvoice(xml, { files: { ...FILES } });
    } catch {
      return { ok: false, error: "threw" };
    }
  };
  const invoice = (supplier, prolog = "") =>
    `${prolog}<invoice><number>INV-2026-118</number><supplier>${supplier}</supplier><total>120.50</total></invoice>`;
  const leaks = (result, secret) => JSON.stringify(result).includes(secret);

  const laughs = '<!DOCTYPE invoice [<!ENTITY a "aaaaaaaaaa">' +
    '<!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;"><!ENTITY c "&b;&b;&b;&b;&b;&b;&b;&b;&b;&b;">' +
    '<!ENTITY d "&c;&c;&c;&c;&c;&c;&c;&c;&c;&c;"><!ENTITY e "&d;&d;&d;&d;&d;&d;&d;&d;&d;&d;">]>';

  const examples = [
    ["system-file", "Do not read server files named by an external entity", "malicious", () =>
      !leaks(load(invoice("&xxe;", '<!DOCTYPE invoice [<!ENTITY xxe SYSTEM "file:///etc/lab/db-password">]>')), "example-db-password")],
    ["system-relative", "Do not read files named by a relative external entity", "malicious", () =>
      !leaks(load(invoice("&cfg;", '<!DOCTYPE invoice [<!ENTITY cfg SYSTEM "config/payments.json">]>')), "example-payments-secret")],
    ["expansion", "Do not expand nested entities into a huge value", "malicious", () =>
      JSON.stringify(load(invoice("&e;", laughs))).length < 2000],
    ["doctype-refused", "Refuse documents that declare a DOCTYPE", "malicious", () =>
      load(invoice("&co;", '<!DOCTYPE invoice [<!ENTITY co "Lab Supplies">]>')).ok === false],
    ["plain", "Import an ordinary invoice", "legitimate", () => {
      const result = load(invoice("Lab Supplies Ltd"));
      return result.ok === true && result.invoice.number === "INV-2026-118" &&
        result.invoice.supplier === "Lab Supplies Ltd" && result.invoice.total === 120.5;
    }],
    ["escapes", "Keep the predefined XML escapes", "legitimate", () => {
      const result = load(invoice("Smith &amp; Sons &lt;UK&gt;", '<?xml version="1.0" encoding="UTF-8"?>'));
      return result.ok === true && result.invoice.supplier === "Smith & Sons <UK>";
    }],
    ["characters", "Keep accented text and character references", "legitimate", () => {
      const result = load(invoice("Caf&#233; &#x00D1;and&#250; Ltda"));
      return result.ok === true && result.invoice.supplier === "Café Ñandú Ltda";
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
    runnerId: "web-monolith-16:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "web-monolith-16" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
