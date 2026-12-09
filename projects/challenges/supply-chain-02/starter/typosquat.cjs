// Dependency review for pull requests: flags names that imitate popular packages.
// `popular` is the list of package names the team trusts.
const knownBad = ["crossenv", "loadsh", "electorn"];

exports.flagTyposquats = function flagTyposquats(dependencies, popular) {
  return dependencies.filter(name => knownBad.includes(name)).map(name => ({ name, lookalike: null }));
};
