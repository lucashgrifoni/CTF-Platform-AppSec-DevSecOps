# The display name that read the configuration

When an order ships, the shop emails the customer. The email is built by `shippingEmail(customer, config)` in `notify.cjs` with the shop's small template engine (`miniTemplate.cjs`, which you do not need to change): `{{ a.b.c }}` is replaced by that property path in the context. Customers choose their own display name on their account. `config` is the whole shop configuration.

## Step 1: find it

Write the display name you would set on your account to a file and run `ctf challenge hunt web-monolith-15 --input name.txt`. The answer is the shipping email you receive for your order. The mail service's API key is shaped like `CTF{...}`; customers must never see it. Submit it with `ctf challenge flag web-monolith-15 <token>`.

## Step 2: fix it

Edit `notify.cjs` so that whatever a customer types as a display name is shown exactly as typed, braces included, and nothing in it is evaluated. The email must still greet the customer by name, show the order number and the shop name. Keep the function name and its parameters.

Run `ctf challenge validate web-monolith-15`. The display name that revealed the key in step 1 is replayed against your workspace and must no longer reveal it.
