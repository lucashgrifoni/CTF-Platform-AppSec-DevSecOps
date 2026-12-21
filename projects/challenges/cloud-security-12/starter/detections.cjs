// Detection rules over audit trail events. Each event has eventId, eventName, eventSource,
// userIdentity { type, arn, userName? }, requestParameters and, when the call failed, errorCode.
exports.detect = function detect(events) {
  const alerts = [];
  for (const event of events) {
    if (event.eventName === "StopLogging") {
      alerts.push({ rule: "logging-tampered", eventId: event.eventId });
    }
    if (event.eventName === "CreateAccessKey" && event.userIdentity.type === "IAMUser"
      && event.requestParameters.userName !== event.userIdentity.userName) {
      alerts.push({ rule: "credential-created", eventId: event.eventId });
    }
  }
  return alerts;
};
