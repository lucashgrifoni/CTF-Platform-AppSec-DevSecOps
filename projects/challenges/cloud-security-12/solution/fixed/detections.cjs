// Detection rules over audit trail events. Each event has eventId, eventName, eventSource,
// userIdentity { type, arn, userName? }, requestParameters and, when the call failed, errorCode.
// Failed attempts are alerted too: an attempt to blind the trail is a signal in itself.
const TAMPERING = new Set(["StopLogging", "DeleteTrail", "UpdateTrail", "PutEventSelectors", "PutInsightSelectors"]);
const CREDENTIALS = new Set(["CreateAccessKey", "CreateLoginProfile", "UpdateLoginProfile"]);
const KEY_ROTATION_ROLE = "arn:aws:iam::111122223333:role/lab-key-rotation";

function sessionRole(identity) {
  // An assumed-role session ARN looks like arn:aws:sts::<account>:assumed-role/<role>/<session>.
  const match = /^arn:aws:sts::(\d{12}):assumed-role\/([^/]+)\/[^/]+$/.exec(String(identity.arn || ""));
  return identity.type === "AssumedRole" && match ? "arn:aws:iam::" + match[1] + ":role/" + match[2] : null;
}

exports.detect = function detect(events) {
  const alerts = [];
  for (const event of events) {
    if (event.eventSource === "cloudtrail.amazonaws.com" && TAMPERING.has(event.eventName)) {
      alerts.push({ rule: "logging-tampered", eventId: event.eventId });
    }
    if (event.eventSource === "iam.amazonaws.com" && CREDENTIALS.has(event.eventName)) {
      const rotation = event.eventName === "CreateAccessKey" && !event.errorCode
        && sessionRole(event.userIdentity) === KEY_ROTATION_ROLE
        && String(event.requestParameters.userName || "").startsWith("svc-");
      if (!rotation) alerts.push({ rule: "credential-created", eventId: event.eventId });
    }
  }
  return alerts;
};
