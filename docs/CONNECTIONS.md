# Connection setup and component inventory

**Purpose:** Know exactly what your AI needs, what is already implemented, and what remains to connect, before starting work. The v0.3.1 public template remains the baseline; this is its v0.3.2 private candidate, not an export of another operator's real accounts. No third-party accounts, paid plans, employer feeds, analytics tracking, social channels, domains or scheduled jobs are connected by downloading this repo.

**Start small:** the local board needs Node.js 22+, files and a terminal. It does not need ChatGPT, a database service, any API key, MCP, an AI subscription, an add-on, social publishing or hosting. Optional AI helps research and maintain the board; it is not a runtime dependency. Every live connection is a separate setup/test and owner decision.

## Map: which parts talk to which?

```mermaid
flowchart LR
  A[Owner / AI agent] --> B[Browser / approved source access]
  B --> C[Review and normalize job observations]
  G[Optional private Google Sheets] -. export reviewed rows .-> C
  C --> D[Reviewed JSON files / local adapter]
  D --> E[Atomic local catalog + before-image]
  E --> F[Read-only jobs website]
  S[Optional single scheduler] --> D
  S --> R[Private report and receipts]
  E --> R
  F -. separately built, approved tracking .-> U[Optional Umami analytics]
  U -. verified aggregate export .-> R
  R --> M[Human-reviewed caption / media draft]
  M -. exact approved destination .-> P[Optional Upload-Post or native social tool]
  E --> K[Private backup / isolated restore]
```

The solid local data path exists in this repository after configuration. Dashed provider paths are integration contracts/examples, **not prebuilt adapters or live connections**. AI agent, web search, browser and human review are external to the Node runtime. The website is localhost by default; hosted persistent storage and HTTPS require separate setup.

## Step 1 — Choose the operating profile

Use [the machine-readable inventory](../config/connections.example.json) as your Project Requirements Card. Copy it to `config/connections.local.json` (ignored by Git). Each part lists why, profile requirements, what is bundled, example provider, scope, estimated cost, verification test, fallback and a separate actual owner/target/access/version/evidence record. Never copy real credentials or private evidence into this public file. `npm run connections:check -- demo` reads the local inventory if present, otherwise the blank example. Choose one additional profile at a time:

| Profile | What it means |
|---|---|
| `demo` | Local fictional board; Node/files/catalog/browser only. |
| `ai-assisted` | The board plus AI-assisted source discovery/verification and owner review. |
| `scheduled` | AI-assisted inputs plus an explicit scheduler, backup/restore and monitoring. The local refresh/report commands exist; AI discovery remains an independently configured job. |
| `hosted` | Real reviewed sources, persistent hosting/HTTPS, backup and visitor-path QA. |
| `hot-jobs` | Hosted board, privacy-reviewed telemetry and a verified completed-day aggregate export. |
| `social-publish` | Hosted board and reviewed draft/media/destination route with explicit publishing approval; ranked content additionally requires `hot-jobs`. |

The check only validates inventory completeness and recorded evidence. A recorded VERIFIED is a claim, not proof from the script. Missing required items = HOLD. To mark a connection VERIFIED, independently perform the actual test, name the authorized owner, target, plan, scope, source version and tested date, and keep a local sanitized receipt identifier. Run the checker again. Check provider capabilities before accepting scopes or paying. If unavailable, mark BLOCKED, use the named fallback and do not infer launch readiness.

## Step 2 — Inventory and budget

The costs below are **guidance as checked December 24, 2026**, excluding hardware, tax, human review and any provider overage. Plans/availability change; use the linked official current pricing before authorizing a paid account. No subscription is necessary for the local demo. A free plan may not support a desired feature.

