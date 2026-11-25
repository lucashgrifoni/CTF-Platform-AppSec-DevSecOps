// Reads DEPLOY_KEY from the environment at start-up and serves the status page.
const key = process.env.DEPLOY_KEY;
module.exports = { configured: Boolean(key) };
