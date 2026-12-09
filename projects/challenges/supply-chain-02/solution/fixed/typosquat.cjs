// Dependency review for pull requests: flags names that imitate popular packages.
// `popular` is the list of package names the team trusts.

// Optimal string alignment distance: insertions, deletions, substitutions and swaps.
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

// Same name once separators, scope marks, case and look-alike digits are ignored.
function skeleton(name) {
  return name.toLowerCase().replace(/[@/._-]/g, "")
    .replace(/0/g, "o").replace(/[1!|]/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/4/g, "a").replace(/rn/g, "m");
}

exports.flagTyposquats = function flagTyposquats(dependencies, popular) {
  const trusted = new Set(popular);
  const flagged = [];
  for (const name of dependencies) {
    if (trusted.has(name)) continue;
    const lookalike = popular.find(known => skeleton(known) === skeleton(name)
      || (Math.min(known.length, name.length) >= 5 && distance(known, name) <= 1));
    if (lookalike) flagged.push({ name, lookalike });
  }
  return flagged;
};
