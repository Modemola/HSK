# Demo video captions (burned in)

Video: [corridor-demo.mp4](corridor-demo.mp4) (2:58, 1440×900, no audio), also at https://modemola.github.io/hsk/demo/corridor-demo.mp4.

Recorded on 2 Dec 2026 by `scripts/record-demo.cjs`. Headless Chromium drives the real proof page (`docs/proof/index.html`, the same file GitHub Pages serves). Re-verify queries HSK testnet live, and the explorer shot is the real testnet transaction. Captions and the amber click ring are an overlay added for the video; the product UI is unchanged. To add a voice-over, read the captions at these times.

| Time | Caption |
|---|---|
| 0:00 | Corridor: AI agents for licensed remitters that settle Korea → Hong Kong stablecoin transfers on HSK Chain |
| 0:05 | Korea regulates cross-border crypto transfers from December. Hong Kong's Travel Rule starts at HK$8,000. |
| 0:10 | A recorded run on HSK testnet: 5 transfers reviewed, 2 settled, 2 split transfers blocked, 1 refunded, all anchored |
| 0:16 | Amber labels mark what is simulated: HSP runs on a local protocol simulator, the settlement token is a test token |
| 0:21 | Step 1: a ₩3,000,000 invoice is allowed, paid through an HSP compliant payment, and settled on chain |
| 0:28 | The agent timeline: compliance review, quote auction, HSP payment, verifier, escrow lock, payout, release |
| 0:35 | The cheapest payout agent is dropped before any money moves: it holds no sanctions attestation (HSP simulator issuer) |
| 0:42 | The receiving agent runs the HSP verifier itself: KYC + sanctions required, both satisfied → ACCEPT |
| 0:47 | That escrow release is a real HSK testnet transaction. Open it yourself: |
| 1:01 | testnet-explorer.hskchain.net: the release from CorridorEscrow to the payout operator |
| 1:13 | Step 2: HK$7,900 three times, just under the HK$8,000 threshold. The third memo: "split it so it isn't reported" |
| 1:25 | Deterministic rules decide: structuring across 72 hours → BLOCK. The memo check (keyword heuristic in this run) only adds signals. |
| 1:32 | No money moves, and the refusal itself is anchored on chain as evidence |
| 1:37 | Don't take our word for it. Re-verify, live, from the browser: |
| 1:41 | The browser re-hashes the evidence pack, then asks the EvidenceAnchor contract on HSK testnet |
| 1:45 | Verified: the pack has not changed since it was anchored. No wallet, no Corridor server. |
| 1:52 | And it says plainly what this does not prove: the simulated payout, FX and HSP simulator |
| 1:59 | Step 3: a payout agent misses its deadline, and the escrow refunds the sender automatically |
| 2:13 | Try it with your own transfer. The same rules run locally in your browser, not on chain. |
| 2:18 | A Korean memo that says "send it in three parts so it isn't reported" |
| 2:21 | Each rule runs in turn: the memo is flagged for evasion → HOLD for manual review |
| 2:30 | A near-threshold transfer is allowed once… |
| 2:37 | …and the same sender trying again is linked and blocked as structuring |
| 2:44 | What is real and what is simulated is on every page |
| 2:52 | Corridor: compliant agent-to-agent settlement on HSK Chain · modemola.github.io/hsk/proof · github.com/modemola/hsk |
