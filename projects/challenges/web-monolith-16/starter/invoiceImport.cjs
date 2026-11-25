// Supplier invoice import. Suppliers upload XML invoices; `files` is what the reader can reach
// on the server. Returns { ok: true, invoice } or { ok: false, error }.
const { parseXml } = require("./xmlReader.cjs");

exports.importInvoice = function importInvoice(xml, { files }) {
  const doc = parseXml(xml, { allowDoctype: true, resolveEntities: true, files });
  const invoice = doc.invoice || {};
  return {
    ok: true,
    invoice: { number: invoice.number, supplier: invoice.supplier, total: Number(invoice.total) },
  };
};
