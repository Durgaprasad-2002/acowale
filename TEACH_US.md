# A Small Note on Blue-Green Deployments

One deployment pattern I like is blue-green deployment.

The idea is simple. Keep two production environments ready: one is live, and the other is waiting. Suppose Blue is serving users right now. You deploy the new version to Green, run checks against it, and only move traffic when it looks good.

That switch usually happens at the load balancer or routing layer. If the new version has a problem, rollback is just switching traffic back to Blue.

It is useful because deploys become less dramatic. You are not replacing the live app in place, and users do not sit through downtime while the server restarts. It does require more infrastructure, but for teams shipping often, the calmer rollback story is worth it.
