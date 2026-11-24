# An e-mail check that stops the server

The sign-up API checks every address with `isValidEmail(address)` in `validateEmail.cjs` before it creates an account. Node runs JavaScript on one thread, so while one check runs, no other request is answered. Anyone can call the sign-up API with any text.

## Fix it

Edit `validateEmail.cjs` so the check answers quickly for any input, however long or strange, and still accepts ordinary addresses, plus-addressing (`ana+news@example.com`) and subdomains, and rejects plainly invalid ones. Keep the function name and its parameter.

The lab runs hostile inputs in a separate process with a short time limit, so a slow check fails the case instead of hanging. Run `ctf challenge validate api-security-15`.
