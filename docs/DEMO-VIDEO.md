# Demo video: 3-minute cut built on the proof page

**Recorded 2 Dec:** [docs/demo/corridor-demo.mp4](demo/corridor-demo.mp4) (2:58), with captions listed in [docs/demo/captions.md](demo/captions.md). It was made by `scripts/record-demo.cjs` driving the real proof page. It has no voice-over; read the captions to add one.

One idea: **every decision Corridor's agents make, including refusals, can be checked by anyone on HSK Chain.**

This is the short cut. `docs/PITCH.md` keeps the full 5-minute script for Demo Day. Record at 1440 × 900, 100% zoom, light theme, fresh browser profile. Burn the captions in, since many judges watch muted.

| Time | On screen | Voice-over | Caption |
|---|---|---|---|
| 0:00–0:15 | Proof page top: badges, "Corridor in 60 seconds" | "Korea's cross-border crypto rules start this month, and Hong Kong's Travel Rule starts at HK$8,000. Corridor gives licensed remitters AI agents that settle Korea→Hong Kong stablecoin transfers with compliance proofs on HSK Chain." | Licensed remitters · KR→HK · HSK Chain |
| 0:15–0:25 | The figures row counting up | "This is a recorded run on HSK testnet: five transfers, two settled, two split transfers blocked, one refunded, and every decision anchored." | Recorded run on HSK testnet |
| 0:25–0:55 | Step 1 → Open case 001: timeline, auction table, HSP table | "A ₩3 million invoice. Two payout agents quote. The cheaper one has no sanctions attestation, so it's dropped before money moves. The winner is paid through an HSP compliant payment and runs the verifier itself: ACCEPT. The escrow releases on chain." | HSP: local protocol simulator (labelled) |
| 0:55–1:15 | Click "Escrow release tx ↗" → testnet explorer | "That's a real transaction. Open it yourself." | Real tx on HSK testnet |
| 1:15–1:50 | Step 2 → case 103: Korean memo, findings | "HK$7,900, three times. The third memo says '신고 안 되게 나눠서', 'split it so it isn't reported'. Deterministic rules block it; Claude or the keyword heuristic only adds signals. The refusal itself is anchored." | Rules decide. The AI advises. |
| 1:50–2:25 | **Re-verify**: PASS, CHECKING → PASS, the stamp lands, "What just happened" | "Don't take our word for it. One click: your browser re-hashes the evidence pack and asks the EvidenceAnchor contract on HSK testnet. Verified." | Checked live, in the browser |
| 2:25–2:45 | Try it: "Korean evasion memo" preset, rules revealing, HOLD | "Try your own transfer. The same rules run locally in your browser." | Runs locally, not on chain |
| 2:45–3:00 | "What is real and what is simulated" table, then the README | "What's real and what's simulated is on every page. Corridor: compliant agent settlement on HSK Chain. @HSKChain #HSKChainHorizon" | modemola.github.io/hsk/proof |

## Honesty rules
- The HSP badge stays visible whenever HSP is on screen ("local protocol simulator").
- Say "testnet" until a mainnet run exists. After the mainnet deploy, swap the explorer shot for hsk.blockscout.com.
- If the narratives come from the keyword heuristic (badge "heuristic"), don't call them Claude's.
- Don't speed up the Re-verify shot; it's real network time. If you cut it, say so in the caption.

## Recording checklist
- Press Re-verify once before recording so the RPC is warm.
- Use the case 103 Re-verify; it shows the most.
- Under 3:00. If it runs long, cut 2:25–2:45 (Try it) first.
- Export 1080p, 30 fps.
