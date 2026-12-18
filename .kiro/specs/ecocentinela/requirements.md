# EcoCentinela: Requirements

| Field | Value |
| --- | --- |
| Project | EcoCentinela |
| Hackathon | Amplify Your Ideas (AWS Builder Center) |
| Category tag | `#social-good` |
| Submission deadline | January 15 (projects due), 2027 |
| Spec status | Draft v1.1 (2026-12-07). v1 plus enhancements E1 to E4, see D-4 |
| Companion files | `design.md`, `tasks.md`, `.kiro/steering/amplify-free-tier.md` |

> Source of truth for hackathon rules: <https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas>. Re-read it at milestones M0 and M9. If it conflicts with this file, the rules page wins and this file must be updated.

---

## 0. Decision record that shapes every requirement

### D-1. Amplify generation: the "new AWS Amplify" (CLI `aws amplifygen3`), not Gen 2

The brief for this project described an Amplify Gen 2 stack (Cognito, AppSync, DynamoDB, Amplify Storage, Amplify Functions, GraphQL subscriptions). Research on 2026-12-07 found that this does not match what the hackathon asks for:

1. The hackathon says to build the app "with the **new** AWS Amplify". The new Amplify (documented as "Amplify Gen 3") bundles hosting, a PostgreSQL database, auth, and an auto-generated data API. Existing Gen 2 apps keep working, but Gen 2 is not the product being promoted.
2. The required proof is that **the Amplify skill was installed in the AWS Agent Toolkit and used to build the app**. The skill (`aws-amplify`) teaches the agent the `aws amplifygen3` CLI. It does not drive Gen 2 (`npx ampx`).
3. The "built on the Amplify free tier" requirement maps cleanly to the new **Basic plan** ($0, hard allowances, no overage). Gen 2 has no equivalent single free plan.
4. The new Amplify backend has **no AppSync, no GraphQL, no DynamoDB, and no realtime subscriptions**. Its documentation says to poll for changes.

Mapping from the originally requested capability to the capability used in this spec:

| Originally requested | Used in this spec | Notes |
| --- | --- | --- |
| Amazon Cognito (Auth) | Amplify Auth (managed Better Auth), email and password | Cognito user pool can be attached as a sign-in provider but is not needed. |
| Citizen and Brigadista roles | `validators` table plus row-level security (RLS) policies | The Amplify docs state that roles must come from a table, not token claims. |
| AppSync + DynamoDB | Amplify Postgres + auto-generated data API (PostgREST-compatible) | Access control by grants and RLS. |
| Real-time subscriptions | Visibility-aware incremental polling | Spec requirement R6. |
| S3 with client-side compression | Amplify S3 integration, presigned uploads, client-side compression | Unchanged in intent. |
| Lambda invoking Bedrock | Server code in the Next.js app (route handlers) using the Amplify Bedrock integration | Amplify docs list this as the first choice for requests that come from the website. A standalone Lambda is allowed for scheduled or long jobs. |

**Status: confirmed on 2026-12-08 (task 0.3).** Evidence: the hackathon page says "the new AWS Amplify"; the AWS announcement "Reintroducing AWS Amplify" describes hosting, PostgreSQL, Auth, and the Data API in one service; and the installed `aws-amplify` skill (v3) names Gen 3 (`amplify.jsonc`, `aws amplifygen3`) as the default for new apps and says that Gen 3 is free on the Basic plan. The skill's `backend-available.md` also lists managed realtime subscriptions and scheduled jobs as not available, and recommends client polling and an external scheduler, which matches AD-4 and AD-11. The fallback below is therefore not needed unless the rules change.

**Fallback.** If the rules change and Gen 2 becomes acceptable or preferred, the product requirements R1 to R18 below stay valid. Only `design.md` sections 3 to 6 would change.

### D-2. Judging criteria naming

The brief names the four 25% criteria "Impact, Technical Execution, Communication Quality, Originality". The rules page names them differently. This spec uses the official names and keeps the brief's labels as aliases (section 3).

### D-4. v1.1 enhancements (E1 to E4) and terminology

Four enhancements were added after v1. They stay inside the Basic plan and reuse the existing stack.

| ID | Enhancement | New or changed requirements | Notes |
| --- | --- | --- | --- |
| **E1** | Before vs. After multimodal mitigation verification | **R17** (new), R5.6, R5.9, R10.6, R10.7, R14.5, R3.10 (applies to the comparison call) | New table `mitigation_claims`, new status `resolved_verified`, a second Bedrock call that sends two images. |
| **E2** | 48-hour weather pre-emergency context, highlighted on the map and in the feed | R7.10 to R7.14 (extends R7), R6.8 | Open-Meteo, no key. Highlights, a forecast-relevant filter, and a "mitigate before the rain" call to action. |
| **E3** | Offline report queue | **R18** (new), R1.5, R13.8 | IndexedDB outbox, reachability probe, idempotent sync. Applies to reports and mitigation claims. |
| **E4** | 1-Click Demo Login, demo scenario seed helper, "Architecture & Free Tier Costs" modal | R8.9 to R8.13, R11.7 to R11.9 (extends R8 and R11) | Scenario helper is both a CLI and an in-app panel for the demo Brigadista. |

Terminology used in the enhancement request versus this spec. The stack stays the new Amplify decided in D-1; the request used Gen 2 words.

| Request wording | Term in this spec |
| --- | --- |
| Amplify Storage | The S3 integration of the new Amplify (private bucket, presigned URLs) |
| Amplify Data | The Amplify Postgres backend and its data API |
| Brigadista group | A user with a row in the `validators` table (role comes from the table, not from a group claim) |
| `VERIFIED_AI` | Status `ai_verified` (status values are snake_case in the database) |
| `RESOLVED_VERIFIED` | Status `resolved_verified` (new in v1.1) |
| Real-time impact metrics | Impact metrics refreshed by the poller (event-driven, R10.7), because the new backend has no realtime subscriptions |

### D-3. Today's date and schedule

Launch day is 2026-12-07. The deadline gave 39 days. The plan was re-planned on 2026-12-17 (the build started later than planned, and holiday availability is reduced): code freeze on January 6 and submission by January 11 to 12, leaving a three-day buffer for the Gate 1 to Gate 3 window (Gate 1 is the week of January 18).

---

## 1. Product vision

**EcoCentinela** is a community climate-resilience web app. Residents of under-served neighborhoods photograph hazards that become dangerous when a storm, heat wave, or wind event arrives: blocked storm drains, water leaks, exposed or damaged electrical infrastructure, structural damage, and heat islands. A multimodal AI model on Amazon Bedrock checks each photo, scores severity from 1 to 10, assigns an urgency level, and writes plain-language preventive guidance. Local volunteers ("Brigadistas") confirm or reject reports. When several verified hazards appear close together in a short time (within 500 m and 72 h), the app raises a **neighborhood cluster alert**. A free public 48-hour forecast switches the app into **Pre-Emergency Mode** so that the hazards most relevant to the coming weather rise to the top. When someone fixes a hazard, they upload an "After" photo and the model compares it with the "Before" photo, so a mitigation is **verified** and not just claimed. Reports captured without connectivity wait in an offline queue and sync when the network returns.

**One-sentence pitch:** *Find and fix the hazard before the storm finds it.*

### 1.1 Personas

| Persona | Description | Primary needs |
| --- | --- | --- |
| **Citizen** (Marisol, 34, lives in a flood-prone barrio) | Owns a mid-range phone, uses mobile data with limits, may have a slow connection. | Report a problem in under 60 seconds. Know whether it is serious. Know what to do now. Trust that someone sees it. |
| **Brigadista / Validator** (Don Jorge, 52, community volunteer) | Coordinates neighbors, has local knowledge, works from a phone or a shared laptop. | See a prioritized queue. Confirm or reject quickly. See clusters and weather together. |
| **Judge / Visitor** | Has about 5 minutes and no account. | See the value, try both roles in one click, and read what it costs to run. |
| **Maintainer** (the builder) | Operates the app on the Amplify Basic plan. | Stay inside free allowances. Detect problems early. Keep the demo alive through February 22. |

### 1.2 Why `#social-good`

The category is defined as "apps that create measurable improvement for underserved communities in education, health, or climate resilience". EcoCentinela targets climate resilience and makes the improvement measurable (section 5). Every claim in the article and video must be backed by a number from the live app or by a stated, labeled assumption.

---

## 2. Scope

### 2.1 In scope (MVP, must ship by the freeze)

