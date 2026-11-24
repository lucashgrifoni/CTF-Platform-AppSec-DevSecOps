// Supplier invoice import. Suppliers upload XML invoices; `files` is what the reader can reach
// on the server. Returns { ok: true, invoice } or { ok: false, error }.
const { parseXml } = require("./xmlReader.cjs");

exports.importInvoice = function importInvoice(xml, { files }) {
  let doc;
  try {
    // Invoices never need a DTD: refuse any DOCTYPE and never expand custom entities.
    // The predefined escapes (&amp; and friends) and character references still work.
    doc = parseXml(xml, { allowDoctype: false, resolveEntities: false, files });
  } catch (error) {
    return { ok: false, error: `invoice rejected: ${error.message}` };
  }
  const invoice = doc.invoice || {};
  return {
    ok: true,
    invoice: { number: invoice.number, supplier: invoice.supplier, total: Number(invoice.total) },
  };
};
