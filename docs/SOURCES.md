# Source adapters and reviewed job records

## Requirements
Use a permitted employer feed or manually verified source. Never scrape protected/logged-in systems or bypass source restrictions. A successful download or URL is not proof the job is open. The owner reviews the employer title, location, exact requisition, current Apply route, and closure evidence before setting status.

Example source in board config:
```json
{"id":"local-library","label":"Local library careers","adapter":"json-file","file":"data/library-reviewed.json"}
```
Use a stable lower-case source ID. Use one file per source. Source file paths are relative to your working directory or absolute local paths; only the owner CLI reads them. Never commit live files or credentials.

Input is an array:
```json
[{"externalId":"ABC-123","title":"Library Assistant","employer":"Fictional Library","location":"Example Town","category":"Community Services","type":"Part-time","workMode":"On-site","pay":"$19–$23/hr","url":"https://library.example.invalid/jobs/ABC-123","description":"Fictional example","status":"open","checkedAt":"2026-12-23T17:00:00Z","closeAt":"2026-12-30T23:59:00-08:00"}]
```
Fields: externalId (stable source requisition), title, employer, location, category, type, workMode (On-site/Hybrid/Remote), HTTPS employer Apply URL, optional pay and description, status open/closed/uncertain, checkedAt (real review instant), optional closeAt (explicit absolute time). Do not invent dates, pay or availability. The owner must validate employer ownership of URL; syntactic HTTPS validation does not establish legitimacy. No password, contact details, or applicant data.

Explicit closed, expired, uncertain, and stale jobs remain in the local ledger and disappear from public listings. Absence from a feed does not close the record. Reopening requires a fresh, verified observation; older or conflicting same-time observations fail closed. Exact duplicate URLs hide second public card; different Apply links may still require reviewer deduplication.

A new adapter is an async function taking the validated source config and returning an array of records. Register and validate its config explicitly, test with fictional cases before connecting. Implement pagination, timeout, response limits, terms and partial/error semantics before live use. Never enable an arbitrary crawler or public URL-fetch endpoint.