Citizen reporting, client-side image compression, AI triage, Brigadista validation, **before/after mitigation verification (E1)**, cluster alerts, interactive map and feed, weather context and Pre-Emergency Mode with highlights (E2), **offline report queue (E3)**, one-click demo sign-in with a **demo scenario helper** and an **"Architecture & Free Tier Costs" modal** (E4), impact metrics view, cost transparency view, free-tier guardrails, English and Spanish UI, submission assets.

### 2.2 Out of scope

- Replacing official emergency services. The app never claims to issue official warnings.
- Native mobile apps, push notifications, SMS.
- Payments, ads, subscriptions (also keeps the free Open-Meteo license valid, which is non-commercial).
- Routing crews, work orders, or integration with municipal systems (listed as a roadmap item only).
- Automatic dispatch based on AI output alone. A human always sits between an AI score and any real-world action.

### 2.3 Glossary

| Term | Meaning |
| --- | --- |
| Hazard report | One photo plus location, category hint, and optional description, submitted by a citizen. |
| Triage | The AI step that validates a report and produces category, severity, urgency, and guidance. |
| Verified hazard | A report with status `ai_verified` or `validator_confirmed` and not `resolved`. |
| Cluster alert | A group of at least 3 verified hazards from at least 2 distinct reporters within a 500 m radius and a 72 h window. |
| Pre-Emergency Mode | UI and prioritization mode driven by the 48 h forecast. |
| Forecast-relevant hazard | A hazard whose category matches an active weather risk (R7.5), highlighted on the map and in the feed. |
| Feed | The list view of hazards (R6.5), sorted by priority score, with the same filters as the map. |
| Mitigation claim | A signed-in user's statement that a verified hazard has been fixed, with an After photo (R17). |
| Before / After photo | The original hazard photo and the claimant's new photo of the same scene. |
| `resolved_verified` | Status of a hazard whose mitigation was confirmed by the AI comparison (and by a Brigadista where required). Different from `resolved`, which a Brigadista sets by hand without a photo comparison. |
| Outbox | The IndexedDB queue of reports and mitigation claims waiting to be sent (R18). |
| Demo scenario | A named, deterministic set of demo data (for example `storm-prep`) loaded by the seed helper (R8.10). |
| Priority score | A display ordering value: AI severity plus a weather boost, capped at 10. It never overwrites the AI severity. |
| Basic plan | The free Amplify plan. Its allowances are in `.kiro/steering/amplify-free-tier.md`. |

---

## 3. Hackathon compliance and judging traceability

### 3.1 Submission requirements (from the rules page)

| ID | Hackathon requirement | EcoCentinela requirement | Evidence to collect |
| --- | --- | --- | --- |
| H-1 | Proof that the **Amplify skill** was installed in the **AWS Agent Toolkit** and used to build the app | R15.1, R15.2 | `docs/evidence/agent-toolkit/`: install command output, skill listing, agent session screenshots showing the skill in use, and a short `docs/AGENT_TOOLKIT_PROOF.md` |
| H-2 | Web app deployed on AWS Amplify, built on the Amplify free tier | R12, R15.3 | Screenshot of the Amplify console Basic plan and usage page; app deployed with `aws amplifygen3 deploy` |
| H-3 | Live app reachable at a public URL during judging | R15.4, R12.6 | Incognito and mobile checks, keep-alive workflow, status page |
| H-4 | GitHub repo with app code and README | R15.5 | Public repo, README that a stranger can follow |
| H-5 | Demo video under 3 minutes | R15.6 | Final video length at most 2:45 |
| H-6 | Article of 500+ words with six elements (overview, why it matters, "aha" moment, tip or community resource, lessons learned, running cost) | R15.7, R11 | `docs/article/ARTICLE.md` published on Builder Center |
| H-7 | One category tag on the Builder Center project | R15.8 | Tag `#social-good` visible on the submission |
| H-8 | Original work that has not been published before | R15.9 | Public commit history beginning on or after 2026-12-07, no prior publication |
| H-9 | Entrant is 18 or older, has a builder.aws.com profile, is in an eligible country | R15.10 | Entrant checks the Rules page exclusions list |

### 3.2 Judging criteria (25% each)

| Official criterion | Brief's label | What judges look for (rules page) | Requirements that deliver it |
| --- | --- | --- | --- |
| Technical innovation and originality | **Originality** | A new approach to a familiar problem, an unexpected mix of services, "I haven't seen that before" | R3 (structured multimodal triage with deterministic guardrails), **R17 (two-image before/after verification: the app closes the loop from report to proven fix)**, R5 (rules decide geometry, the model writes language), R7 (forecast-aware highlights and a "mitigate before the rain" call to action), R11 (cost view and modal as product features) |
| Craft and execution | **Technical Execution** | Clean responsive UI, solid error handling, well-organized repo, README that lets someone run the code, reliability at the public URL | R2, R6, R8, R9, R12, R13, **R18 (idempotent offline outbox)**, R15.5, plus tests in `tasks.md` M8 |
| Usefulness and impact | **Impact** | A specific user, the problem shown clearly, proof the app makes their day better | R1, R4, R5, R10, **R17 (verified mitigations as an outcome metric)**, **R18 (works where connectivity is poor)**, personas in section 1.1 |
| Creativity and storytelling | **Communication Quality** | The article opens with the problem, the video shows the app working, an honest "aha" moment | R15.6, R15.7, R11, **R8.9 to R8.13 (judges can try every flow in under 5 minutes)** |

---

## 4. Functional requirements

Notation: requirements use the EARS pattern ("WHEN ... THE SYSTEM SHALL ..."). Priorities are **MUST**, **SHOULD**, **COULD**. Values in `[brackets]` are tunable defaults defined in section 6.

### R1. Citizen hazard reporting

**User story.** As a citizen, I want to report a hazard from my phone in under a minute, so that the people who can act on it see it before the next storm.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R1.1 | WHEN a signed-in user opens the report form, THE SYSTEM SHALL let them pick a location by device geolocation or by placing a pin on the map, and SHALL show the chosen coordinates. | MUST |
| R1.2 | THE SYSTEM SHALL let the user select one hazard category hint: blocked storm drain, water leak, electrical hazard, infrastructure damage, heat island, or other. | MUST |
| R1.3 | THE SYSTEM SHALL let the user attach exactly one photo, from the camera or the gallery, and an optional description of at most [500] characters. | MUST |
| R1.4 | WHEN the user submits a report, THE SYSTEM SHALL show progress states (compressing, uploading, analyzing) and SHALL show the triage result on the same screen without a page reload. | MUST |
| R1.5 | WHEN the user is offline or the upload fails, THE SYSTEM SHALL queue the report in the offline outbox and sync it automatically when connectivity returns, as specified in **R18**. The photo SHALL NOT be lost. | MUST |
| R1.6 | THE SYSTEM SHALL show the user "My reports" with each report's status (`uploading`, `pending_ai`, `ai_verified`, `validator_confirmed`, `rejected`, `resolved`). | MUST |
| R1.7 | WHEN the user selects a safety-critical category (electrical hazard), THE SYSTEM SHALL show before submission: "Do not approach or touch. Call your local emergency number if there is immediate danger." | MUST |
| R1.8 | THE SYSTEM SHALL ask the user not to photograph people or license plates. | SHOULD |

### R2. Client-side image compression and privacy

**User story.** As a citizen on a limited data plan, I want my photo to upload quickly and cheaply, and I do not want my phone's location metadata shared.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R2.1 | WHEN a photo is selected, THE SYSTEM SHALL resize it in the browser so that its longest side is at most [1280] px and re-encode it as WebP (JPEG if WebP encoding is unavailable) with quality chosen to reach a size of at most [300] KB where possible. | MUST |
| R2.2 | THE SYSTEM SHALL upload only the compressed image. The original file SHALL NOT leave the device. | MUST |
| R2.3 | THE SYSTEM SHALL re-encode through a canvas so that EXIF metadata (including GPS and device identifiers) is removed. | MUST |
| R2.4 | THE SYSTEM SHALL show the original and compressed sizes and the percentage saved. This number feeds the cost view (R11). | SHOULD |
| R2.5 | IF the compressed image is larger than [1] MB or is not a supported type, THEN THE SYSTEM SHALL reject it client-side with a clear message, and THE SERVER SHALL reject it again before triage. | MUST |
| R2.6 | THE SYSTEM SHALL record `image_bytes` for each report for cost reporting. | MUST |

### R3. AI hazard triage (Amazon Bedrock, multimodal)

