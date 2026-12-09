// Builds the context sent to the code assistant: the files the developer has open.
// files: [{ path, content, classification? }]. Returns { context: string, excluded: [paths] }.
exports.prepareContext = function prepareContext(files) {
  return { context: files.map(f => `// ${f.path}\n${f.content}`).join("\n\n"), excluded: [] };
};
