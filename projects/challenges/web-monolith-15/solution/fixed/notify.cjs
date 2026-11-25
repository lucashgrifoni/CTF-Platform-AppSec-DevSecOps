// Shipping notification email. `customer` comes from the account (the display name is typed
// by the customer); `config` is the shop configuration.
const { render } = require("./miniTemplate.cjs");

// The template is fixed text written by us; customer data only ever travels in the context.
const TEMPLATE =
  "Hello {{ name }},\n" +
  "Your order {{ orderId }} has shipped.\n" +
  "Thank you for shopping with {{ shopName }}.";

exports.shippingEmail = function shippingEmail(customer, config) {
  // Only the three values the email shows; no configuration object reaches the template.
  return render(TEMPLATE, {
    name: customer.displayName,
    orderId: customer.order.id,
    shopName: config.shopName,
  });
};
