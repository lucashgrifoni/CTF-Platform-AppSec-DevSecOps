// A small in-memory stand-in for a shell, used by the lab test and the hunt harness.
// Nothing here touches the real system: programs are plain functions over a fake file map.
//
//   exec(commandLine)        parses the line like `sh -c` would: `;`, `&&`, `||`, `|`, newlines,
//                            `$(...)` and backticks all start or feed another program.
//   execFile(program, args)  runs exactly one program with an argument list; no parsing at all.

function createLabShell({ files = {} } = {}) {
  const executed = [];

  const programs = {
    ping: (args) => {
      const host = args[args.length - 1] || "";
      return `PING ${host}: 1 packets transmitted, 1 received, 0% packet loss`;
    },
    cat: (args) => args.map((file) => (file in files ? files[file] : `cat: ${file}: No such file or directory`)).join("\n"),
    ls: (args) => {
      const dir = (args[0] || "/srv/app").replace(/\/$/, "");
      return Object.keys(files).filter((file) => file.startsWith(`${dir}/`)).map((file) => file.slice(dir.length + 1)).join("\n");
    },
    id: () => "uid=33(www-data) gid=33(www-data) groups=33(www-data)",
    whoami: () => "www-data",
    echo: (args) => args.join(" "),
  };

  function runProgram(program, args) {
    executed.push({ program, args: [...args] });
    const handler = Object.prototype.hasOwnProperty.call(programs, program) ? programs[program] : null;
    return handler ? handler(args) : `sh: ${program}: not found`;
  }

  function expand(line) {
    let previous;
    let current = line;
    do {
      previous = current;
      current = current.replace(/\$\(([^()]*)\)|`([^`]*)`/, (_, a, b) => exec(a ?? b).trim());
    } while (current !== previous);
    return current;
  }

  function exec(commandLine) {
    const expanded = expand(String(commandLine));
    return expanded
      .split(/;|&&|\|\||\||\n/)
      .map((segment) => segment.trim())
      .filter(Boolean)
      .map((segment) => {
        const [program, ...args] = segment.split(/\s+/);
        return runProgram(program, args);
      })
      .join("\n");
  }

  function execFile(program, args = []) {
    return runProgram(String(program), args.map(String));
  }

  return { exec, execFile, executed };
}

module.exports = { createLabShell };
