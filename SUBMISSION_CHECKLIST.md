# Submission checklist: Corridor (deadline 3 Dec 2026 13:00 KST; target 2 Dec evening)

## DoraHacks form (pre-written)
- **Name:** Corridor
- **Track:** Agent Payments & A2A Settlement
- **One-liner:** AI agents that settle Korea→Hong Kong stablecoin transfers for licensed remitters, with HSP compliance proofs on HSK Chain.
- **Description:** first two sections of README ("The problem", "What Corridor does")
- **Repo:** https://github.com/modemola/hsk
- **Demo video:** _link_
- **Proof page:** _GitHub Pages link to docs/proof/_
- **Contracts:** _mainnet addresses from contracts/deployments/hashkeyMainnet.json_

## Proof
- [ ] At least one real mainnet transaction linked in the first five lines of the README
- [ ] Contract addresses in a table, each linked to hsk.blockscout.com (and verified there)
- [x] `evidence/` with phase reports, screenshots and logs
- [x] No fake data in the main flow; simulator and simulated rails labelled

## Judge experience
- [ ] Proof page rebuilt from the **mainnet** run (`npm run snapshot`) and served on GitHub Pages; opens in a private window
- [x] One link or command for the core feature without setup
- [ ] Demo video ≤ 5 min, following `docs/PITCH.md`, opening a mainnet tx on Blockscout
- [ ] Reproduce commands tested on a fresh clone

## Fit with the brief (hack.md)
- [x] Agent Payments & A2A: payment agent takes the receiving agent's terms (signed quote) → HSP mandate → signature → HSP verification → on-chain settlement
- [x] "Completeness": three end-to-end cases including failure paths
- [x] "Technical maturity": 21 tests, typed agent code, evidence anchoring
- [x] "Innovation": compliance-carrying A2A settlement, pre-payment attestation filter, structuring detection
- [ ] "Official products bonus": real HSP Coordinator run (pending SDK)
- [ ] "Must deploy on mainnet": contracts on 177

## Extra credit
- [x] `feedback.md` ranked by severity
- [ ] 3+ Build-in-Public posts tagging @HSKChain (drafts in `docs/build-in-public.md`)
- [x] Known limits section
- [ ] Optional: publish `@corridor/hsp-verifier` (relying-party verifier) to npm

## Safety
- [x] `git ls-files | grep -E '\.env|seed|key'` shows only `.env.example`
- [x] LICENSE (MIT)

## Demo day
- [ ] Confirm in-person pitch in Seoul (priority for in-person teams)
- [ ] Backup recording of the full flow on a laptop with pre-funded wallets
