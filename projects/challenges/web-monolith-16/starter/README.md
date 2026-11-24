# Invoices that bring their own definitions

Suppliers upload invoices as XML, and `importInvoice(xml, { files })` in `invoiceImport.cjs` reads them with the service's XML reader (`xmlReader.cjs`, which you do not need to change; its header comment lists what it supports and its options). `files` stands for the files the reader can reach on the server; in the lab it is an in-memory map. Suppliers write the whole document, including anything before the `<invoice>` element.

## Fix it

Edit `invoiceImport.cjs` so an uploaded document can never make the reader pull in server files or blow a short value up into a huge one, and so documents that try to bring their own definitions are refused with `{ ok: false, error }`. Ordinary invoices must still import, including the standard XML escapes such as `&amp;`, character references and accented text. Keep the function name, its parameters and the result shape.

Run `ctf challenge validate web-monolith-16`.
