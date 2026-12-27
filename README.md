# Community Jobs Board

> **v0.3.1 private review candidate (2026-12-27):** Reject invalid saved catalogs before public GETs, refresh, report or backup. A damaged status/date/URL or unknown field is a board-unavailable error, not a listing or a false zero. No new services or configuration. Existing production and public v0.3.0 remain unchanged until approved. See [QA receipt](docs/QA.md).

A small, configurable, open-source local or industry job board. Create a board for your town, volunteer network, or trade with no AI subscription or paid database required for the local demo.

**This is an owner-operated starter, not a turnkey live aggregator.** It was built using lessons from running a real community board, but contains fresh generic code and fictional listings only. It never submits applications or collects résumés.

## START HERE — connection requirements

Read [the full connection setup and costs guide](docs/CONNECTIONS.md), then copy [the connected-parts inventory](config/connections.example.json) to `config/connections.local.json`. An AI should begin with [AGENTS.md](AGENTS.md). Run `npm run connections:check -- demo` to review missing requirements; blank records correctly HOLD. Each deployment chooses its own accounts, plans, exact scopes, evidence and owner — no external connections or subscriptions are preconfigured.

## What you need

- Node.js 22 or later (includes npm), a terminal, and the project files or Git.
- No account, add-on, API key, ChatGPT plan or external connection for the local demo.
- For a real board: first-party employer sources you are authorized to ingest, a human reviewer, persistent storage, hosting with HTTPS, and a backup destination. Actual cost and terms depend on your chosen providers.
- Optional AI help: use ChatGPT or a coding agent to plan changes and test them. A chat or desktop app is not required to run the software.

## Start in three commands

Open a terminal in the project folder:

```sh
npm test
npm run demo
npm start
```

Open http://127.0.0.1:3000. Four fictional jobs appear. Search for "library" or choose Remote. No real Apply buttons are shown in demo mode. The server binds to localhost by default. Stop with Ctrl+C. Seed once; the demo command refuses to overwrite existing data.

## Make it yours

1. Copy `config/board.example.json` to `config/board.local.json`. Change name, region, tagline, accent, timezone and categories through your job data. Set demo=false only when using entirely reviewed, permitted real employer inputs instead of the example feed. Replace source definitions with your own IDs, labels and file paths. See [source schema](docs/SOURCES.md).
2. Set a distinct data path and the owner configuration. On macOS/Linux:
   ```sh
   export BOARD_CONFIG=config/board.local.json
   export BOARD_DATA=data/my-board.json
   npm run import
   npm start
   ```
   On PowerShell:
   ```powershell
   $env:BOARD_CONFIG="config/board.local.json"
   $env:BOARD_DATA="data/my-board.json"
   npm run import
   npm start
   ```
3. Review the resulting jobs. Check employer Apply pages yourself. A listing marked open in a feed is a reviewer assertion, not independently verified by this project.
4. Re-import after checking sources. Missing rows never imply closure; stale or uncertain listings are automatically hidden. Same-source IDs are stable; exact duplicate application URLs are hidden in search, not destroyed.
5. Back up explicitly: `npm run backup -- path-to-new-backup.json`. Keep copies off the machine. Restore only in a new local data path and compare revision, counts and search. Never overwrite a good catalog while testing recovery.

## Architecture

```text
Reviewed employer data (JSON) -> source adapter -> validate/merge -> atomic catalog file
                                                  |                    |
                                           reject bad feed        read-only HTTP
                                                                       |
                                                             search/filter/detail UI
```

- `config/`: portable branding, region, source IDs, time and page-size policy.
- `src/adapters.mjs`: local JSON connector and extension point. A future adapter must return documented rows, preserve source IDs and fail on incomplete input. No automatic scraping, login or external fetch.
- `src/model.mjs`: validation, stable identity, explicit closure, freshness/expiry, dedup and filters.
- `src/store.mjs`: single writer, atomic replacement, previous copy and backup.
- `src/server.mjs`: read-only HTTP API, static frontend, no public writes.
- `public/`: responsive HTML/CSS/browser JavaScript. No user tracking.
- `tests/`: regression tests covering expected/actual behavior.
- [Operating guide](docs/OPERATIONS.md), [source schema](docs/SOURCES.md), [AI handoff](docs/SKILL.md) and [QA record](docs/QA.md).

## Ready / not ready

Ready: a local read-only board, configurable identity, fictional seed, validated file import, conservative closures, freshness, search/filter/pagination, backup and isolated tests. The public endpoints expose only eligible records.

Not ready: real-time employer integrations, full independent employer verification, automatic discovery, remote multi-writer storage, admin login/UI, production TLS, public indexing, analytics, social publishing, advertising, formal external accessibility audit, or unattended deployment. Robots are intentionally noindex until a production owner reviews launch readiness. There are no activated scheduled tasks. Do not market this as an unattended employer crawler.

## Skills and automation

The [reusable skills](skills/README.md) define source discovery, conservative cleanup, guarded refresh, and draft-only social reporting. [Automation templates](automations/README.md) include cron/Windows Task Scheduler setup and two runnable local commands: `npm run automate:refresh` imports owner-reviewed files and writes a backup/readback receipt; `npm run automate:report` generates private daily job candidates, closure/uncertainty counts and optional verified aggregate rankings. No schedules, live accounts, crawling, application submission or social publishing are activated.

## License

MIT. Keep the copyright and license notice when reusing the code. This license does not include employer data, trademarks, hosted accounts or external content.
