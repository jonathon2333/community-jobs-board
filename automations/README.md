# Runnable local automation and opt-in schedule templates

## Requirements and guardrails
Read [Connection setup](../docs/CONNECTIONS.md) and check the private inventory for the chosen profile before scheduling. A local fixture can be tested independently; recorded structural readiness is not real provider access. No connector or schedule has been activated.

Node 22+, an owner-controlled folder and config, private filesystem, reviewed feed files, one write owner, supported scheduler (optional), and source rights. Nothing creates schedules or accesses employer sites, analytics providers, social accounts or applications. No credentials or live data belong in Git. First run all tests and fictional demo; use a separate temporary non-demo fixture for refresh tests. Production operator must verify official source and exact Apply routes, review observations and test recovery before enabling. Do not run automated jobs from a cloud CI checkout with ephemeral data. CI runs offline tests only.

## Local commands
Set `BOARD_CONFIG` to private reviewed non-demo config and `BOARD_DATA` to private catalog. `BOARD_RECEIPTS` defaults to `data/receipts`. Keep these paths and config out of Git. Run scripts from repo directory. One refresh process at a time; if a lock or HOLD exists, inspect it, never delete blindly. `npm run automate:refresh` checks all local feeds, copies a before-image with SHA-256 if existing, writes through validated atomic import, and reopens catalog; `COMMITTED` is local, not public release. A failure returns nonzero and a HOLD receipt. Backup copied is not restored. Import alone is not source verification. `npm run automate:report` returns a private report/receipt; no social publication.

Optional `BOARD_ANALYTICS` is a private JSON aggregate produced and independently reconciled by the owner for the immediately preceding **completed local calendar day** in board timezone:

```json
{"day":"2026-01-01","timezone":"America/Los_Angeles","complete":true,"sourceReceipt":"owner-private verified aggregate receipt identifier","apply_click":3,"remote_apply_click":0,"byJob":[{"id":"example-employers:example-1","count":3}]}
```

This schema is a connector-neutral contract; no API integration is implemented. Its local sum and scope validation do not prove source authenticity. Unknown IDs/mismatch/missing export holds ranking; other private report lanes continue. No visitor-level data. Counts are click interactions, not applications. Report uses existing public eligibility, but requires human source and destination review before publication.

## Suggested schedule (not installed)
Choose local business timezone in the board config and scheduler. Timings are examples; set a single writer and do not overlap. Start manually, compare exact expected/actual and observe one natural schedule before claiming unattended operation.

| Local time | Task | Result |
| --- | --- | --- |
| 05:00 | Agent discovery, source review, cleanup using the two skills | Verified input files or HOLD; never invent data |
| 06:00 | `npm run automate:refresh` after reviewed feed approval | Private backup, local commit/no-change/HOLD receipt and separate public verification |
| 07:00 | `npm run automate:report` | Private candidates; analytics ranked only when prior-day aggregate reconciles |
| noon / evening | Human or approved agent review of student/new candidates | Draft or explicit no eligible/hold; no automatic post |

[cron.example](cron.example) is copyable for cron installations supporting CRON_TZ; use absolute paths and verify timezone. Windows Task Scheduler: create two basic tasks **only after owner approval**, choose daily local time, Program `npm.cmd` (absolute executable path), arguments `run automate:refresh` or `run automate:report`, Start in the exact checked-out folder, with private config/data env variables set for that account. Use non-overlapping triggers, no highest privileges, and inspect History + actual receipt; a scheduled success is not publication. Preserve the public board if any stage fails. Notify owner via their existing monitoring only when the actual receipt/delivery mismatch requires action; no email integration included.

Public deployment, real employer ingestion, analytics provider connectivity, actual social accounts and automatic publication remain operator-owned opt-in integrations. The scheduler templates are usable for local reviewed-file refresh and private reporting only.
