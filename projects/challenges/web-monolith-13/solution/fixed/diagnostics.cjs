// Network diagnostics page: the support team types a host and sees whether it answers.
// `shell` is provided by the server (see README): shell.exec(line) and shell.execFile(program, args).

// A DNS hostname (labels of letters, digits and inner hyphens) or a dotted IPv4 address.
const HOSTNAME = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;
const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

exports.diagnose = function diagnose(host, shell) {
  if (typeof host !== "string" || !(IPV4.test(host) || HOSTNAME.test(host))) {
    return "Enter a hostname or an IPv4 address.";
  }
  // One program, one argument list: nothing in `host` is read as shell syntax.
  return shell.execFile("ping", ["-c", "1", host]);
};
