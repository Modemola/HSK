# Phase 3: console

**What works:** the auditor console (`npm run console`, http://localhost:4177) shows:
- the agent timeline per case
- the payout auction, with the rejected payee
- the HSP verification table
- compliance findings by severity and the analyst narrative
- the evidence pack, with **one-click re-verification**: it re-hashes the stored pack and reads `EvidenceAnchor.isAnchored` on chain

Checked with Playwright:
- **Desktop (1400 px):** no console errors.
- **Phone (390 px):** no horizontal scroll. The first pass overflowed to 885 px; fixed in commit `9144156`.

![settled](screenshots/console-settled.png)
![blocked](screenshots/console-blocked.png)
