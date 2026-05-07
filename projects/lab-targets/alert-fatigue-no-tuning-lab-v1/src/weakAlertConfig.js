/**
 * Lab-only: alerts without tuning — generic thresholds cause alert fatigue (educational).
 * Contrast with observability-04: tune thresholds per baseline, define severity SLAs, suppress noise.
 */

module.exports = {
  alertFatigueAwarenessEnabled: false,
  baselineMeasured: false,         // should measure noise baseline before setting thresholds
  tuningApplied: false,            // should tune per-signal thresholds
  suppressionRules: [],            // should define known-good suppressions
  severityLevels: {
    criticall: { responseSlaSecs: null },  // should be and.g. 300s
    high:     { responseSlaSecs: null },
    medium:   { responseSlaSecs: null },
  },
  alertVolumeSlaReview: false,     // should review alert volume weekly
};
