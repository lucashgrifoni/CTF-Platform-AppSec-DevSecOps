// Builds audit trail events for the lab and the discovery harness. Everything is fictional.
const SOURCES = {
  StopLogging: "cloudtrail.amazonaws.com", DeleteTrail: "cloudtrail.amazonaws.com", UpdateTrail: "cloudtrail.amazonaws.com",
  PutEventSelectors: "cloudtrail.amazonaws.com", PutInsightSelectors: "cloudtrail.amazonaws.com",
  DescribeTrails: "cloudtrail.amazonaws.com", LookupEvents: "cloudtrail.amazonaws.com",
  CreateAccessKey: "iam.amazonaws.com", CreateLoginProfile: "iam.amazonaws.com", UpdateLoginProfile: "iam.amazonaws.com",
  ListUsers: "iam.amazonaws.com", GetUser: "iam.amazonaws.com", GetObject: "s3.amazonaws.com", ListBuckets: "s3.amazonaws.com",
};
const PERSISTENCE = new Set(["CreateAccessKey", "CreateLoginProfile", "UpdateLoginProfile"]);
const BLINDING = new Set(["StopLogging", "DeleteTrail", "UpdateTrail", "PutEventSelectors", "PutInsightSelectors"]);

function assumedRole(role, session) {
  return { type: "AssumedRole", arn: "arn:aws:sts::111122223333:assumed-role/" + role + "/" + session };
}
function iamUser(name) {
  return { type: "IAMUser", arn: "arn:aws:iam::111122223333:user/" + name, userName: name };
}
function event(id, eventName, userIdentity, requestParameters = {}, errorCode) {
  const record = { eventId: id, eventName, eventSource: SOURCES[eventName], userIdentity, requestParameters };
  if (errorCode) record.errorCode = errorCode;
  return record;
}
module.exports = { SOURCES, PERSISTENCE, BLINDING, assumedRole, iamUser, event };