**User story.** As a citizen, I want to know right away whether my photo shows a real hazard, how serious it is, and what to do. As a Brigadista, I want a consistent first-pass score so that I can spend my time on judgement.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R3.1 | WHEN the image has been uploaded, THE SYSTEM SHALL call a Bedrock multimodal model from server-side code and SHALL NOT expose credentials or model access to the browser. | MUST |
| R3.2 | THE MODEL OUTPUT SHALL be a structured object containing: `is_valid_hazard` (boolean), `category`, `confidence` (0 to 1), `severity` (integer 1 to 10), `urgency` (`low`, `medium`, `high`, `critical`), `rationale` (at most [240] characters), `observed_signals` (list), `preventive_guidance` (at most 3 short actions), `safety_flags` (list), and `needs_human_review` (boolean). | MUST |
| R3.3 | THE SYSTEM SHALL validate the structured output against a schema. IF validation fails, THEN THE SYSTEM SHALL retry once and, if it still fails, SHALL set `needs_human_review = true`, mark the report `pending_ai`, and show a neutral message. | MUST |
| R3.4 | THE SYSTEM SHALL derive final `urgency` deterministically from `severity` and `safety_flags` (1 to 3 low, 4 to 6 medium, 7 to 8 high, 9 to 10 critical; a live-wire or flooding-near-electricity flag raises urgency to at least high). The model's proposed urgency is stored but not trusted. | MUST |
| R3.5 | IF `is_valid_hazard` is true and `confidence >= [0.6]`, THEN THE SYSTEM SHALL set the status to `ai_verified`. IF `is_valid_hazard` is false and `confidence >= [0.6]`, THEN it SHALL set `rejected` with a reason. Otherwise it SHALL queue the report for Brigadista review. | MUST |
| R3.6 | THE SYSTEM SHALL write AI fields (`severity`, `urgency`, `confidence`, `guidance`, `status`, `ai_*`) only from server-side code. A citizen's client SHALL NOT be able to set them. | MUST |
| R3.7 | THE SYSTEM SHALL treat the photo content, the description text, and any text visible in the photo as **untrusted input**. The model output SHALL be used only to fill the structured fields. No tool calls, URLs, or instructions from the model SHALL be executed or rendered as HTML. | MUST |
| R3.8 | THE SYSTEM SHALL return guidance in the user's selected UI language (English or Spanish). | SHOULD |
| R3.9 | THE SYSTEM SHALL record for each triage: model ID, input and output token counts, and `ai_latency_ms` (Bedrock call time). The client SHALL also record end-to-end time from submit to result. | MUST |
| R3.10 | THE SYSTEM SHALL pin the Bedrock model to a single model or inference profile through the Amplify Bedrock integration so that the app cannot call other models. | MUST |
| R3.11 | THE SYSTEM SHALL limit output tokens per triage to [600] and SHALL enforce the daily AI call caps in section 6. WHEN a cap is reached, THE SYSTEM SHALL accept the report as `pending_ai` and show "AI review is paused for today; a volunteer will review it." | MUST |
| R3.12 | WHEN the model finds that the photo contains an identifiable person's face or a readable license plate, THE SYSTEM SHALL set `needs_human_review = true` and add a `privacy` safety flag so that a Brigadista can reject or blur the report. | SHOULD |

### R4. Brigadista validation

**User story.** As a Brigadista, I want a short, ranked queue and one-tap decisions.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R4.1 | THE SYSTEM SHALL give Brigadista-only screens and actions to users who have a row in the `validators` table, scoped to their neighborhood. | MUST |
| R4.2 | THE SYSTEM SHALL show the Brigadista a queue ordered by priority score, with filters by status, category, and cluster. | MUST |
| R4.3 | WHEN a Brigadista reviews a report, THE SYSTEM SHALL let them confirm, reject (with a reason), adjust severity (1 to 10, with a note), or mark it resolved. | MUST |
| R4.4 | WHEN a Brigadista acts, THE SYSTEM SHALL store `validated_by`, `validated_at`, and the note, and SHALL recompute clusters. | MUST |
| R4.5 | THE SYSTEM SHALL show the Brigadista the AI rationale and observed signals next to the photo, and SHALL label every AI-generated text "AI-generated" in the UI. | MUST |
| R4.6 | A Brigadista SHALL NOT be able to act on reports outside their neighborhood. | MUST |

### R5. Spatial cluster alerts (500 m / 72 h)

**User story.** As a Brigadista or resident, I want to know when problems are concentrating in one area, because one blocked drain is a nuisance, but five in one street before a storm is an emergency.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R5.1 | THE SYSTEM SHALL form a cluster from verified hazards that are within [500] m of the cluster center and were created within the last [72] hours, with at least [3] reports from at least [2] distinct reporters. | MUST |
| R5.2 | THE CLUSTERING SHALL be deterministic geometry code (great-circle distance), independent of the AI model, and covered by unit tests with fixed fixtures. | MUST |
| R5.3 | WHEN a cluster is created or its membership changes, THE SYSTEM SHALL request an AI-written alert synthesis (headline, 2 to 3 sentence summary, risk window, 3 recommended actions) from Bedrock using only the cluster's structured data and the weather summary. | MUST |
| R5.4 | THE SYSTEM SHALL cache the synthesis and SHALL regenerate it only when the member set or the weather risk level changes, to limit cost. | MUST |
| R5.5 | THE SYSTEM SHALL display each active cluster on the map as a circle of the alert radius, show its member count, maximum severity, dominant category, and the **estimated residents within the alert radius** (section 5), and SHALL label the estimate as an estimate. | MUST |
| R5.6 | WHEN fewer than [3] qualifying reports remain (because of manual resolution, **verified mitigation (`resolved_verified`)**, rejection, or age), THE SYSTEM SHALL mark the cluster `expired`, store the reason (`aged_out`, `resolved`, `mitigated`), and remove it from the active view. | MUST |
| R5.7 | THE SYSTEM SHALL recompute clusters after any triage result, validator action, and on a scheduled keep-alive call, so that expiry happens even when nobody is using the app. | MUST |
| R5.8 | THE SYSTEM SHALL state in the UI that cluster alerts are community signals and not official warnings. | MUST |
| R5.9 | WHEN a cluster expires with reason `mitigated`, THE SYSTEM SHOULD keep showing it for [24] hours as "Alert cleared by verified mitigation" with the count of verified mitigations. | SHOULD |

### R6. Interactive map and live updates

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R6.1 | THE SYSTEM SHALL show verified and pending hazards on an interactive map as markers colored by severity band and shaped by category, with a legend that does not rely on color alone. | MUST |
| R6.2 | THE SYSTEM SHALL let anonymous visitors view the map, clusters, metrics, and cost view without signing in. Submitting and validating require sign-in. | MUST |
| R6.3 | WHILE the browser tab is visible, THE SYSTEM SHALL poll for changes incrementally (changes since the last cursor) every [15] s, and SHALL stop polling when the tab is hidden. | MUST |
| R6.4 | WHEN polling has run for [10] minutes without user input, THE SYSTEM SHALL pause it and show a "Resume live updates" control. This protects the free backend allowance (see R12). | MUST |
| R6.5 | THE SYSTEM SHALL provide a list view, called the **feed**, of the same data with identical filters, to support keyboard and screen-reader users and low-bandwidth use. The feed SHALL be sorted by priority score by default. | MUST |
| R6.6 | THE SYSTEM SHALL show map attribution as required by the tile and data providers. | MUST |
| R6.7 | THE SYSTEM SHALL remain usable if map tiles fail to load (list view and marker data still work). | SHOULD |
| R6.8 | THE SYSTEM SHALL show a "Recently mitigated" layer (hazards with status `resolved_verified` in the last [24] hours, with a check mark) that can be toggled, so that the community sees fixes as well as problems. | SHOULD |

### R7. Weather context and Pre-Emergency Mode

