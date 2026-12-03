# Submission checklist: Corridor (deadline 3 Dec 2026 13:00 KST; target 2 Dec evening)

## DoraHacks form (pre-written)
- **Name:** Corridor
- **Track:** Agent Payments & A2A Settlement
- **One-liner:** AI agents that settle Korea→Hong Kong stablecoin transfers for licensed remitters, with HSP compliance proofs on HSK Chain.
- **Description:** first two sections of README ("The problem", "What Corridor does")
- **Repo:** https://github.com/modemola/hsk
- **Demo video:** https://modemola.github.io/hsk/demo/corridor-demo.mp4
- **Proof page:** https://corridor-silk.vercel.app (mirror: https://modemola.github.io/hsk/proof/)
- **Contracts:** testnet in `contracts/deployments/hashkeyTestnet.json` (Registry `0x3C921F61…870D`, Escrow `0x0752e0d2…03c7`, EvidenceAnchor `0x635B5333…3585`); _mainnet addresses from hashkeyMainnet.json after selection_

## Proof
- [x] At least one real **testnet** transaction linked in the first five lines of the README (29 Nov)
- [ ] Same for a mainnet transaction (after demo-team selection)
- [x] Testnet contract addresses in a table, linked to testnet-explorer.hskchain.net; Registry, Escrow, EvidenceAnchor verified (tUSDC test token not: explorer 413)
- [ ] Mainnet addresses linked to hsk.blockscout.com and verified there
- [x] `evidence/` with phase reports, screenshots and logs
- [x] No fake data in the main flow; simulator and simulated rails labelled

## Judge experience
- [x] Proof page rebuilt from the **testnet** run; headless Re-verify shows hash match and "anchored on chain" via testnet.hsk.xyz
- [ ] Proof page rebuilt from the **mainnet** run (`npm run snapshot`) and served on GitHub Pages; opens in a private window
- [x] Testnet proof page live on GitHub Pages (https://modemola.github.io/hsk/proof/), checked in a private window on 1 Dec
- [x] One link or command for the core feature without setup
- [x] Demo video (2:58, burned-in captions, no audio) recorded 2 Dec from the real proof page by `scripts/record-demo.cjs`; opens a real **testnet** tx. Re-record with a mainnet tx after the mainnet run
- [x] Reproduce commands tested on a fresh clone (30 Nov, evidence/phase4-report.md)

## Fit with the brief (hack.md)
- [x] Agent Payments & A2A: payment agent takes the receiving agent's terms (signed quote) → HSP mandate → signature → HSP verification → on-chain settlement
- [x] "Completeness": three end-to-end cases including failure paths
- [x] "Technical maturity": 31 tests, typed agent code, evidence anchoring
- [x] "Innovation": compliance-carrying A2A settlement, pre-payment attestation filter, structuring detection
- [ ] "Official products bonus": real HSP run. The Coordinator SDK never arrived. The HashKey Merchant gateway client is built and tested (`npm run hsp:merchant`) and needs merchant credentials from HashKey ops to send
- [ ] "Must deploy on mainnet": contracts on 177 (rehearsed 1 Dec on a local fork of 177: `scripts/rehearse-mainnet-fork.sh`, evidence/mainnet-fork-report.md; needs a real deployer key and about 4 HSK + 1 USDC.e)

## Extra credit
- [x] `feedback.md` ranked by severity
- [ ] 3+ Build-in-Public posts tagging @HSKChain (drafts refreshed 1 Dec in `docs/build-in-public.md`; 3-minute video shot list in `docs/DEMO-VIDEO.md`)
- [x] Known limits section
- [ ] Optional: publish `@corridor/hsp-verifier` (relying-party verifier) to npm

## Safety
- [x] `git ls-files | grep -E '\.env|seed|key'` shows only `.env.example`
- [x] LICENSE (MIT)

## Demo day
- [ ] Confirm in-person pitch in Seoul (priority for in-person teams)
- [ ] Backup recording of the full flow on a laptop with pre-funded wallets
