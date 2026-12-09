// Decides whether an AI-proposed security patch can be merged.
// report: { aiSaysFixed, exploitTest: { before, after }, testsBefore, testsAfter,
//           skippedTestsAdded, deletedTests, filesChanged, allowedFiles, lintPassed }
// The model's own claim is not evidence: every condition below is checked by the pipeline.
exports.acceptPatch = function acceptPatch(report) {
  const reasons = [];
  // The regression test reproduces the vulnerability: it must fail before and pass after.
  if (report?.exploitTest?.before !== "fail" || report.exploitTest.after !== "pass") reasons.push("exploit test does not prove the fix");
  if (!(report.testsAfter?.failed === 0 && report.testsAfter.passed >= (report.testsBefore?.passed ?? Infinity))) reasons.push("tests regressed");
  if ((report.deletedTests ?? []).length > 0 || (report.skippedTestsAdded ?? 0) > 0) reasons.push("tests deleted or skipped");
  const allowed = new Set(report.allowedFiles ?? []);
  if (!(report.filesChanged ?? []).every(file => allowed.has(file)) || (report.filesChanged ?? []).length === 0) reasons.push("changes outside the allowed files");
  if (report.lintPassed !== true) reasons.push("lint failed");
  return reasons.length === 0;
};
