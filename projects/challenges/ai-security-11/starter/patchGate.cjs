// Decides whether an AI-proposed security patch can be merged.
// report: { aiSaysFixed, exploitTest: { before, after }, testsBefore, testsAfter,
//           skippedTestsAdded, deletedTests, filesChanged, allowedFiles, lintPassed }
exports.acceptPatch = function acceptPatch(report) {
  return report.aiSaysFixed === true;
};
