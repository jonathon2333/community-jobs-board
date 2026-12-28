# Operating and recovery guide

Owner: whoever runs this board. Source of truth: reviewed feeds and committed local catalog. Keep a single owner for writes.

## Daily checklist
1. Check source terms, date and exact status. Record what changed, what was absent, and uncertainties. Do not equate missing results with closure.
2. If anything is uncertain or source fetch was partial, preserve the last current data and record a hold. Do not invent application links or dates.
3. Back up the previous catalog using a new filename. Copy backup to owner-controlled off-device storage; verify its checksum.
4. Run `npm run import` with the owner config/data path. Review changed count, catalog revision, and rejected inputs. Atomic single-writer update retains the previous catalog on validation failure. A stale lock means investigate whether a process is alive before manual removal; do not blindly delete.
5. Open search, an exact job and employer route. Verify current date, title, location, status and no stale/closed listing. Record exact release, timestamp and outcome.
6. No automatic publishing, applications or closing based only on disappearance. If running scheduled, add external scheduler only once, and ensure one writer, bounded retry, and explicit error notification. Scheduled end-to-end operation must be tested independently.

## Local recovery test
Copy intact backup to a new data path, not the active catalog, set BOARD_DATA to that copy and serve with an isolated port. Compare data digest/revision, counts, representative filters, detail endpoint and closed behavior. Start with a new temp directory. Leave the original untouched. A file copy alone is not a runtime restore.

## Production go-live checklist (not automated)
Choose deployment with persistent storage and HTTPS, actual domain/account ownership, private write/recovery paths, explicit feed rights, uptime, rate limits and logging with no applicant or visitor data. Keep public GET read-only. Review launch accessibility, correct canonical SEO, local time zones, rate limits, stale/error behavior, and a backup restore. This starter intentionally sends noindex robots and uses localhost by default. For a public board, confirm all content is genuine and rights-cleared before changing those controls. Deploy only after approval and test the exact visitor path, not merely the build. Upgrade storage to a transactional database before using multiple writers. Analytics and social publishing are optional separate integrations, off by default; do not store access tokens in Git.

## Saved-catalog integrity gate (v0.3.1 public baseline)
Every local catalog read validates the complete schema-1 snapshot and each normalized field, status, timestamp, stable identity, unique job ID, and HTTPS URL. Unknown fields are not silently projected. Invalid or mixed snapshots HOLD in the refresh/report/backup tools and return HTTP 503 on catalog health/list/detail: do not interpret as zero jobs or close any listing. Leave the original bytes untouched. Identify the correct previously retained backup using independent provenance, restore in an isolated new directory, compare checksums and actual response, then separately obtain approval for any live restoration. A well-formed snapshot is not proof of employer authenticity, current external availability, or protection against a tamperer who changes every relevant field coherently.

## Clock consistency gate (v0.3.2 candidate)
A structurally valid catalog is not usable for current listing decisions when the supplied current instant predates its last commit. The protected refresh/report HOLD and health/list/detail HTTP503 preserve data and prevent re-opening expired records or drafting stale rankings. Compare absolute instants across offsets; matching instant and later time pass. Keep the last exact catalog/backup, verify system time and authoritative current source before a normal retry. Do not reset or manually edit timestamps. Clock accuracy, multi-host time drift, provider identity and source authenticity are separate operational proofs.
