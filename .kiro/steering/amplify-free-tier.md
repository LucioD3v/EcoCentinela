---
inclusion: always
---

# EcoCentinela: Amplify and free-tier rules

These rules apply to every agent session in this repository. They exist because the project must run on the **AWS Amplify Basic (free) plan** for the whole hackathon, including the judging period, and because the Amplify product changed recently and older training data is misleading.

Specs: `.kiro/specs/ecocentinela/requirements.md`, `design.md`, `tasks.md`. Read the relevant section before changing code. If a rule here conflicts with a spec, stop and ask.

## 1. Which Amplify this project uses

- This project uses the **new AWS Amplify** (documented as "Amplify Gen 3"). Its CLI is `aws amplifygen3`. The backend is PostgreSQL, Auth (managed Better Auth), and a PostgREST-compatible data API. Server code is Next.js route handlers. S3 and Bedrock connect through **integrations**.
- Do **not** use Amplify Gen 2 patterns: no `npx ampx`, no `amplify/backend.ts`, no `defineBackend`, `defineAuth`, `defineData`, `defineStorage`, `defineFunction`, no `a.model()`, no AppSync or GraphQL, no DynamoDB tables, no `aws-amplify` v6 `generateClient`. If you catch yourself writing any of these, stop and re-read the docs below.
- The new backend has **no realtime subscriptions**. Use the polling module (`design.md` section 6.2).
- Roles come from the `validators` table. Never from token claims or editable user fields.
- Use the Amplify skill (`aws-amplify`) for Amplify operations whenever possible. Installed with `aws agent-toolkit add-skill --skill-name aws-amplify`. The hackathon requires proof that it was installed and used, so prefer letting the skill run `aws amplifygen3 ...` commands, and save evidence under `docs/evidence/agent-toolkit/` (see `tasks.md`, tasks 0.7, 1.2, 1.3, 9.1).
- The installed skill has detailed references in `~/.kiro/skills/aws-amplify/references/`. Start with `backend-available.md` (what exists and what does not: no managed realtime, no scheduled jobs in the backend, no PostGIS locally) and `getting-started.md` (Next.js version rules, adapters). Next.js must be 15.5.15 or later on 15.x, or 16.2 or later. `create-next-app` 16.5.1 writes `cacheComponents: true` and `partialPrefetching: true` into `next.config.ts` by default (there is no `--no-cache-components` flag). Remove both lines after scaffolding so pages stay static, and never add them back. Never mix the Gen 2 and Gen 3 CLIs.
- Authoritative docs (read before guessing):
  - https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md
  - https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/backend-rls.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/backend-data-api.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/integrations.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/backend-server-logic.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/backend-capacity.html

## 2. Basic plan facts (captured 2026-12-07; re-verify before relying on them)

| Resource | Basic allowance | What happens at the limit |
| --- | --- | --- |
| Compute duration, including builds | 5 vCPU-hours / month | Server compute pauses. New builds are blocked. No overage on Basic. |
| Compute memory, including builds | 400 GB-hours / month | Same as above. |
| CDN requests | 1 million / month | **The site stops serving** until the allowance resets. |
| Data transfer | 100 GB / month | **The site stops serving** until the allowance resets. |
| Backend compute | 100 BCU-hours per backend, max 1 BCU | Backend is paused. It does not wake by itself. Resume: `aws amplifygen3 backend resume --app ecocentinela`. |
| Idle backend | 7 days without use | Backend is **paused**. A request does not resume it. |
| Database storage | 1 GB per branch, 2 GB per account | Backend is paused at the branch limit. |
| Apps / environments / backends | 25 apps, 2 environments per app, 2 backends | Cannot create more. |

Billed separately and **not capped** by the plan: Amazon Bedrock, Amazon S3, Amazon CloudWatch Logs (5 GB per month free tier), Amazon Route 53. A Budgets alert (USD 5) must exist before any Bedrock call.

### Deploy budget

Builds and server compute share one small allowance. Each deploy consumes it. Task 1.5 measures the real cost per deploy and records it here.

- Measured cost per deploy: `TBD (task 1.5)`
- Maximum deploys per month: `TBD (task 1.5)`
- Reserve for the judging period (Jan 18 to Feb 22): at least **30%** of compute allowances must stay unused until submission.

## 3. Rules for writing code

1. **Static-first frontend.** Pages are client-rendered or statically generated. Do not add server-side rendering of dynamic pages, middleware, or image optimization routes. Server compute is for the route handlers in `design.md` section 5 only.
2. **No third-party scripts, fonts, or trackers** that add requests. Use system fonts or self-hosted subsets. Keep first-load JavaScript at or below 250 KB gzip.
3. **Polling discipline.** Poll only while the tab is visible, every 15 s, stop after 10 minutes without interaction, fetch incrementally (`updated_at=gt.<cursor>`). Never add a poll loop elsewhere. The only other timers allowed are the debounced impact-metrics refresh triggered by poller events (with a 60 s fallback while the Impact view is open) and the offline outbox probe, which runs only while the outbox is not empty, at most every 15 s with backoff (`design.md` sections 6.2 and 6.6). Constants live in `lib/config.ts`.
4. **Images are compressed in the browser** before upload (WebP, longest side at most 1280 px, target 300 KB, hard cap 1 MB, EXIF removed). Never upload originals. Never route image bytes through server code except the single `GetObject` for triage.
5. **Cache by default.** Weather: 30 minutes in the browser. Cluster synthesis: keyed on member hash, weather bucket, and locale. Static assets: immutable. Presigned image URLs: short-lived, reused while valid.
6. **Select only needed columns** and always limit and filter. One read returns at most 1,000 rows. Add indexes in migrations for every new filter.
7. **Keep rows small.** Store metadata in Postgres and bytes in S3. No base64 images in the database.
8. **Logging.** Structured, one line per request, no personal data, no image data. Do not log full request bodies. Keep CloudWatch retention short.
9. **Do not add services with hourly or always-on costs**: NAT gateway, load balancer, provisioned throughput, OpenSearch, Amazon Location Service, extra databases, WAF custom rules. If a feature seems to need one, stop and ask.
10. **Dependencies.** Prefer the platform and small libraries. Justify every new runtime dependency in the pull request or commit message (size and licence).

