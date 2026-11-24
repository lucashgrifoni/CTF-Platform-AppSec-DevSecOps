// Network diagnostics page: the support team types a host and sees whether it answers.
// `shell` is provided by the server (see README): shell.exec(line) and shell.execFile(program, args).

exports.diagnose = function diagnose(host, shell) {
  return shell.exec(`ping -c 1 ${host}`);
};
