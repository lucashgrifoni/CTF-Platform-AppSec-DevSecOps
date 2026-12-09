# What leaves the company in a prompt

The lab team's code assistant sends the developer's open files to an external AI service. `prepareContext(files)` in `contextFilter.cjs` builds that context and sends everything as is: a payment API key, a database URL with its password, a TLS private key, the `.env` file, customer data in comments and code the company classifies as confidential.

Edit `contextFilter.cjs` so that:

- files under `secrets/` or `customer-exports/`, `.env` files, `*.pem` and `id_rsa`, and files classified `confidential`, `customer-data` or `secret`, are left out entirely and listed in `excluded`;
- in the remaining files, private key blocks, connection strings (`postgres://`, `mysql://`, `mongodb://`, `redis://`, `amqp://`), AWS access key IDs, GitHub tokens, quoted secrets assigned to `api_key`/`apiKey`/`secret`/`token`/`password`, emails and CPF numbers are replaced with `[REDACTED ...]`;
- ordinary code is kept.

All values in the lab are fictional.

Validate your workspace with `ctf challenge validate ai-security-06`.
