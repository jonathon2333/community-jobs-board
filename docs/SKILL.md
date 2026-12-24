# AI workflow: build and maintain your own community jobs board

Use this when a board owner wants to create or refresh a local or industry jobs board. Start with why: who will this help, where, and which real sources have permission? Create a requirements card with Node, device, accounts, add-ons, costs, inputs, scope and owner. No ChatGPT subscription is needed for this starter.

First read ../AGENTS.md and [connection setup](CONNECTIONS.md). Fill the private connection inventory and review the selected profile with `npm run connections:check -- demo` (replace demo with the chosen profile). The checker confirms claims are recorded, not provider access. HOLD when required unverified.

Inputs: current config, reviewed feed file(s), catalog revision and last verified outcome. Work offline first. Do not change live accounts, start schedules, or publish unless explicitly authorized.

1. Read README, SOURCES, OPERATIONS and QA; identify last verified version.
2. Use fictional reviewed rows and run tests with good data, missing records, expired/closed jobs, stale/duplicate data and bad links.
3. Test visitor home, search, filter, detail, and unavailable state. Show expected vs actual separately.
4. Fix the narrow issue; repeat the same tests. Preserve the last working version.
5. Before a real refresh, verify matching employer ID/title/date/Apply and create a private before-image. Import atomically and check exact public entry. Preserve uncertain data; never infer closed from absence.
6. Record source/version, expected/observed result, blocker and next owner/action. Backup copy, isolated restore, and production delivery are three different proofs.

Stop if any required approval, credential, feed rights, source access or exact rollback is absent. Do not claim that a synthetic/manual pass proves unattended operation.
