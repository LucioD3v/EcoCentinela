# EcoCentinela: Architecture notes

The full design is in [`.kiro/specs/ecocentinela/design.md`](../.kiro/specs/ecocentinela/design.md). This file records decisions about the environment as they are made.

## Environment decisions

| Decision | Value | Date | Reason |
| --- | --- | --- | --- |
| AWS Region | `us-east-1` (US East, N. Virginia) | 2026-12-08 | Amplify (new) is available there, it is the Region already configured in the AWS CLI profile, and Amazon Bedrock offers the candidate Nova models there. Re-check model availability and the inference profile in task 1.9. |
| Amplify generation | New AWS Amplify (Gen 3, `aws amplifygen3`) | 2026-12-08 | Confirmed (task 0.3): the hackathon asks for "the new AWS Amplify", the `aws-amplify` skill (v3) names Gen 3 as the default, and the Basic plan is the free tier. See `requirements.md` D-1. |
| Plan | Basic (free) | 2026-12-08 | Required: "built on the Amplify free tier". |
| Credentials | IAM user with an access key in the CLI profile | 2026-12-08 | Works today. Recommended hardening: use `aws login` or IAM Identity Center for short-lived credentials, and never commit or share the key. |

## Resources created (no secrets)

| Resource | Value | Date | Notes |
| --- | --- | --- | --- |
| Amplify app | ecocentinela (environments: preview, production) | 2026-12-17 | Created with `aws amplifygen3 create` |
| Preview URL | https://preview-jlko--ecocentinela.amplify.app | 2026-12-17 | Public, answers 200 without credentials |
| Production URL (planned) | https://ecocentinela.amplify.app | n/a | Not deployed yet. Needs an explicit yes. |
| S3 bucket | ecocentinela-media-02374b8d (us-east-1) | 2026-12-17 | Private, SSE-S3, CORS for the app origins, lifecycle for demo/ and multipart |
| S3 integration | ecocentinela-storage (preview) | 2026-12-17 | Connect to production in task 8.8 |
| Bedrock integration | ecocentinela-ai, model amazon.nova-lite-v1:0 (preview) | 2026-12-17 | Temporary pin, re-evaluated in task 4.3 |
| AWS Budget | ecocentinela-monthly-5usd, scoped to Bedrock, S3, CloudWatch | 2026-12-17 | See docs/evidence/usage/2026-12-08-guardrails.txt |
