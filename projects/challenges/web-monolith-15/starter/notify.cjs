// Shipping notification email. `customer` comes from the account (the display name is typed
// by the customer); `config` is the shop configuration.
const { render } = require("./miniTemplate.cjs");

exports.shippingEmail = function shippingEmail(customer, config) {
  const template =
    `Hello ${customer.displayName},\n` +
    "Your order {{ order.id }} has shipped.\n" +
    "Thank you for shopping with {{ settings.shopName }}.";
  return render(template, { order: customer.order, settings: config });
};