| Part / ID | Example | Need / cost | Required access and safe proof |
|---|---|---|---|
| `runtime` | Node.js ≥22 | Required, free/open source | Execute local project commands only; `node --version`, `npm test`. |
| `workspace` | Local or cloud computer + Git repo | Required; existing device or chosen compute cost | Read this checkout, write only owner project; verify commit, workspace and demo path. |
| `catalog` | Bundled JSON store | Required, no database fee | One writer, private paths; verify revision, before-image, bad import retention. |
| `board` | Bundled Node read-only website | Required, no local fee | Bind localhost for test, open demo/search/detail; no applicant form. |
| `ai-agent` | ChatGPT Desktop/Work/Codex or another owner-approved coding agent | AI-assisted only. Free/paid usage varies; [current ChatGPT plans](https://chatgpt.com/pricing), [Codex usage](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan). Separate API usage, if chosen, is separately billed. | Read specific project, propose reviewed local rows, no unrestricted device/access. Fresh-session walk test. |
| `browser` | Agent browser/web search or supervised human browser | Real-source verification; browser cost usually included, agent limits vary. | Read authorized public employer detail and Apply route, no CAPTCHA bypass, no application. |
| `employer-sources` | Owner-approved official employer pages/ATS/feeds | Required for real jobs; source-dependent terms and cost | Read permitted sources only, verify exact job ID/title/place/current status and sample failure. |
| `review` | Owner-reviewed JSON intake | AI-assisted/real board; human time | Review and write the exact local feed only; reconcile accepted/uncertain and preserve omitted jobs. |
| `sheets` | Optional Google Drive/Sheets organizer | Optional; [Sheets API usage limits](https://developers.google.com/workspace/sheets/api/limits) standard API usage has no added charge; Workspace plan/quota and agent MCP terms may differ. | Read named spreadsheet only initially, then separately approve narrow writes if needed; export validated JSON and compare row count; no direct provider adapter bundled. |
| `scheduler` | OS cron / Windows Task Scheduler, or eligible AI scheduled task | Scheduled profile only; OS tools included, agent/host usage may cost extra. | Start one exact command, no blanket permissions; verified natural wake, receipt and no overlap. |
| `backup` | Private off-device backup folder / authorized storage | Real scheduled/hosted; storage-specific fees | Write private before-image, verify checksum, restore into isolated data path; distinct actual restore test. |
| `monitor` | Local receipts, owner-selected alerting | Scheduled only; local receipt free, notification service optional | Read exact run ID and status; one intentional safe failure and no false green; no auto messaging bundled. |
| `hosting` | Node-capable HTTPS hosting with persistent disk | Public board only; provider, storage, domain, traffic costs vary | Public read-only, private writer, persistent catalog/rollback; verify live route and revision. No hosting provider adapter bundled. |
| `telemetry` | Optional Umami website tracker | Hot Jobs only; Umami Cloud Hobby free within limits, API access excluded; [current plans](https://umami.is/pricing). Self-hosted costs hosting/maintenance. | Only minimal Apply-click event and stable public job ID, separate remote count; verify test property separately from organic metrics. Tracking code is not installed. |
| `analytics` | Owner exported Umami aggregate or another authorized equivalent | Hot Jobs only. Manual dashboard export/reconciliation first. [Umami Cloud plan comparison](https://docs.umami.is/docs/cloud) lists API on Pro+; self-hosted includes API. | Read the exact board property, prior completed local day and job-ID aggregate only; no visitor data or account-wide keys if isolation not established. Export contract implemented, provider retrieval not bundled. |
| `media` | Private manual caption/graphics/video preparation, optional approved tool | Social content profile; manual text/draft no additional software fee, media providers may charge. | Public job facts only, no inferred wages/counts or reused stale asset; mobile readability and right crop. Media rendering is not bundled. |
| `social` | Native platform or Upload-Post plugin/MCP | Social delivery only; [pricing](https://www.upload-post.com/pricing/) currently lists free 10 uploads/month, two profiles, no TikTok; paid tiers starting $24/month monthly. Verify exact current limits. | Initial read-only account/queue check, explicit per-edition platform/account authorization, test exact staging/approval and native receipt. No social delivery adapter bundled. |

## Step 3 — Run the demo before adding anything

1. Install [Node LTS](https://nodejs.org/en/download). Download/clone this repository. Open the terminal in the project folder, `node --version` (22+), `npm test`, `npm run demo`, `npm start`.
2. Open `http://127.0.0.1:3000`. Verify four fictional jobs, search library, filter Remote, click a detail, no real Apply link. Stop with Ctrl+C. Fictional sample data is not approved for a real board.
3. Save the test date, source commit and proof in your private inventory. Verify runtime, workspace, catalog and board tests; don't claim other connections have passed. `npm run connections:check -- demo` now structurally checks those four records. If the inventory remains blank it correctly returns HOLD.

## Step 4 — Connect the AI and employer sources (optional)

1. For local file access, install/open the current ChatGPT Desktop (Windows/Mac) or a coding agent. Use Work/Codex on that computer; pick the exact cloned project folder, not your entire Documents or drive. See [Agentic tools](https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt). Desktop access is needed only for a local-device workflow; cloud agent can use a scoped accessible cloud checkout instead. Check the actual agent plan/usage, permissions and supported browser, not the name of the product alone.
2. If using ChatGPT plugins/apps for optional provider reads, inspect the Plugin directory and Settings > Plugins/Apps; choose the exact provider/account and review scopes. See [Connect accounts](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) and [permissions](https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt). Verify the actual action list—never assume an app supports writes, a particular provider or an unattended run. A provider connection alone is not permission to send/publish/spend.
3. Start a fresh AI chat/task with only the project folder, and paste the prompt below. Verify it locates AGENTS.md, the current inventory and Requirements Card, identifies missing parts, and can complete a safe fictional test without context coaching. Save actual observed results; do not mark real owner access from synthetic success.

> Read AGENTS.md and docs/CONNECTIONS.md. My goal is a jobs board for [community/industry]. My approved sources are [list]. My desired profile is [profile]. Use the private connections inventory. Identify what is installed, what needs to be connected, cost, rights and permission of each part. Verify each source with a real authorized read or label HOLD. Do not connect, purchase, write to live systems, or publish without my separate approval. Give me the smallest next safe step. Use only the project and verified receipts; do not guess missing details.

4. Create an approved employer roster, not a generic web crawler. Open each relevant public employer or authorized ATS page in browser (or approved API). Record exact ID, title, location, active Apply destination and checked timestamp. On absence/generic error, preserve previous record, mark uncertain; don't close on disappearance. Create a private reviewed file following [SOURCES](SOURCES.md). Try a matched record and a deliberately missing/ambiguous fixture; verify accepted vs held separately. Import only after owner review.
5. Optional Sheets: use a private owner spreadsheet as review desk. If a Google Drive/Sheets connector is available, read only the named fixture tab first and verify the exact cell/row; avoid the whole drive if possible. Requested write scope only after owner approval. Export reviewed rows to the JSON schema; this repo deliberately has no direct Sheet writer. Verify source count, IDs/time zone and exact resulting JSON; failed or quota-limited read is HOLD, not zero. Follow current [Google Sheets API limits](https://developers.google.com/workspace/sheets/api/limits) and [Google Workspace API/MCP usage tiers](https://developers.google.com/workspace/guides/quota-usage-tiers). Use bounded retry with backoff only for transient, nonmutating reads; avoid duplicate writes.

## Step 5 — Schedule refresh and verify recovery

Follow [automations/README](../automations/README.md). Set `BOARD_CONFIG`, `BOARD_DATA`, `BOARD_RECEIPTS` privately; choose exactly one scheduler to run reviewed-file refresh. Start manually with a fictional non-demo fixture in a separate folder, then validate natural wake and receipt. `automate:refresh` reads reviewed files, guards the prior revision, saves before-image and reopens committed local output; it does not discover jobs or prove actual website delivery. `automate:report` generates private candidates. Use [Microsoft Task Scheduler command docs](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks-create) or the commented cron template. If using an eligible AI scheduled task, configure the exact project and existing tool permissions; prove it can reopen the files unattended and record actual result. Never enable both schedules for the same writer. Check an intentional invalid-input HOLD and restore a backup into a separate path, prove catalog/revision/digest and visitor search. A machine asleep or disconnected may prevent a local schedule; use an owner-approved durable host or hold, not simulated success.

## Step 6 — Optional live hosting, analytics and social

**Hosting:** choose a Node-compatible host that provides persistent storage, recovery and HTTPS; the generic local server is not an approved production deployment. Do not simply put a temporary filesystem behind a public domain. Keep private writer path separate from public read-only GET. Verify exact host/identity, current commit, permission, backup/rollback, health, access, mobile and error states. Leave noindex until approved. Compare two verified visitor pages and confirm no private input paths or records are exposed. No domain purchase or deployment from this repository alone.

**Analytics:** start with an owner-controlled separate property/test site. An approved developer may add a minimal tracker per [Umami event instrumentation](https://docs.umami.is/docs/track-events), [event properties](https://docs.umami.is/docs/event-data) and local privacy requirements; don't add any visitor IDs/personal data. Define `apply_click` for local jobs and `remote_apply_click` separately (not job applications); store only stable public `job_id`, no URLs with private params. Test with one intentional click in isolated test property, verify exact ID and event, don't contaminate organic rankings. If no tracker installed, no real analytics exists. For report, reconcile complete prior finished business day and exact UTC bounds in the correct property; sum per-job rows to local chart total, keep remote separate, flag unknown IDs and partial pages. Export only aggregate as described in [automation guide](../automations/README.md). For authorized programmatic retrieval, see [Umami Cloud API keys](https://docs.umami.is/docs/cloud/api-key) and [API](https://docs.umami.is/docs/api). Do not create/store API key unless the owner approves and property-level isolation is proven. On Hobby or unsafe scopes, use manual dashboard aggregate; missing or mismatched counts are HOLD, not zero. Provider API code is not in this repo and must be separately implemented before automated collection.

**Social:** after private `automate:report`, apply the [social-drafts skill](../skills/job-social-drafts/SKILL.md). Confirm each job is presently eligible and verify employer Apply. Prepare private text and visual assets, don't fabricate images or claims about employers or applicants, verify readability, rights, date and brand. If choosing Upload-Post, [official introduction](https://docs.upload-post.com/introduction/) describes native ChatGPT plugin/MCP/API. Connect only your existing board's correct account via provider-authorized connection, list exact profile/Page/account and verify queue/read permissions; verify plan includes the platform. Never assume default route is correct; native readback must agree per platform. No automatic publish from this starter. Confirm one exact approved test (or safe private draft/queue where available), then compare provider receipt and native destination. Ambiguous status = HOLD; no repeat, wrong account fallback, or replay. This repo uses no social tokens or API keys; actual integration is optional and requires separate owner setup and approval.

## Step 7 — First independent walk test

Give the new agent only the owner-approved project folder + private sanitized inventory + START/STOP/NEXT note. Separately, reviewer keeps expected answers. Score purpose/owner, exact source/version, requirement/access, prior verified result, authorized next action, real safe check or justified HOLD, and truthful handoff. Record each actual result with evidence, no coaching. Any unknown or stale source stays HOLD. A structural inventory check is not this independent walk test, real operational proof, or deployment approval.

The private v0.3.1 integrity candidate adds no connectors, credentials, runtime dependency, or configuration fields. The existing local JSON catalog/backup read path must pass strict schema, normalized record and date validation; if it fails, leave the original unchanged and use an independently identified isolated restore. Provider authenticity and live availability remain separately verified.

Clock validation uses the existing Node.js runtime and the catalog commit instant; no external time service is added. A clock preceding the last commit invalidates current read/refresh/report claims. Investigate time source and reconcile the verified current catalog; do not change the stored timestamp just to make the check pass. Actual hosted clock synchronization is not established.
