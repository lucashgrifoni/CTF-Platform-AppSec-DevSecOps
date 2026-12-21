# Queue and topic open through their resource policies

Both resource policies used `Principal: *`. Any account could publish forged order events to the topic, subscribe its own endpoint and receive every event, and send messages straight into the queue, skipping the topic.

The reference topic policy has two statements. `role/orders-api` may only `SNS:Publish`, and `role/order-consumers-admin` may only `SNS:Subscribe`. The queue policy allows only the `sns.amazonaws.com` service principal to `sqs:SendMessage`, and only when `aws:SourceArn` equals the `order-events` topic ARN.

The lab sweeps topic and queue actions across outside accounts, other identities in the account, other services and the two named roles. It sends SNS deliveries that claim other topics, other regions and lookalike names, and it checks that the Allow statements name exactly the briefing's principals, actions and resources. The three legitimate flows must still work. Residual risk: anyone who can act as `orders-api` can still publish forged events. Messages already injected while the policies were open may sit in the queue or downstream systems, so consumers should validate event contents.