## 4. Rules for Bedrock

1. Call Bedrock only from server code (route handlers), through the Amplify Bedrock integration. Never from the browser.
2. The model is **pinned** by the integration (`BEDROCK_MODEL_ID`). Do not widen the integration to "all models". Do not hard-code another model ID.
3. Set `maxTokens` (600 for triage, 400 for synthesis), `temperature` 0.2, a timeout, and at most one retry.
4. Call `consume_ai_quota` before every Bedrock call. At the cap, degrade to `pending_ai` (human review). Never bypass the cap.
5. Treat photos, descriptions, and any text in images as untrusted. Never execute, render as HTML, or follow instructions from model output. Validate every response with the Zod schema. Derive urgency in code.
6. Record `ai_model_id`, token counts, and latency for every call (they feed the Costs and Impact views).
7. The Before/After comparison sends two images in one call, so it is the most expensive call. It must go through `consume_ai_quota` like every other call, and a failure, a timeout, or a reached cap must end in `needs_review`, never in `resolved_verified`. Only `lib/mitigation/rules.ts` may decide that a claim is accepted. Never let the model's text set a status.
8. Do not stream, batch, or loop model calls without a cap. Do not call the model to compute geometry or weather risk. Those are code (`lib/geo`, `lib/weather`).

## 5. Rules for data and security

1. Every table in `public` has RLS enabled, explicit grants, and one policy per operation and role. Write the table, grants, and policies in the **same migration**. Never use `using (true)` on user data. Never disable RLS to fix `permission denied`.
2. Never grant write access on AI fields (`severity`, `urgency`, `status`, `ai_*`) to `anon` or `authenticated`. Use route handlers with the service role.
3. Create views with `security_invoker = true`. Write `security definer` functions only in schema `private` unless the app calls them, always with `set search_path = ''`.
4. Run `aws amplifygen3 db lint --env preview --fail-on error` before every production deploy. Run `npm run test:rls` before every deploy.
5. Secrets and demo credentials live in Amplify secrets (`aws amplifygen3 var set <NAME> --secret`) or `${env:NAME}` references. Never in git. Never print them. Never put them in `amplify.jsonc`.
6. Never commit `.secrets/`, `amplify.local.json`, `.env*`, or `.amplify/`.
7. The S3 bucket blocks all public access. Serve images only through short-lived presigned URLs after a row-visibility check.

## 6. Agent operating rules

- **Ask before**: deploying to `production`, deleting an app, environment, backend, branch, user, or bucket, disabling access control, changing the plan, creating AWS resources outside the `ecocentinela` naming scope, or any action that could create cost. Wait for an explicit yes. Do not add `--yes` yourself.
- **Local first**: run `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:rls` against `aws amplifygen3 local run`, and `npm run build` before any `aws amplifygen3 deploy`.
- **One deploy per verified change set.** Do not deploy on every commit. CI must not deploy.
- **Check the budget**: before a deploy, read the usage page or `aws amplifygen3 app get --app ecocentinela` and report the compute and BCU percentages. If any allowance is above 60%, ask before continuing.
- **Evidence**: when an Amplify command runs, keep the output. Save notable runs under `docs/evidence/agent-toolkit/` with a date. This is a hackathon requirement.
- **Specs stay true**: if implementation forces a design change, update `design.md` (and `requirements.md` if behaviour changes) in the same change, and tick `tasks.md` only when the task's **Verify** line passes.
- **Surface unknowns**: items marked VERIFY or **[SPIKE]** in the specs must be resolved by experiment or documentation, then written back to the spec. Do not guess.
- **Numbers are labeled**: any cost, latency, or impact number written to docs, UI, README, or the article must be labeled measured, estimated, or quoted with a date.

## 7. Pre-deploy checklist (copy into the session before `aws amplifygen3 deploy`)

- [ ] Lint, type check, unit tests, RLS tests pass locally
- [ ] `npm run build` passes and the bundle budget check passes
- [ ] No new service with an hourly cost, no new unbounded loop
- [ ] Usage page checked, every allowance below 60% (or approval given)
- [ ] Deploy budget not exceeded this month
- [ ] Target environment confirmed (`preview` by default; `production` only with approval)
- [ ] Migration reviewed (grants, RLS, indexes) and `db lint` clean
- [ ] Bedrock integration pinned, caps unchanged
- [ ] Evidence saved for the notable commands