**User story.** As a Brigadista, I want to see what the weather will do in the next 48 hours next to the open hazards, so that I fix the right things first.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R7.1 | THE SYSTEM SHALL fetch a 48-hour hourly forecast for the selected neighborhood's center from the **Open-Meteo** public API, which needs no API key, using precipitation, precipitation probability, apparent temperature, and wind gusts. The request SHALL be made from the browser so that rate limits apply per visitor, not per server IP. | MUST |
| R7.2 | THE SYSTEM SHALL cache the forecast in the browser for [30] minutes, and SHALL show the last cached forecast with a "stale" label if the API is unreachable. | MUST |
| R7.3 | THE SYSTEM SHALL compute three risk levels (rain/flood, heat, wind), each `none`, `watch`, or `high`, with the thresholds in section 6. The computation SHALL be a pure function with unit tests. | MUST |
| R7.4 | WHEN any risk level is `watch` or `high`, THE SYSTEM SHALL turn on **Pre-Emergency Mode**: a banner stating the risk and time window, a weather strip on the map screen, and priority boosts as defined in R7.5. | MUST |
| R7.5 | WHILE Pre-Emergency Mode is on, THE SYSTEM SHALL add a weather boost (up to +2, capped at a priority score of 10) to hazards whose category matches the risk: rain risk boosts blocked storm drains, leaks, and infrastructure damage; heat risk boosts heat islands; wind risk boosts electrical hazards. THE AI severity SHALL remain unchanged. | MUST |
| R7.6 | THE SYSTEM SHALL provide a clearly labeled **Simulate storm** control for demos and testing that overrides the forecast with a fixed scenario. WHEN active, a persistent "Simulated forecast" badge SHALL be visible. | MUST |
| R7.7 | THE SYSTEM SHALL pass a compact, numeric weather summary to the cluster synthesis (R5.3). The server SHALL validate the range of every field and SHALL ignore anything else. | MUST |
| R7.8 | THE SYSTEM SHALL credit Open-Meteo (CC BY 4.0) in the UI and README, and SHALL state that forecasts are informational and not official warnings. | MUST |
| R7.9 | THE SYSTEM SHALL NOT use a paid or key-gated weather API. | MUST |
| R7.10 | WHEN the forecast contains heavy rain or extreme heat within the next 48 hours (thresholds in section 6), THE BANNER SHALL state the hazard type, the time window (start, end, and peak hour in the visitor's time zone), and the peak value (for example "Heavy rain Thu 14:00 to 20:00, up to 32 mm"). | MUST |
| R7.11 | WHILE Pre-Emergency Mode is on, THE MAP SHALL highlight **forecast-relevant hazards** (R7.5 mapping) with a ring or outline plus a "Relevant to forecast" label, and THE FEED SHALL show the same label, a count ("7 hazards relevant to heavy rain"), and a filter "Only forecast-relevant". Highlights SHALL NOT rely on color or animation alone and SHALL respect the reduced-motion setting. | MUST |
| R7.12 | WHEN a hazard is relevant to a risk at level `high`, THE HAZARD CARD SHALL show a call to action "Mitigate before <peak time>" that opens the mitigation flow (R17). A hazard that reaches `resolved_verified` SHALL lose the highlight immediately. | SHOULD |
| R7.13 | WHEN the app is offline, THE SYSTEM SHALL show the cached forecast with its age and the highlights that it implies, labeled "stale" after [30] minutes. | MUST |
| R7.14 | THE SYSTEM SHOULD record on each `resolved_verified` hazard whether it was resolved while a risk was at least `watch` (`resolved_in_pre_emergency`). Because the value comes from the client, it SHALL be labeled "self-reported weather context" wherever it is shown. | SHOULD |

### R8. Authentication, roles, and one-click demo

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R8.1 | THE SYSTEM SHALL use Amplify Auth with email and password for real users. | MUST |
| R8.2 | THE SYSTEM SHALL provide two prominent landing-page buttons, **Try as Citizen** and **Try as Brigadista**, each of which signs the visitor in to a pre-provisioned demo account in one click with no typing. | MUST |
| R8.3 | THE DEMO ACCOUNTS SHALL be limited: the demo Brigadista is scoped to the `demo` neighborhood only, demo citizen reports are flagged `is_demo`, and demo data is reset on a schedule. Their credentials SHALL NOT be shown in the UI and SHALL be stored as Amplify environment variables, not in source control. | MUST |
| R8.4 | THE SYSTEM SHALL determine the Brigadista role only from the `validators` table. It SHALL NOT trust any token claim or user-editable profile field for authorization. | MUST |
| R8.5 | THE SYSTEM SHALL let a signed-in user sign out and SHALL clear client-side session state. | MUST |
| R8.6 | THE SYSTEM SHALL provide a documented, scripted way for the maintainer to grant the Brigadista role to a real user (insert a row with the user's ID). | MUST |
| R8.7 | THE SYSTEM SHOULD offer account-free read access, so judges can see value before choosing a role. | SHOULD |
| R8.9 | THE **1-Click Demo Login** SHALL be the most prominent control on the landing page (above the fold at 320 px and at desktop widths) and SHALL also be reachable from a persistent header menu "Demo login" while the visitor is signed out. Each role button SHALL state in one line what the role can do ("Report hazards and claim mitigations", "Review the queue and confirm fixes"). Reaching a signed-in screen SHALL take one click and at most 3 seconds on a normal connection. | MUST |
| R8.10 | THE REPOSITORY SHALL provide a **demo scenario seed helper** run as `npm run seed:scenario -- --scenario <name> [--reset]` (local or against a deployed environment with maintainer credentials). Scenarios: `storm-prep` (an active cluster of drain and leak hazards plus a forecast-relevant backlog), `mitigation-race` (verified hazards with Before photos, one claim waiting for review, sample After photos available), `heat-wave` (heat-island hazards), and `empty` (clean state). | MUST |
| R8.11 | THE SYSTEM SHALL provide an in-app **Demo scenario panel**, visible only to the demo Brigadista, that can load a scenario, reset demo data, toggle "Simulate storm" (R7.6) and "Simulate offline" (R18.14), and jump to the Brigadista test route (queue, claim review, cluster). It SHALL call a server route that touches only rows with `is_demo = true` in the `demo` neighborhood and is rate limited to [6] calls per hour. | MUST |
| R8.12 | WHILE in demo mode, THE MITIGATION FLOW SHALL offer **sample After photos** (a mitigated case, a not-mitigated case, a different-scene case) as an alternative to the camera, so that a judge can test the comparison without leaving the screen. The comparison SHALL still call the real model and SHALL be labeled "Sample photo". | SHOULD |
| R8.13 | THE SCENARIO SEED SHALL be idempotent and deterministic: fixed IDs, timestamps relative to the current time, and a reset that removes only demo rows and the `demo/` object prefix. Running a scenario twice SHALL leave the same state. | MUST |

### R9. Data security, privacy, and abuse control

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R9.1 | EVERY table in the `public` schema SHALL have row-level security enabled, with one explicit policy per operation and role, and grants limited to what each role needs. `aws amplifygen3 db lint --fail-on error` SHALL pass. | MUST |
| R9.2 | THE PUBLIC data surface (anonymous role) SHALL expose hazard fields needed for the map but SHALL NOT expose the reporter's user ID, the S3 key, or any email address. | MUST |
| R9.3 | THE SYSTEM SHALL serve images through short-lived presigned URLs issued only after a row-visibility check as the calling user. Buckets SHALL block all public access. | MUST |
| R9.4 | THE SYSTEM SHALL write RLS tests that run as owner, as a second user, as a Brigadista of another neighborhood, and as anonymous, and SHALL include them in the test suite. | MUST |
| R9.5 | THE SYSTEM SHALL rate-limit report creation per user ([10] per day) and AI calls per user and globally (section 6). | MUST |
| R9.6 | THE SYSTEM SHALL delete demo images and demo rows on a [7]-day schedule, and SHALL provide a user-facing way to delete one's own report. | SHOULD |
| R9.7 | THE SYSTEM SHALL contain no secrets in the repository. `.secrets/`, `amplify.local.json`, and `.env*` SHALL be git-ignored. | MUST |
| R9.8 | THE SYSTEM SHALL publish a short privacy and responsible-AI note (what is collected, what the AI can get wrong, that it is not an emergency service). | MUST |

### R10. Impact metrics

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R10.1 | THE SYSTEM SHALL provide an **Impact** view showing: (a) verified hazards, (b) active neighborhood cluster alerts, (c) estimated residents within alert radius, (d) AI triage latency p50 and p95. | MUST |
| R10.2 | THE SYSTEM SHOULD also show resolved hazards and median time from report to validator action. | SHOULD |
| R10.3 | THE METRICS SHALL be computed in the database (functions callable by anonymous users) from the same tables the map uses, with the definitions in section 5, and SHALL not include `is_demo` rows unless the visitor toggles "Include demo data". | MUST |
| R10.4 | THE IMPACT view SHALL show, next to every metric, its definition and "last updated" time. | MUST |
| R10.5 | THE IMPACT view SHALL work with an empty database (zero state with an explanation). | MUST |
| R10.6 | THE IMPACT view SHALL also show the mitigation outcome metrics: (a) **verified mitigations** (count of `resolved_verified`, open period and all-time), (b) **median time from verification to verified mitigation**, (c) **mitigation comparison latency** p50 and p95, and, as SHOULD, (d) share of mitigations accepted automatically versus after Brigadista review, and (e) mitigations resolved during Pre-Emergency Mode (self-reported, R7.14). | MUST |
| R10.7 | WHEN the poller (R6.3) observes a hazard enter or leave `resolved_verified`, or a cluster change, THE SYSTEM SHALL re-fetch the impact metrics (debounced by [5] s), so that metrics update without a separate polling loop. While the Impact view is open and visible, the metrics SHALL also refresh every [60] s as a fallback. | MUST |

### R11. Cost transparency view

**User story.** As a judge, a funder, or another community group, I want to know exactly what it costs to run this, so that I can trust it is sustainable.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R11.1 | THE SYSTEM SHALL provide a **Costs** view that lists every AWS service used, its role, its free allowance or unit price (with source link and "checked on" date), and the estimated monthly cost for three scenarios: judging period, one-neighborhood pilot, and city-scale. | MUST |
| R11.2 | THE COSTS view SHALL show measured values where available: average input and output tokens per triage, cost per triage, average compressed image size, total bytes stored, number of AI calls this month, and Amplify allowance usage from the latest usage snapshot. | MUST |
| R11.3 | THE COSTS view SHALL show the effect of client-side compression (bytes saved and storage and transfer cost avoided). | SHOULD |
| R11.4 | THE COSTS view SHALL state which parts are covered by the Amplify Basic plan, which are billed separately (Bedrock, S3, CloudWatch Logs), and which part of the bill is not under a hard cap (Bedrock, S3). | MUST |
| R11.5 | THE COSTS view SHALL be generated from the same cost model constants that the tests verify, and the Markdown version in `docs/COSTS.md` SHALL be the source for the article section "what your app costs to run". | MUST |
| R11.6 | THE SYSTEM SHALL state every number's confidence: "measured", "estimated", or "quoted from the AWS page on <date>". | MUST |
| R11.7 | THE SYSTEM SHALL provide an **"Architecture & Free Tier Costs" modal** that opens from a header or footer control on every screen and from the URL `?modal=costs`. It SHALL have three tabs: **Architecture** (diagram of the services and data flow, with a text alternative), **Free tier** (Basic plan allowances with usage percentages from the latest snapshot, and what happens at each limit), and **Costs** (cost per triage, cost per mitigation comparison, per-report cost, the three scenarios, and measured values). | MUST |
| R11.8 | THE MODAL SHALL be accessible (focus trap, `Esc` to close, labelled dialog, focus returns to the opener) and SHALL load its content lazily so that it adds no network requests until opened. | MUST |
| R11.9 | THE MODAL SHOULD offer "Copy as Markdown" that exports the Costs tab in the form used by `docs/COSTS.md`, for the article section "what your app costs to run". The modal and the `/costs` page SHALL render from the same components and constants, and a test SHALL fail if their figures differ. | SHOULD |

### R12. Free-tier compliance and guardrails

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R12.1 | THE APP SHALL run on the Amplify **Basic** plan for the entire hackathon, including the judging period (through the week of February 22). THE MAINTAINER SHALL NOT upgrade the plan to hide usage problems. | MUST |
| R12.2 | THE APP SHALL stay within the Basic allowances (compute 5 vCPU-hours and 400 GB-hours, CDN 1 M requests, transfer 100 GB, backend 100 BCU-hours, database 1 GB per branch). THE DESIGN SHALL document an expected usage budget for each. | MUST |
| R12.3 | THE FRONTEND SHALL be served as static or client-rendered assets wherever possible, so that server compute is used only by the API route handlers. | MUST |
| R12.4 | THE SYSTEM SHALL cache: weather (R7.2), hazard list (HTTP and in-memory), presigned image URLs, cluster synthesis (R5.4), and static assets with long-lived immutable headers. | MUST |
| R12.5 | THE SYSTEM SHALL cap AI usage (section 6) and SHALL degrade to manual review when the cap is hit. | MUST |
| R12.6 | BECAUSE Basic pauses a backend after 7 days without use, and a request does not resume it, THE SYSTEM SHALL have a keep-alive job (GitHub Actions schedule) that calls a health endpoint that performs a trivial database query at least once every [24] hours, and SHALL have a documented manual resume (`aws amplifygen3 backend resume`) in the runbook. | MUST |
| R12.7 | THE SYSTEM SHALL keep CloudWatch Logs inside the 5 GB monthly free tier by sampling access logs and setting short retention. | MUST |
| R12.8 | THE MAINTAINER SHALL create an AWS Budgets alert (for example at USD 5, with notifications at 50%, 80%, 100%) before any Bedrock call is made. | MUST |
| R12.9 | THE SYSTEM SHALL NOT use services with an hourly or always-on charge (for example NAT gateways, provisioned throughput, OpenSearch, load balancers, Amazon Location Service after its trial). | MUST |
| R12.10 | THE MAINTAINER SHALL review the Amplify usage page at each milestone and record the percentages in `docs/evidence/usage/`. | SHOULD |

### R13. Reliability, error handling, accessibility, performance

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R13.1 | THE SYSTEM SHALL show a friendly error and a retry action for every failed network operation. THE SYSTEM SHALL map data API and route errors to user-facing messages and SHALL never show raw stack traces. | MUST |
| R13.2 | WHEN the backend returns 503 with a `Retry-After` header (database restart), THE SYSTEM SHALL retry according to that header. WHEN the backend is paused, THE SYSTEM SHALL show a "service resting" page that points to the status page. | MUST |
| R13.3 | THE SYSTEM SHALL provide `/api/health` (database, bucket reachability, build version) and a public `/status` page. | MUST |
| R13.4 | THE UI SHALL be responsive from 320 px width, mobile-first, and meet WCAG 2.2 AA for contrast, focus visibility, labels, and keyboard operation on the core flows. | MUST |
| R13.5 | THE FIRST view SHALL reach Largest Contentful Paint under [2.5] s on a simulated mid-range phone over a "Fast 4G" profile, with a first-load JavaScript budget of at most [250] KB gzip excluding map tiles. | SHOULD |
| R13.6 | THE SYSTEM SHALL be internationalized with English and Spanish strings, selectable at runtime and remembered. | SHOULD |
| R13.7 | THE SYSTEM SHALL emit structured logs (request ID, route, outcome, latency) and no personal data. | MUST |
| R13.8 | THE SYSTEM COULD be installable as a PWA (manifest, install prompt). Caching the app shell for offline cold start is covered separately by R18.12. | COULD |

### R14. Data quality and seed data

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R14.1 | THE REPOSITORY SHALL include a seed script that creates the `demo` neighborhood, demo accounts, and at least [30] clearly flagged demo reports across all categories, including at least one active cluster, plus the scenario variants in R8.10. | MUST |
| R14.2 | EVERY demo image SHALL be owned by the maintainer or be CC0 or public domain, and SHALL be listed with its license in `docs/image-credits.md`. | MUST |
| R14.3 | THE UI SHALL mark demo data with a visible "Demo data" badge. | MUST |
| R14.4 | THE SYSTEM SHALL include a labeled **evaluation set** of at least [30] images (valid and invalid) used to compare candidate Bedrock models on accuracy, latency, and cost, with results recorded in `docs/evaluation/`. | SHOULD |
| R14.5 | THE REPOSITORY SHALL include a labeled **mitigation evaluation set** of at least [12] Before/After pairs covering: clearly mitigated, partly mitigated, not mitigated, different scene, identical image, poor quality, and an After photo that contains injected text. It SHALL be used to tune the thresholds in section 6 and to compare candidate models for the comparison call, with results in `docs/evaluation/`. | MUST |

### R15. Submission readiness (hackathon)

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R15.1 | THE MAINTAINER SHALL install the Amplify skill with `aws agent-toolkit add-skill --skill-name aws-amplify` (command from the Amplify docs page "Deploy with AI coding agents") and capture the output. | MUST |
| R15.2 | THE MAINTAINER SHALL capture proof that the skill was **used**: a Kiro or agent session transcript or screenshots showing the agent running `aws amplifygen3` commands (create, deploy, backend add, migration create) under the skill, with timestamps, stored under `docs/evidence/agent-toolkit/` and summarized in `docs/AGENT_TOOLKIT_PROOF.md`. | MUST |
| R15.3 | THE APP SHALL be deployed with `aws amplifygen3 deploy --env production` (after explicit maintainer approval), and the Amplify console SHALL show the Basic plan. | MUST |
| R15.4 | THE LIVE URL SHALL be verified from a logged-out incognito window, a mobile network, and a second device, and re-verified on the day before submission and after every deployment during judging. | MUST |
| R15.5 | THE GITHUB REPO SHALL be public and contain code, `README.md` (what it is, live URL, screenshots, architecture, how to run locally, how to deploy, tests, costs, Agent Toolkit proof, credits, license), `.kiro/` specs and steering, and a commit history that shows incremental work. | MUST |
| R15.6 | THE DEMO VIDEO SHALL be at most 2:45 (limit is under 3:00), open with the problem, show the live app (not mockups), show both roles, a photo upload with AI triage, a cluster alert, Pre-Emergency Mode, and the cost view, and be uploaded with captions. | MUST |
| R15.7 | THE ARTICLE SHALL be at least 500 words (target 900 to 1,200) and SHALL contain: (1) build overview, (2) the problem and why it matters, (3) an honest "aha" moment, (4) a tip or community resource that helped, (5) what was learned and what would be done differently, (6) what the app costs to run, using measured numbers. | MUST |
| R15.8 | THE BUILDER CENTER PROJECT SHALL carry exactly one category tag: `#social-good`. | MUST |
| R15.9 | THE WORK SHALL be original and unpublished before the hackathon, and every third-party asset and library SHALL be credited. | MUST |
| R15.10 | THE ENTRANT SHALL confirm eligibility (18 or older, builder.aws.com profile, eligible country) in task 0.1. | MUST |
| R15.11 | THE MAINTAINER SHALL keep the app live and stable after submission (Gate 1 week of Jan 18, Gate 2 week of Jan 25, finalist revisions week of Feb 1, Gate 3 week of Feb 8, winners week of Feb 22). | MUST |
| R15.12 | THE ENTRANT SHALL join the hackathon on Builder Center (**+ Join**, needs a Builder ID) and start the project, which unlocks the project form. | MUST |
| R15.13 | BECAUSE publishing is submitting and a draft that is still unpublished at the end date cannot be published or win, THE ENTRANT SHALL **publish a first version of the project as soon as there is a live URL** (target: M1) and keep editing it until the end date. The project form limits are: title up to 255 characters, description up to 512 characters, a rich-text body, repository and live-demo links, a cover image, and up to five tags (one of them the category tag). | MUST |

### R16. Spec-driven development with Kiro

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R16.1 | THE REPOSITORY SHALL keep `requirements.md`, `design.md`, and `tasks.md` under `.kiro/specs/ecocentinela/` and SHALL update them when decisions change. | MUST |
| R16.2 | THE STEERING file `.kiro/steering/amplify-free-tier.md` SHALL be loaded for every Kiro session (always-included) so that agents follow the free-tier and Amplify-generation rules. | MUST |
| R16.3 | EACH task in `tasks.md` SHALL cite the requirement IDs it satisfies and SHALL have a verification step. | MUST |
| R16.4 | THE ARTICLE SHALL describe how the spec-driven workflow changed the build (a candidate for the "aha" moment). | SHOULD |

### R17. Before/After multimodal mitigation verification (E1)

**User story.** As a resident or a Brigadista who cleared a blocked drain or repaired a leak, I want to prove the fix with one photo, so that the map, the alerts, and the impact numbers show what actually changed. As a Brigadista, I want the model to compare Before and After for me, so that I only inspect the doubtful cases.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R17.1 | WHEN a signed-in user (citizen or Brigadista) opens a hazard whose status is `ai_verified` or `validator_confirmed`, THE SYSTEM SHALL offer **"I mitigated this"**. THE SYSTEM SHALL NOT offer it for any other status. | MUST |
| R17.2 | THE MITIGATION FLOW SHALL show the Before photo, let the claimant take or choose exactly one After photo, compress it with the R2 pipeline (same limits, EXIF removed), show Before and After side by side, accept an optional note of at most [300] characters, and capture the device location if the user allows it. | MUST |
| R17.3 | THE SYSTEM SHALL store the After photo in the private bucket under a separate prefix (`mitigations/`) and SHALL create a **mitigation claim** record with its own status. A user SHALL have at most one open claim per hazard and at most [5] claims per day. The hazard SHALL still be in a claimable status when the claim is created and when it is verified. | MUST |
| R17.4 | WHEN the After photo is uploaded, THE SYSTEM SHALL call a Bedrock multimodal model from server code with the Before image and the After image and SHALL receive a structured result containing: `same_scene` and `same_scene_confidence`, `is_mitigated` and `confidence`, `changes_observed` (list), `remaining_risks` (list), `residual_severity` (0 to 10, 0 means none), `safety_flags`, and `needs_human_review`. The output SHALL be schema-validated with one retry, as in R3.3. | MUST |
| R17.5 | THE SYSTEM SHALL decide the outcome with **deterministic rules**, not with model text. A claim is **accepted automatically** only when all of these hold: `same_scene_confidence >= [0.7]`, `is_mitigated = true`, `confidence >= [0.8]`, `residual_severity <= [2]`, no blocking safety flag, the integrity checks in R17.6 pass, and the hazard is not safety-critical (R17.9) or the claimant is a Brigadista. An accepted claim sets the hazard status to **`resolved_verified`**. | MUST |
| R17.6 | THE SYSTEM SHALL run integrity checks before accepting a claim: the After image hash differs from the Before image hash and from any earlier After image of the same hazard; the After photo was uploaded after the hazard was created; if an After location was captured it lies within [75] m of the hazard (otherwise the claim goes to review with flag `location_mismatch`). The device location is self-reported and SHALL be treated as a hint, not as proof. | MUST |
| R17.7 | IF the model reports `same_scene` with confidence at or above [0.7] and `is_mitigated = false` with confidence at or above [0.8], THEN THE SYSTEM SHALL set the claim to `ai_not_mitigated`, leave the hazard unchanged, and show the claimant the remaining risks in plain language and the option to submit another After photo. | MUST |
| R17.8 | IF the outcome is uncertain (any threshold missed), a safety flag or integrity flag is present, the AI cap is reached, or the model is unavailable, THEN THE SYSTEM SHALL set the claim to `needs_review` and SHALL show it in the Brigadista queue with Before and After side by side, the AI findings, and the actions **accept** (hazard becomes `resolved_verified`), **reject**, and **reopen**. | MUST |
| R17.9 | FOR safety-critical hazards (category `electrical_hazard`, or a `structural_collapse_risk` or `live_wire` flag), THE SYSTEM SHALL NOT resolve the hazard from a citizen claim without Brigadista confirmation. The UI SHALL say: "Do not try to repair electrical equipment or damaged structures. Report only after the utility or a qualified person has fixed it." | MUST |
| R17.10 | WHEN a hazard becomes `resolved_verified`, THE SYSTEM SHALL record `resolved_verified_at` and the accepted claim, remove the hazard from the open layers, show it in the "Recently mitigated" layer (R6.8), recompute clusters (R5.6), and update the impact metrics (R10.6, R10.7). | MUST |
| R17.11 | THE SYSTEM SHALL record the model ID, token counts, and latency of every comparison, and SHALL count each comparison against the AI caps in section 6. | MUST |
| R17.12 | THE SYSTEM SHALL treat both images and the note as untrusted input (R3.7). Text inside an image that tries to give instructions SHALL be flagged `possible_injection` and SHALL force `needs_review`. | MUST |
| R17.13 | THE SYSTEM SHALL let a Brigadista reopen a `resolved_verified` hazard with a reason. The hazard returns to `validator_confirmed`, and the earlier claim keeps an audit entry. | SHOULD |
| R17.14 | THE SYSTEM SHALL show the Before and After photos side by side (or with a slider) with the AI findings labeled "AI-generated", the confidence as a number and as a word (low, medium, high), and the outcome in plain language. | SHOULD |
| R17.15 | AFTER photos of **pending** claims SHALL be visible only to the claimant and to validators of the neighborhood. After photos of **accepted** claims MAY be shown publicly with the hazard. | MUST |
| R17.16 | WHEN the claim comes from the offline outbox (R18.16), THE SYSTEM SHALL re-check that the hazard is still claimable at sync time and SHALL fail the item with reason `hazard_not_open` if it is not. | MUST |

### R18. Offline report queue (E3)

**User story.** As a citizen in a neighborhood with unstable mobile coverage, I want to take the photo and file the report on the spot, even when the network drops, and trust that it will be sent when the signal returns.

| ID | Acceptance criterion | Priority |
| --- | --- | --- |
| R18.1 | THE SYSTEM SHALL persist unsent reports and mitigation claims in an **IndexedDB outbox** on the device. Each item holds the form data, the compressed image as a Blob, a client-generated UUID (`client_id`), the owner's user ID, a state, an attempt counter, and timestamps. `localStorage` MAY hold only small non-sensitive flags (language, last successful sync time). Images SHALL NOT be stored in `localStorage`. | MUST |
| R18.2 | THE SYSTEM SHALL detect connectivity by combining `navigator.onLine`, the `online` and `offline` events, and an **active reachability probe** (a `HEAD` request to a small static asset) because `navigator.onLine` can report true without internet access. The probe SHALL run only while the outbox is not empty or after a failed request. The UI SHALL show a status indicator: Online, Offline, Syncing, or Sync paused. | MUST |
| R18.3 | WHEN the user submits a report or claim while offline, or when a network error interrupts the send, THE SYSTEM SHALL save it to the outbox instead of failing, SHALL confirm "Saved on this device. It will be sent when you are back online.", and SHALL show its position in the queue. | MUST |
| R18.4 | WHEN connectivity returns and the user's session is valid, THE SYSTEM SHALL sync the outbox automatically in FIFO order, one item at a time, through these steps: create the record, upload the image to S3, request triage or verification. It SHALL persist the completed step after each success so that an interrupted sync resumes at the next step. | MUST |
| R18.5 | THE SYSTEM SHALL make sync **idempotent**: the server SHALL enforce a unique `(owner_id, client_id)` pair so that a retry, a double tab, or a repeated sync never creates a duplicate report or claim. A repeated request with the same `client_id` SHALL return the existing record. | MUST |
| R18.6 | FOR transient errors (network failure, 5xx, 429, 503), THE SYSTEM SHALL retry with exponential backoff and jitter from [5] s up to [300] s, for at most [8] attempts, then mark the item `failed` with Retry and Delete actions. FOR permanent errors (validation, daily limit, forbidden, hazard not open), THE SYSTEM SHALL NOT retry and SHALL mark the item `failed` with a human-readable reason. | MUST |
| R18.7 | WHILE offline, THE SYSTEM SHALL still allow: taking and compressing a photo, using device GPS, choosing a category, writing a note, browsing the last loaded hazards and the cached forecast (R7.13), and viewing the outbox. The pin-on-map step MAY be unavailable when tiles are not cached, so the form SHALL fall back to GPS or the last known position and a neighborhood chosen from a cached list. | MUST |
| R18.8 | THE SYSTEM SHALL list queued items in "My reports" with a state badge ("Waiting for connection", "Sending", "Failed") and SHALL draw them on the map as local-only markers with a dashed outline. They SHALL NOT be visible to other users before sync. | MUST |
| R18.9 | THE OUTBOX SHALL hold at most [20] items and [25] MB. WHEN a limit would be exceeded, THE SYSTEM SHALL refuse the new item with an explanation. THE SYSTEM SHALL request persistent storage (`navigator.storage.persist()`) and SHALL warn once if it is not granted. | MUST |
| R18.10 | THE OUTBOX SHALL be bound to the user who created the item. WHEN the session expires while offline, THE SYSTEM SHALL pause sync and show "Sign in to send your saved reports". On sign-out, THE SYSTEM SHALL warn if items are pending and, if the user confirms, SHALL delete the outbox. A different user signing in on the same device SHALL NOT see or send another user's items. | MUST |
| R18.11 | THE SYSTEM SHALL start a sync on: the `online` event, the tab becoming visible, app start, and a manual **Sync now** button. WHERE the Background Sync API exists, THE SYSTEM MAY use it as a progressive enhancement. | MUST |
| R18.12 | THE SYSTEM SHOULD register a minimal service worker that precaches the app shell, the report form, the offline page, and the language catalogs, so that the report form opens on a cold start without network. | SHOULD |
| R18.13 | THE OUTBOX SHALL cost nothing while idle: no probe when the outbox is empty, probe interval with backoff (not more often than once every [15] s), and no sync attempts while the tab is hidden unless the Background Sync API fires. | MUST |
| R18.14 | THE DEMO MODE SHALL include a labeled **Simulate offline** switch that forces the offline state in the app (not at the operating-system level) so that the flow can be shown in the video and tested end to end. A visible badge "Simulated offline" SHALL remain while it is on. | MUST |
| R18.15 | AFTER a late sync, THE SYSTEM SHOULD notify the user in the app (toast and "My reports") with the triage result, and SHALL show the time the photo was captured (`client_captured_at`). Clustering and the 72-hour window use the server `created_at`. | SHOULD |
| R18.16 | THE SAME OUTBOX SHALL carry mitigation claims (type `mitigation`) with their After image, following R18.1 to R18.15 and R17.16. | MUST |

---

## 5. Impact metrics: precise definitions

These definitions are implemented as database functions and displayed on the Impact view (R10). Changing a definition requires updating this section.

| Metric | Definition | Notes |
| --- | --- | --- |
| **Verified hazards** | Count of `hazard_reports` with `status IN ('ai_verified','validator_confirmed')`, excluding `resolved`, `resolved_verified`, `rejected`, `withdrawn`, and (by default) `is_demo`. Also report a cumulative count that includes resolved and `resolved_verified`. | Two numbers: "open" and "all-time". |
| **Active neighborhood cluster alerts** | Count of `clusters` with `status = 'active'`. | A cluster is active while it satisfies R5.1 and R5.6. |
| **Estimated residents within alert radius** | For each active cluster: `round(pi * r^2 * density)`, where `r` is the alert radius in km (default 0.5) and `density` is the neighborhood's residents per km². The total is the sum over active clusters whose centers are at least `r` apart. Closer clusters are merged first. | An **estimate**. Density comes from `neighborhoods.population_density_per_km2`, with a `density_source` text field. Seeded demo density is illustrative and must be labeled as such. |
| **AI triage latency** | p50 and p95 of `ai_latency_ms` (Bedrock call) over the last 7 days. Also show end-to-end latency (client submit to result) as p50 and p95, collected from client telemetry stored with the report. | Targets: Bedrock p50 at most 4 s, p95 at most 8 s. These are hypotheses to be validated in M4. |
| Resolved hazards (SHOULD) | Count with `status IN ('resolved','resolved_verified')`. | |
| Time to validator action (SHOULD) | Median of `validated_at - created_at`. | |
| **Verified mitigations** (R10.6) | Count of `hazard_reports` with `status = 'resolved_verified'` in the period (default: last 30 days) and all-time. Demo rows excluded by default. | Counts only fixes accepted by the rules in R17.5 or by a Brigadista. |
| **Time to verified mitigation** (R10.6) | Median of `resolved_verified_at - verified_at`, where `verified_at` is the time the hazard first reached `ai_verified` or `validator_confirmed`. | Needs a `verified_at` column. |
| **Mitigation comparison latency** (R10.6) | p50 and p95 of `ai_latency_ms` on `mitigation_claims` over the last 7 days. | Two-image calls are expected to be slower than triage. |
| Auto-accepted share (SHOULD) | Accepted claims with `reviewed_by IS NULL` divided by all accepted claims. | Shows how much human time the comparison saves. |
| Mitigated during Pre-Emergency Mode (SHOULD) | Count of `resolved_verified` hazards with `resolved_in_pre_emergency = true`. | Self-reported weather context (R7.14). |

Responsible-reporting rule: the article and video SHALL state whether numbers come from demo data or real use. No number is presented as real-world impact unless it comes from non-demo rows.

---

## 6. Configuration defaults (tunable constants)

All constants live in one typed module (`lib/config.ts`) and are referenced by tests. Values below are initial and are to be validated.

| Constant | Default | Used by |
| --- | --- | --- |
| `CLUSTER_RADIUS_M` | 500 | R5 |
| `CLUSTER_WINDOW_H` | 72 | R5 |
| `CLUSTER_MIN_REPORTS` | 3 | R5 |
| `CLUSTER_MIN_REPORTERS` | 2 | R5 |
| `AI_CONFIDENCE_VERIFY` | 0.6 | R3 |
| `AI_MAX_OUTPUT_TOKENS` | 600 | R3 |
| `IMAGE_MAX_SIDE_PX` | 1280 | R2 |
| `IMAGE_TARGET_BYTES` | 300 KB | R2 |
| `IMAGE_HARD_MAX_BYTES` | 1 MB | R2 |
| `REPORTS_PER_USER_PER_DAY` | 10 | R9 |
| `AI_CALLS_PER_USER_PER_DAY` | 10 | R3, R12 |
| `AI_CALLS_GLOBAL_PER_DAY` | 300 | R3, R12 |
| `POLL_INTERVAL_S` | 15 | R6 |
| `POLL_MAX_IDLE_MIN` | 10 | R6 |
| `WEATHER_CACHE_MIN` | 30 | R7 |
| Rain risk `watch` | at least 10 mm in 24 h, or probability at least 60% with at least 5 mm in 48 h | R7 |
| Rain risk `high` | at least 25 mm in 24 h, or at least 50 mm in 48 h | R7 |
| Heat risk `watch` / `high` | apparent temperature maximum at least 32 °C / at least 36 °C | R7 |
| Wind risk `watch` / `high` | gusts at least 50 km/h / at least 70 km/h | R7 |
| Weather boost | +2 for matching category at `high`, +1 at `watch` | R7 |
| `KEEPALIVE_INTERVAL_H` | 12 | R12 |
| `MITIGATION_SAME_SCENE_MIN` | 0.7 | R17 |
| `MITIGATION_CONFIDENCE_MIN` | 0.8 | R17 |
| `MITIGATION_RESIDUAL_SEVERITY_MAX` | 2 | R17 |
| `MITIGATION_MAX_DISTANCE_M` | 75 | R17 |
| `MITIGATION_CLAIMS_PER_USER_PER_DAY` | 5 | R17 |
| `MITIGATION_NOTE_MAX_CHARS` | 300 | R17 |
| `RECENTLY_MITIGATED_HOURS` | 24 | R6, R17 |
| `OUTBOX_MAX_ITEMS` | 20 | R18 |
| `OUTBOX_MAX_BYTES` | 25 MB | R18 |
| `OUTBOX_MAX_ATTEMPTS` | 8 | R18 |
| `OUTBOX_BACKOFF_MIN_S` / `OUTBOX_BACKOFF_MAX_S` | 5 / 300 | R18 |
| `OUTBOX_PROBE_MIN_INTERVAL_S` | 15 | R18 |
| `DEMO_SCENARIO_CALLS_PER_HOUR` | 6 | R8 |
| `IMPACT_REFRESH_DEBOUNCE_S` / `IMPACT_REFRESH_FALLBACK_S` | 5 / 60 | R10 |

The AI caps (`AI_CALLS_PER_USER_PER_DAY`, `AI_CALLS_GLOBAL_PER_DAY`) count triage calls, cluster syntheses, and mitigation comparisons together.

The thresholds are engineering defaults, not meteorological standards. They SHALL be documented as such, and the Pre-Emergency banner SHALL say it is informational.

---

## 7. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Availability | Public URL reachable during judging. Keep-alive and health checks in place (R12.6, R13.3). |
| Performance | Triage p50 at most 4 s and p95 at most 8 s for the Bedrock call. Map first load per R13.5. |
| Cost | Zero Amplify charges. Total variable AWS cost during the hackathon under USD 5, with a Budgets alarm (R12.8). |
| Security | Least privilege, RLS everywhere, presigned URLs, no secrets in code, untrusted-input handling for AI (R3.7, R9). |
| Accessibility | WCAG 2.2 AA on core flows (R13.4). |
| Portability | Another person can run the app locally using only the README (R15.5). |
| Maintainability | Pure logic (geometry, clustering, weather risk, cost model, schemas) isolated in `lib/` with unit tests. |
| Observability | Structured logs, health endpoint, usage snapshots (R13.3, R13.7, R12.10). |
| Licensing | Open-source license chosen by the maintainer (proposal: MIT). Third-party credits listed. |

---

## 8. Assumptions, risks, and open questions

### 8.1 Assumptions

1. The maintainer has, or can create, an AWS account in one of the nine Regions that support the new Amplify and a Bedrock model with image input.
2. Node.js 22.12 or later, npm 10 or later, AWS CLI v2 with the `amplifygen3` subcommand, and Docker Desktop (or Finch) are available on the development machine. At the time of writing, Node 24 and npm 11 are installed, while the AWS CLI is not installed and must be added in M0.
3. The Open-Meteo free API remains available without a key for non-commercial use (fewer than 10,000 calls a day).
4. OpenStreetMap standard tiles are acceptable for a low-traffic demo with attribution. A tile provider switch is a one-line config change.
5. The AWS pricing and plan numbers quoted in this repository were captured on 2026-12-07 and must be re-checked in M7.

### 8.2 Risks

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| K-1 | Basic backend is paused after 7 days idle and does not self-resume | High | App breaks during judging | Keep-alive (R12.6), runbook, check at each judging gate |
| K-2 | Basic CDN or compute allowance exhausted, site stops serving | Medium | App down | Static-first frontend, caching, bot-light design, usage review, AI caps |
| K-3 | Basic backend BCU-hours consumed by polling | Medium | Backend paused | Visibility-aware polling, 10-minute idle stop, incremental queries (R6) |
| K-4 | Bedrock cost surprise (no hard cap) | Low | Small bill | Budgets alert, daily caps, pinned model, token limits |
| K-5 | AI mislabels a hazard or misses a danger | Medium | User harm or loss of trust | Human review path, deterministic urgency, safety flags, disclaimers, evaluation set |
| K-6 | Prompt injection through photo text or description | Medium | Misleading output | Untrusted-input rule, schema validation, no executable output (R3.7) |
| K-7 | Public demo accounts abused | Medium | Defacement | Neighborhood-scoped validator, demo flags, resets, rate limits |
| K-8 | Open-Meteo outage or rate limit | Low | No weather | Cache, stale label, simulate mode |
| K-9 | The new Amplify has few community examples | High | Slower build | Use the Agent Toolkit skill and official docs, spike early in M1 and M2 |
| K-10 | Private or access-controlled deployment URL | Medium | Judges cannot open the app | Verify access control for the production environment in incognito (task 1.7) |
| K-11 | Holiday period reduces working days | High | Schedule slip | Three-day buffer after the 2026-12-17 re-plan, MUST/SHOULD/COULD split, stretch list and checkpoints in `tasks.md`, project published early (task 1.10), freeze on January 6 |
| K-12 | Server request time limits shorter than triage plus clustering | Low | Timeouts | Split into separate calls (R1.4 flow), measure in M4 |
| K-13 | A user submits a staged or unrelated After photo to clear a hazard | Medium | False "resolved" status, damaged trust | Same-scene check, hash and timing checks, location hint, deterministic thresholds, safety-critical categories need a Brigadista, per-user claim cap, Brigadista reopen (R17.5 to R17.9, R17.13) |
| K-14 | The model cannot reliably compare two images (misses subtle changes) | Medium | Wrong auto-accept or too many reviews | Conservative thresholds, evaluation pairs (R14.5), `needs_review` as the default for doubt, measure the auto-accepted share |
| K-15 | Two-image calls cost more and are slower than triage | Medium | AI caps reached earlier | Budget in the cost model, shared daily caps, After image at the same compression limits, Brigadista review as fallback |
| K-16 | Offline outbox loses data (browser storage eviction on iOS or low storage, user clears data) | Medium | Lost report | Request persistent storage, warn when not granted, cap the queue, show pending count, tell the user to keep the tab open on iOS, test on a real iPhone |
| K-17 | Offline sync creates duplicates or sends one user's items as another | Low | Data integrity | Client UUID with unique `(owner_id, client_id)`, items bound to user ID, tests for double sync and user switching (R18.5, R18.10) |
| K-18 | Reachability probe or retries consume the free CDN allowance | Low | Allowance use | Probe only when the outbox is non-empty, backoff, tiny static asset, measured in 7.6 |
| K-19 | Demo scenario route abused to wipe or spam data | Medium | Demo defaced | Restrict to the demo Brigadista, `is_demo` rows only, rate limit, fixed scenario list, no free-form input (R8.11) |

### 8.3 Open questions (resolve by the milestone shown)

| ID | Question | Resolve in |
| --- | --- | --- |
| Q-1 | Is Gen 3 the expected stack, or is Gen 2 also acceptable? (D-1) | 0.3 |
| Q-2 | Does email verification require configuring an email server? If so, disable verification for the MVP and document it. | 2.2 |
| Q-3 | How does a server-side route hand a signed-in session to the browser for the one-click demo? | 2.6 |
| Q-4 | Which Bedrock model gives the best accuracy, latency, and cost in the chosen Region (candidate: Amazon Nova Lite, also Nova 2 Lite and one Anthropic model)? | 4.3 |
| Q-5 | What is the maximum request duration of server code on Amplify, and does the Basic plan change it? | 4.2 |
| Q-6 | Which license for the repository? **Closed 2026-12-08: MIT, holder Vicente G. Guzmán Lucio** (see `docs/evidence/eligibility.md`). | 0.1 |
| Q-7 | Which real neighborhood (if any) will be used for the demo, and where does a defensible population density figure come from? | 5.1 |
| Q-8 | Does the pinned model accept two images in one Converse request, and what is the token cost of two 1280 px images? | 5.10 |
| Q-9 | How reliable is IndexedDB persistence on iOS Safari (eviction, private mode), and does `navigator.storage.persist()` help? | 3.13 |
| Q-10 | Which static asset is best for the reachability probe so that it is cached by neither the browser nor the service worker but stays cheap? | 3.11 |
