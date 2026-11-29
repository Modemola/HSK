# Corridor

Compliant agent-to-agent settlement for licensed Korea→Hong Kong remittance operators. Built for the HSK Chain Horizon Hackathon · Seoul, track **Agent Payments & A2A Settlement**, on **HSK Chain + HSP (HashKey Settlement Protocol)**.

## Source documents (never edit)
| File | Authority |
| --- | --- |
| hack.md | Hackathon brief and judging criteria |
| prd.md | Product and architecture |
| design.md | Visual design: theme, accent color, fonts, components |

Where the PRD and reality disagree, reality wins. Record every change in `docs/PRD-DELTA.md` as a numbered entry. Never silently edit the PRD.

## Non-negotiables
- **Verify against official sources.** Never write a package version, contract address, function signature or protocol behaviour from memory. Check the package source, the docs or live chain state. If you can't verify it, write UNVERIFIED instead of guessing.
- **No fake data.** No mocked contract responses, made-up balances or frontend-only numbers in the main flow. A demo mode must be labeled as one (the HSP local simulator, simulated FPS payout and FX rates are labelled in the console and README).
- **HSP and HSK Chain are essential.** Every feature should use HSP (mandates, compliant payments, attestations, verifier) or HSK Chain contracts the way the brief asks. Flag anything that doesn't.
- **Proof first.** After each phase, write `evidence/<phase>-report.md`: what works, commands run, tx hashes, screenshots.
- **Be honest about limits.** Keep the Known limits list in the README up to date.
- **Follow design.md.** One accent color, used once per screen for the main action. No new colors or fonts without updating design.md.
- **Log sponsor friction.** Every bug, unclear doc or confusing error from HSP / HSK Chain goes into `feedback.md` with severity and how to reproduce.
- **Deterministic rules decide compliance.** The LLM only adds signals and writes narratives; it never makes the ALLOW/HOLD/BLOCK call.
- **Never commit keys.** `.env` is gitignored; run `git ls-files | grep -E '\.env|seed|key'` before every push.

## Phases
0. Setup + deploy + first real tx on HSK Chain
1. Core contracts (registry, escrow, evidence anchor)
2. End-to-end agent flow (compliance → auction → HSP → escrow → payout → evidence)
3. Console UI per design.md
4. Proof page, README, demo prep

Work one phase at a time. Don't start the next until the current one's evidence report exists.

## Commands
- Contracts: `cd contracts && npm test` · ABIs for the agent: `npm run abis`
- Agent: `cd agent && npm test && npx tsc --noEmit` · demo: `npm run demo` · console: `npm run console`
