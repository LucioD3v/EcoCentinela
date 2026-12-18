# EcoCentinela

**Find and fix the hazard before the storm finds it.**

EcoCentinela is a community climate-resilience web app. Residents of under-served neighborhoods photograph hazards that become dangerous in heavy rain, heat, or wind. These include blocked storm drains, water leaks, exposed electrical equipment, damaged infrastructure, and heat islands. A multimodal model on Amazon Bedrock checks each photo, scores severity from 1 to 10, sets an urgency level, and gives safe preventive guidance. Volunteer validators ("Brigadistas") confirm or reject reports. When several verified hazards appear within **500 m** and **72 hours**, the app raises a neighborhood **cluster alert**. A free 48-hour forecast switches the app into **Pre-Emergency Mode**, which highlights the most weather-relevant hazards on the map and in the feed. When someone fixes a hazard, they upload an **After photo** and the model compares it with the **Before photo**, so a fix is verified and not only claimed. Reports captured without a connection wait in an **offline queue** and sync on their own.

Built for the **Amplify Your Ideas** hackathon, category `#social-good`, with the new **AWS Amplify**, **Amazon Bedrock**, **Kiro** (spec-driven development), and the **Amplify skill in the AWS Agent Toolkit**.

| | |
| --- | --- |
| **Live app** | `TODO: https://<production-url>.amplify.app/` |
| **Demo video (under 3 min)** | `TODO: link` |
| **Builder Center article** | `TODO: link` |
| **Category tag** | `#social-good` |
| **Status** | In development. See [Project status](#project-status). |

> Not an emergency service. EcoCentinela shows community signals and informational forecasts. In an emergency, contact your local emergency number.

<!-- TODO (M9): replace with a 20-second GIF of the report-to-alert flow and 3 screenshots with alt text -->

---

## Contents

1. [Why this matters](#why-this-matters)
2. [Judge journey (5 minutes)](#judge-journey-5-minutes)
3. [Features](#features)
4. [Impact metrics](#impact-metrics)
5. [Architecture](#architecture)
6. [What it costs to run](#what-it-costs-to-run)
7. [Free-tier discipline](#free-tier-discipline)
8. [Responsible AI and privacy](#responsible-ai-and-privacy)
9. [Built with Kiro and the Amplify skill](#built-with-kiro-and-the-amplify-skill)
10. [Run it locally](#run-it-locally)
11. [Deploy](#deploy)
12. [Testing](#testing)
13. [Project structure](#project-structure)
14. [Configuration](#configuration)
15. [Hackathon submission checklist](#hackathon-submission-checklist)
16. [Project status](#project-status)
17. [Roadmap](#roadmap)
18. [Credits and license](#credits-and-license)

---

## Why this matters

Flooding, electrical failures, and extreme heat hit under-served neighborhoods first and hardest. The warning signs are usually visible days earlier: a drain packed with trash, a leak that has been running for a week, a cable hanging near a puddle, a plaza of bare asphalt with no shade. Residents see these things. They rarely have a fast way to report them, a way to tell which ones matter most, or a way to know that neighbors are seeing the same thing.

EcoCentinela targets three gaps:

1. **Reporting is slow and unstructured.** One photo, one pin, under a minute, on a low-end phone.
2. **Triage is inconsistent.** A model gives a first-pass severity and urgency, and a volunteer makes the decision.
3. **Patterns stay invisible.** Five small problems in one street before a storm are an emergency. The cluster alert makes that pattern visible.

**Primary users:** residents of flood-prone and heat-exposed neighborhoods (Citizen), and community volunteers who coordinate local response (Brigadista).

---

## Judge journey (5 minutes)

No account and no typing needed.

1. **Open the live URL and use the 1-Click Demo Login.** Two buttons sit above the fold: **Try as Citizen** and **Try as Brigadista**. No typing, no sign-up. You can also explore the map as a visitor. *(about 20 s)*
2. **As Citizen, report a hazard.** Tap **Report a hazard**. Choose a sample photo or take one. Watch it compress in the browser (for example 3.4 MB to about 200 KB). The AI result shows category, severity (1 to 10), urgency, guidance, and the measured latency. *(about 90 s)*
3. **Try the offline queue.** Open the header menu, switch on **Simulate offline** (a badge stays visible), and save another report. It says "Saved on this device". Switch back online and watch it send itself once. *(about 45 s)*
4. **Switch to Brigadista.** Open the ranked queue. Read the AI rationale (labeled "AI-generated"). Confirm or reject. Open the **cluster alert** on the map: a 500 m circle, three or more hazards in 72 hours, an AI-written headline with three actions, and the estimated residents inside the circle. *(about 75 s)*
5. **Turn on Simulate storm.** A badge says "Simulated forecast". Pre-Emergency Mode starts: the banner shows the rain window and peak, forecast-relevant hazards get a ring and a "Relevant to forecast" label on the map and in the feed, and you can filter the feed to those hazards. Turn the simulation off to see the real 48-hour forecast from Open-Meteo. *(about 45 s)*
6. **Verify a fix with Before vs. After.** Open a highlighted blocked drain and tap **Mitigate before the rain** (or **I mitigated this**). Pick a **sample After photo** (mitigated, not mitigated, or different scene) or take a real one. The model compares both photos, and the app shows the verdict, the confidence, and what changed. A clear fix becomes `resolved_verified`, the cluster may turn into "Alert cleared", and the Impact numbers move. Electrical hazards and doubtful cases go to a Brigadista instead. *(about 90 s)*
7. **Test as Brigadista with the Demo scenario panel.** As the demo Brigadista, open the panel, load `mitigation-race`, jump to the claim waiting for review, and accept or reject it. Reset the demo data when you are done. *(about 45 s)*
8. **Open "Architecture & Free Tier Costs"** (button in the header, or add `?modal=costs` to the URL), then **Impact**. The modal shows the architecture, the Basic plan allowances with usage, and the cost per triage and per comparison. Impact shows verified hazards, active alerts, estimated residents, verified mitigations, and AI latency. *(about 60 s)*

> Demo data is labeled "Demo data" everywhere it appears, and it is excluded from the headline metrics unless the toggle is on. Sample photos are labeled "Sample photo". The comparison on a sample photo is a real model call.

---

## Features

| Area | What it does |
| --- | --- |
| **Reporting** | Pin or GPS location, category, one photo, optional note. Draft survives offline. English and Spanish. |
| **Client-side compression** | WebP, longest side at most 1280 px, target 300 KB, EXIF (including GPS) removed in the browser. Only the compressed image is uploaded. Used for Before and After photos. |
| **AI triage (Amazon Bedrock, multimodal)** | Validates the photo, classifies the hazard, severity 1 to 10, urgency, preventive guidance, safety flags, and confidence. Output is schema-validated. Urgency is derived by code. |
| **Before vs. After verification** | A citizen or Brigadista claims a mitigation on a verified hazard and uploads an After photo. A second Bedrock call compares Before and After (same scene? mitigated? confidence? what remains?). **Deterministic rules**, not model text, decide: accept (`resolved_verified`), not mitigated, or send to a Brigadista. Electrical and structural hazards are never auto-resolved from a citizen claim. |
| **Human validation** | Brigadistas confirm, reject, adjust, resolve, and review doubtful mitigation claims side by side. They see only their neighborhood. |
| **Cluster alerts** | Deterministic geometry: at least 3 verified reports from at least 2 reporters within 500 m and 72 h. The model only writes the alert text. Verified mitigations can clear an alert. |
| **48-hour weather context and Pre-Emergency Mode** | Free Open-Meteo API (no key). Heavy rain, extreme heat, and wind risk levels with a window and peak. Forecast-relevant hazards (drains, leaks, heat islands...) are highlighted on the map and in the feed, with a filter and a "Mitigate before the rain" call to action. A clearly labeled simulation mode supports demos. |
| **Offline report queue** | Reports and mitigation claims are saved in IndexedDB when the connection drops (photo included), and sync automatically and **idempotently** (client UUID plus a server unique constraint) with backoff. Connectivity uses a lightweight probe, not only `navigator.onLine`. Items belong to the user who created them. |
| **Impact view** | Verified hazards, active cluster alerts, estimated residents within alert radius, AI triage latency (p50 and p95), verified mitigations, and time to mitigation. Refreshes when the poller sees a change. |
| **1-Click Demo Login and scenario helper** | Citizen and Brigadista demo accounts, scoped to a demo neighborhood, one click each. A **Demo scenario panel** (demo Brigadista only) and `npm run seed:scenario` load deterministic scenarios (`storm-prep`, `mitigation-race`, `heat-wave`, `empty`). |
| **Architecture & Free Tier Costs modal** | One click from any screen: architecture diagram, Basic plan allowances with usage, cost per triage, per comparison, and per report, and three scenarios. Copy as Markdown for the article. Same figures as the `/costs` page. |
| **Free-tier guardrails** | Visibility-aware polling, AI daily caps, caching, keep-alive, usage snapshots. |

---

## Impact metrics

| Metric | Definition |
| --- | --- |
| **Verified hazards** | Reports with status `ai_verified` or `validator_confirmed` that are not resolved or rejected. Also shown all-time. |
| **Active neighborhood cluster alerts** | Clusters currently satisfying the 500 m, 72 h, minimum-3-reports, minimum-2-reporters rule. |
| **Estimated residents within alert radius** | Sum over active clusters of `pi * r^2 * density`, with `r = 0.5 km` and density from the neighborhood record (source shown). Overlapping clusters are merged first. This is an estimate. |
| **AI triage latency** | p50 and p95 of the Bedrock call time over 7 days, and of end-to-end time (submit to result). |
| **Verified mitigations** | Hazards with status `resolved_verified`, accepted by the comparison rules or by a Brigadista. Last 30 days and all-time. |
| **Time to verified mitigation** | Median time from a hazard being verified to its verified mitigation. |
| **Mitigation comparison latency** | p50 and p95 of the Before/After Bedrock call. |

Current values, measured on `TODO date`: `TODO verified / TODO alerts / TODO residents / TODO p50 and p95 / TODO mitigations`. Numbers from demo data are labeled as such in the app and the article.

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (Next.js, mobile-first)"]
    UI["Map, report, queue, impact, costs"]
    IMG["Image compressor (EXIF removed)"]
    WX["Weather risk engine"]
    POLL["Visibility-aware poller"]
    OUTBOX["IndexedDB outbox (offline queue)"]
  end
  subgraph Amplify["AWS Amplify (Basic plan)"]
    CDN["Hosting + CDN"]
    ROUTES["Server code: route handlers"]
    AUTH["Auth"]
    DATA["Data API"]
    PG[("PostgreSQL + RLS")]
  end
  S3[("S3 (private)")]
  BR["Amazon Bedrock"]
  OM["Open-Meteo"]
  UI --> CDN
  UI --> AUTH
  POLL --> DATA --> PG
  AUTH --> PG
  IMG --> UI -->|presigned PUT| S3
  UI --> ROUTES
  UI -->|"offline or failed send"| OUTBOX
  OUTBOX -->|"replay when online (idempotent)"| ROUTES
  ROUTES --> DATA
  ROUTES --> S3
  ROUTES -->|"Converse API: triage, Before/After comparison, cluster text"| BR
  WX --> OM
```

**Stack:** Next.js (App Router, TypeScript), new AWS Amplify (hosting, PostgreSQL, Auth, data API, row-level security), Amazon S3 and Amazon Bedrock through Amplify integrations, Leaflet with OpenStreetMap tiles, Open-Meteo, Vitest, Playwright.

**Design choices worth reading:**

- **Rules decide, the model explains.** Cluster geometry, urgency, weather risk, and whether a mitigation is accepted are unit-tested code. The model classifies photos, compares Before and After as evidence, and writes text. A model failure always ends in human review, never in an automatic "resolved".
- **Offline first for reports.** An IndexedDB outbox with a client UUID, resumable steps, and a server unique constraint makes retries safe. The photo is stored on the device until it is sent.
- **No realtime service.** The new Amplify backend has no subscriptions, so the app polls incrementally, only while the tab is visible, and stops after 10 idle minutes. This protects the free backend allowance.
- **Roles live in a table.** Brigadista access comes from a `validators` row and row-level security, not from token claims.
- **A human always decides.** No AI output triggers a real-world action.

Full details: [`design.md`](.kiro/specs/ecocentinela/design.md).

> **Why not Amplify Gen 2?** The hackathon asks for the new AWS Amplify, and the required Amplify skill drives the `aws amplifygen3` CLI. The new backend uses PostgreSQL and a REST data API instead of DynamoDB and AppSync, and it has no realtime subscriptions. See decision D-1 in [`requirements.md`](.kiro/specs/ecocentinela/requirements.md).

---

## What it costs to run

> Section to be finalized in M7 and M9 with measured values. Numbers below are **estimates** from the design (checked 2026-12-07). The live version is on the app's **Costs** page and in [`docs/COSTS.md`](docs/COSTS.md).

| Service | Role | Free allowance or price | Expected use | Estimated cost |
| --- | --- | --- | --- | --- |
| AWS Amplify **Basic** plan | Hosting, CDN, PostgreSQL, Auth, data API | USD 0. 1 M CDN requests, 100 GB transfer, 5 vCPU-hours, 400 GB-hours compute, 100 BCU-hours backend, 1 GB database | Inside allowances | **USD 0** |
| Amazon Bedrock | Photo triage, Before/After comparison, cluster text | Pay per token (Nova Lite about USD 0.06 per 1 M input and USD 0.24 per 1 M output tokens, to be confirmed) | About 1,500 input and 400 output tokens per triage, about 2,800 and 500 per comparison (two images, 40% of hazards assumed to get a claim) | **about USD 0.0002 per triage, 0.0003 per comparison, 0.0003 per report all-in** |
| Amazon S3 | Compressed Before and After photos | About USD 0.023 per GB-month | About 350 KB per report including After photos | **under USD 0.01 per 1,000 reports per month** |
| Amazon CloudWatch Logs | Runtime and access logs | 5 GB free per month | Sampled, 7-day retention | **USD 0** |
| Open-Meteo | 48-hour forecast | Free, no key, non-commercial | Browser calls, cached 30 min | **USD 0** |
| OpenStreetMap tiles | Base map | Free with attribution, light use | Demo traffic | **USD 0** |
| GitHub Actions | CI and keep-alive | Free tier | A few minutes per day | **USD 0** |

| Scenario | Volume | Estimated monthly cost |
| --- | --- | --- |
| Judging period | 300 reports, 120 mitigation claims | under USD 0.15 |
| One-neighborhood pilot | 600 reports a month | under USD 0.30 |
| City scale | 50,000 reports a month | about USD 40 (needs a paid Amplify plan) |

Client-side compression cuts stored and uploaded bytes by roughly 93% in the design assumptions (3.5 MB to about 250 KB per photo, for Before and After alike). The offline queue adds no AWS cost: it reuses the same endpoints and its reachability probe is a request for a small static file. The measured values will replace these estimates in M7 and M9, and the same figures are in the "Architecture & Free Tier Costs" modal.

---

## Free-tier discipline

The Basic plan has hard allowances. Two behaviors matter for a public demo:

- When CDN requests or data transfer reach the limit, **the site stops serving**.
- A backend unused for **7 days is paused**, and a request does not wake it.

How EcoCentinela handles this:

| Risk | Control |
| --- | --- |
| Backend paused during judging | Keep-alive workflow every 12 hours. Runbook for `aws amplifygen3 backend resume`. Gate checks logged. |
| Backend compute used up by polling | 15 s incremental polling, visible tab only, 10-minute idle cut-off. Load test in M7. |
| Compute allowance used up by builds | Deploy budget, CI never deploys, 30% reserve for judging. |
| Bedrock cost surprise | Pinned model, token limits, per-user and global daily caps shared by triage, comparison, and cluster text, AWS Budgets alert. When the cap is reached, claims and reports go to human review. |
| Offline probe and retries using the CDN allowance | The probe runs only while the outbox is not empty, at most every 15 s with backoff, against a tiny static file. |
| Static allowance | Static-first frontend, long-lived caching, 250 KB JavaScript budget, images served from S3 directly. |

Rules for contributors and agents: [`.kiro/steering/amplify-free-tier.md`](.kiro/steering/amplify-free-tier.md).

---

## Responsible AI and privacy

- **Not an emergency service.** The UI says so wherever alerts or forecasts appear.
- **Human in the loop.** The model proposes. A Brigadista decides. Low-confidence results, privacy flags, and AI-unavailable cases go to human review.
- **Mitigation claims can be faked, so they are checked in layers.** The comparison must see the same scene, the fix must be clear and above a confidence threshold, the After photo must differ from the Before photo, the device location is a hint only, electrical and structural hazards need a Brigadista, a claim cap applies per user, and a Brigadista can reopen any verified fix. The thresholds are tuned on a labeled set of Before/After pairs with a zero-false-accept gate, and the results are published in `docs/evaluation/`.
- **Offline data on shared devices.** Queued photos are tied to the signed-in user, are never sent for another user, and are deleted after sync or after a confirmed sign-out.
- **AI-generated text is labeled.** It is rendered as plain text, never as HTML.
- **Untrusted input.** Photos, notes, and text inside photos cannot change rules or instructions. Output is schema-validated and urgency is derived in code.
- **Privacy.** The browser strips EXIF (including GPS) before upload. Reporter identity is not exposed through the public data API. Images are served through short-lived presigned URLs. Users are asked not to photograph people or license plates, and the AI flags faces and plates for review.
- **Limits.** The model can misclassify. Population estimates are approximations. Demo density values are illustrative. Weather thresholds are engineering defaults, not official warning levels.

---

## Built with Kiro and the Amplify skill

This project uses spec-driven development in Kiro:

| Artifact | Location |
| --- | --- |
| Requirements (EARS acceptance criteria, hackathon traceability) | [`.kiro/specs/ecocentinela/requirements.md`](.kiro/specs/ecocentinela/requirements.md) |
| Technical design | [`.kiro/specs/ecocentinela/design.md`](.kiro/specs/ecocentinela/design.md) |
| Implementation plan with verifiable tasks | [`.kiro/specs/ecocentinela/tasks.md`](.kiro/specs/ecocentinela/tasks.md) |
| Always-on steering (Amplify generation, free-tier rules) | [`.kiro/steering/amplify-free-tier.md`](.kiro/steering/amplify-free-tier.md) |

**Amplify skill in the AWS Agent Toolkit (hackathon proof):**

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Evidence of installation and use: [`docs/AGENT_TOOLKIT_PROOF.md`](docs/AGENT_TOOLKIT_PROOF.md) (`TODO`: created in task 0.7 and completed in task 9.1). Raw outputs and screenshots are in `docs/evidence/agent-toolkit/`.

---

## Run it locally

> **Valid after milestone M1.** Until then, these steps describe the intended setup.

**Prerequisites**

- Node.js 22.12 or later and npm 10 or later
- AWS CLI v2 with the `amplifygen3` subcommand (`aws amplifygen3 help` must list `create` and `deploy`)
- Docker Desktop or Finch (the local backend runs in a container)
- An AWS account, credentials (`aws sts get-caller-identity` must work), and Bedrock access to the model used by the project

**Steps**

```bash
git clone https://github.com/<owner>/EcoCentinela.git
cd EcoCentinela
npm install
aws amplifygen3 local run          # starts the local backend (applies migrations) and the dev server
```

Optional, for real S3 and Bedrock calls from your machine:

```bash
aws amplifygen3 var download .env.local --env preview
```

Seed demo data and demo users (local only), then load a scenario:

```bash
npm run seed:demo
npm run seed:scenario -- --scenario storm-prep         # cluster + forecast-relevant backlog
npm run seed:scenario -- --scenario mitigation-race    # Before/After flow + a claim awaiting review
npm run seed:scenario -- --scenario heat-wave
npm run seed:scenario -- --scenario empty              # remove demo rows and demo images
```

Scenarios are deterministic and touch only demo rows. In the running app, the demo Brigadista can do the same from the Demo scenario panel.

Open the URL printed by the command.

---

## Deploy

> Valid after milestone M1. Production deploys require explicit approval.

```bash
# One-time (the Amplify skill can run these for you)
aws agent-toolkit add-skill --skill-name aws-amplify
aws amplifygen3 create --name ecocentinela

# Storage and AI integrations (bucket must already exist and stay private)
aws amplifygen3 integration connect s3 --name ecocentinela-storage --id <bucket> --env preview --env production
aws amplifygen3 integration connect bedrock --name ecocentinela-ai --arn <model-or-inference-profile-arn> --env preview --env production

# Secrets (never commit these)
aws amplifygen3 var set DEMO_CITIZEN_EMAIL <value> --secret
aws amplifygen3 var set DEMO_CITIZEN_PASSWORD <value> --secret
aws amplifygen3 var set DEMO_VALIDATOR_EMAIL <value> --secret
aws amplifygen3 var set DEMO_VALIDATOR_PASSWORD <value> --secret
aws amplifygen3 var set CRON_TOKEN <value> --secret

# Deploy
aws amplifygen3 deploy                    # preview
aws amplifygen3 deploy --env production   # production (ask first)

# Check backend and usage
aws amplifygen3 app get --app ecocentinela
aws amplifygen3 backend resume --app ecocentinela   # only if the backend was paused
```

Operations guide: [`docs/RUNBOOK.md`](docs/RUNBOOK.md) (`TODO`: M1 onward).

---

## Testing

```bash
npm run lint
npm run typecheck
npm test                 # unit tests: geometry, clustering, weather, urgency, mitigation rules, offline outbox, cost model, schemas
npm run test:rls         # row-level security tests against the local backend (reports, claims, roles)
npm run test:e2e         # Playwright end-to-end tests
npm run build
aws amplifygen3 db lint --env preview --fail-on error
```

Continuous integration runs lint, type check, unit tests, a secret scan, and the build. It does not deploy, to protect the free compute allowance.

Evaluation of candidate Bedrock models on a labeled image set and on labeled Before/After pairs (false accepts, latency, cost): `docs/evaluation/` (`TODO`, tasks 4.3 and 5.15).

---

## Project structure

```
.kiro/                specs and steering (spec-driven development)
amplify.jsonc         Amplify build and backend configuration
migrations/           SQL: tables, grants, row-level security, functions
app/                  Next.js routes and API route handlers
components/           UI components
lib/                  geo, weather, ai, mitigation, offline, demo, image, cost, i18n, config (pure, tested logic)
scripts/              seed, scenarios, grant role, usage snapshot, model and mitigation evaluation
tests/                unit, rls, e2e
docs/                 architecture, costs, runbook, evidence, article, demo storyboard
.github/workflows/    CI and keep-alive
```

---

## Configuration

Tunable constants live in `lib/config.ts` (defaults are listed in `requirements.md`, section 6).

| Name | Where | Purpose |
| --- | --- | --- |
| `AMPLIFY_BACKEND_URL`, `AMPLIFY_BACKEND_PUBLISHABLE_KEY` | Set by Amplify on deploy | Data API and Auth |
| `BUCKET_NAME`, `BUCKET_REGION` | S3 integration | Image storage |
| `BEDROCK_REGION`, `BEDROCK_MODEL_ID` | Bedrock integration | Pinned model |
| `NEXT_PUBLIC_TILE_URL` | Environment variable | Map tile provider |
| `DEMO_*`, `CRON_TOKEN` | Amplify variables (secret) | Demo sign-in and scheduled jobs |

---

## Hackathon submission checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Amplify skill installed in the AWS Agent Toolkit and used to build the app | `TODO` | `docs/AGENT_TOOLKIT_PROOF.md` |
| Web app deployed on AWS Amplify, built on the free tier (Basic plan) | `TODO` | Console screenshot in `docs/evidence/usage/` |
| Public live URL reachable during judging | `TODO` | `docs/evidence/screenshots/final-check.md` |
| GitHub repository with code and README | In progress | This repository |
| Demo video under 3 minutes | `TODO` | Link above |
| Article of 500+ words (overview, why it matters, "aha" moment, tip or community resource, lessons learned, running cost) | `TODO` | `docs/article/ARTICLE.md` and link above |
| Joined the hackathon and published the project early (publishing is submitting) | `TODO` | Screenshot in `docs/evidence/screenshots/` |
| Category tag `#social-good` on the Builder Center project | `TODO` | Submission screenshot |
| Original, unpublished work | Yes | Commit history from 2026-12-07 |

Deadline: **January 15**. Internal target: submit by January 11 to 12.

---

## Project status

| Milestone | Status |
| --- | --- |
| M0 Foundations and Agent Toolkit proof | Planned |
| M1 Scaffold and first live deploy | Planned |
| M2 Backend, auth, roles, RLS | Planned |
| M3 Map, reporting, compression, offline queue | Planned |
| M4 Bedrock triage | Planned |
| M5 Validation, clusters, impact, Before/After verification | Planned |
| M6 Weather, Pre-Emergency Mode, highlights | Planned |
| M7 Cost transparency, guardrails, cost modal, demo scenarios | Planned |
| M8 Hardening | Planned |
| M9 Submission assets | Planned |
| M10 Submit and sustain | Planned |

Track progress in [`tasks.md`](.kiro/specs/ecocentinela/tasks.md).

---

## Roadmap

After the hackathon, if the project continues: SMS and push notifications to Brigadistas, a municipal hand-off export, work-order tracking, official weather-alert feeds where available, additional languages, and a community-run deployment with a real density dataset.

---

## Credits and license

- Weather data by [Open-Meteo.com](https://open-meteo.com/) under CC BY 4.0.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). Maps rendered with [Leaflet](https://leafletjs.com/).
- Demo images and their licenses: [`docs/image-credits.md`](docs/image-credits.md) (`TODO`).
- AI models on Amazon Bedrock. Model and version are recorded with every result.
- License: [MIT](LICENSE), copyright 2026 Vicente G. Guzmán Lucio.
