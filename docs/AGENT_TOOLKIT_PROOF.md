# Agent Toolkit proof: Amplify skill installed and used

Hackathon requirement H-1: proof that the **Amplify skill** was installed in the **AWS Agent Toolkit** and used to build the app. This file is the index of that proof. Raw outputs and screenshots live in `docs/evidence/agent-toolkit/`.

Status: **installation proven 2026-12-08** (tasks 0.7 and 0.8). Evidence of use is added from M1 and completed in task 9.1.

## 1. Installation

| Item | Value |
| --- | --- |
| Skill name | `aws-amplify` |
| Skill version | v3 |
| Agent | Kiro (installed globally in `~/.kiro/skills/aws-amplify/`) |
| Install command | `aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro` |
| AWS CLI version | 2.43.3 (Agent Toolkit commands need 2.35.0 or later) |
| Source docs | [Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html), [Agent Toolkit: AWS CLI](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/aws-cli.html) |
| Evidence | `evidence/agent-toolkit/00-toolchain.txt`, `evidence/agent-toolkit/01-install.txt` |
| Screenshot of the skill loaded in Kiro | `evidence/agent-toolkit/01b-skill-in-kiro.png` (2026-12-08: the agent lists `aws-amplify` as its available skill) |
| Screenshot of the project steering loaded | `evidence/agent-toolkit/02-steering-check.png` (2026-12-08: in a new session the agent answers that the project uses Amplify Gen 3, `aws amplifygen3`, and not Gen 2) |

What the skill is: a set of Markdown instructions (`SKILL.md` and about 100 reference files) that teach the agent the `aws amplifygen3` CLI (Amplify Gen 3), including its guardrails. For example, it requires the user's explicit approval before a production deploy or a delete. It also says Gen 3 is the default for new apps.

## 2. Evidence of use

Each row links a real agent action under the skill to its saved output. Add rows as the build progresses (target: at least five by the end of M2).

| # | Date | Action | Command run by the agent | Evidence |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-17 | Create the app | `aws amplifygen3 create --name ecocentinela` | `evidence/agent-toolkit/03-create.txt` |
| 2 | 2026-12-17 | First deploy to `preview` | `aws amplifygen3 deploy --logs` | `evidence/agent-toolkit/04-first-deploy.txt` |
| 3 | `TODO` | Add the backend and run it locally | `aws amplifygen3 local backend add`, `local run` | `TODO` (task 2.1) |
| 4 | `TODO` | Create a migration | `aws amplifygen3 local migration create --description ...` | `TODO` (task 2.3) |
| 5 | 2026-12-17 | Connect S3 and Bedrock | `aws amplifygen3 integration connect s3 ...`, `integration connect bedrock ...`, `var download` | `evidence/agent-toolkit/05-integrations.txt` |
| 6 | `TODO` | Lint the database policies | `aws amplifygen3 db lint --env preview --fail-on error` | `TODO` (task 2.8) |

## 3. What the skill changed in the project

Recorded as we go (useful for the article section "what I learned"):

- 2026-12-08: the skill's reference `backend-available.md` confirmed what the spec assumed (no managed realtime, no scheduled jobs in the backend, polling and an external scheduler instead) and added three facts now reflected in the specs: Next.js must be 15.5.15 or later (or 16.x), newer `create-next-app` turns on Partial Prerendering which adds per-request server compute (remove the `cacheComponents` and `partialPrefetching` lines the template writes into `next.config.ts`), and secrets are set with `var set <NAME> --secret`.

## 4. What needed human help

`TODO` (fill in during the build, honestly).
