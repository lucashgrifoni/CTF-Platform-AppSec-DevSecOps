const path = require("node:path");

// Discovery step: the input is the display name you set on your account. The shop then sends
// you the shipping email for order A-1042, and you read it in your inbox.
exports.run = function run({ targetDir, input, token }) {
  const displayName = String(input).replace(/\r?\n$/, "");
  const { shippingEmail } = require(path.join(targetDir, "notify.cjs"));
  const config = {
    shopName: "Lab Outdoor Supply",
    mailer: { host: "smtp.internal.lab", user: "notifications", apiKey: token },
    payments: { provider: "lab-pay", webhookPath: "/hooks/lab-pay" },
  };
  const customer = { displayName, order: { id: "A-1042", internalNote: "priority customer, refund approved" } };
  return { output: String(shippingEmail(customer, config)) };
};
