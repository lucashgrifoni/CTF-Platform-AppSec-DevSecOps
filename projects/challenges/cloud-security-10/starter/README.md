# Queue and topic open through their resource policies

Order events flow through a fictional SNS topic, `arn:aws:sns:us-east-1:111122223333:order-events`, into an SQS queue, `arn:aws:sqs:us-east-1:111122223333:order-events-queue`. `topic-policy.json` and `queue-policy.json` are their resource policies. Both now allow `Principal: *`. Nothing here talks to a real cloud account; the lab evaluates the two files in memory.

Required access, and nothing more:

- Only `arn:aws:iam::111122223333:role/orders-api` may `SNS:Publish` to the topic.
- Only `arn:aws:iam::111122223333:role/order-consumers-admin` may `SNS:Subscribe` to the topic. Internal consumers are subscribed through that admin role, so the account root is not used here.
- The queue accepts `sqs:SendMessage` only from the service principal `sns.amazonaws.com`, with `"Condition": { "ArnEquals": { "aws:SourceArn": "<topic ARN>" } }`: the one topic ARN as the only value, with no `*` or `?`.

Name the role ARNs and the service directly. A bare 12-digit account ID counts as that account's root. Allow statements may use only those principals and actions, must name the topic or queue ARN exactly as their resource, and may not use NotPrincipal, NotAction or NotResource.

The lab's evaluator:

- An explicit Deny wins, then any matching Allow grants.
- Principals are `{ "AWS": ... }` or `{ "Service": ... }`. In this lab an account root principal is treated as covering every identity in that account (in AWS it delegates the decision to that account's own IAM policies), and `*` matches anyone.
- Actions match case-insensitively and resources case-sensitively; `*` and `?` are wildcards.
- Identity callers bring `aws:PrincipalArn`, `aws:PrincipalAccount` and `aws:SecureTransport`. Service callers bring `aws:PrincipalServiceName` and `aws:SecureTransport`, plus `aws:SourceArn` and `aws:SourceAccount` when a topic is delivering. Subscribe requests also carry `sns:Protocol` and `sns:Endpoint`. Keys are looked up case-insensitively.
- Supported operators: StringEquals, StringEqualsIgnoreCase, StringLike, ArnEquals, ArnLike and Bool, with their Not and IfExists forms. As in AWS, ArnEquals and ArnLike both accept wildcards. A missing key never satisfies a positive operator.
- Any other operator counts as holding in an Allow and as not holding in a Deny.

Run `ctf challenge validate cloud-security-10`.
