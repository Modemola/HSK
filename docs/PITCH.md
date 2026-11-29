# Corridor: pitch, demo script and submission checklist

## One line

Corridor lets licensed remitters' AI agents settle Korea→Hong Kong stablecoin transfers through HSP's compliant payments, so every transfer carries verified KYC and sanctions attestations, a Travel-Rule packet and an FX-report record from the moment it settles.

## Idea filter (playbook): 11 / 12

| Question | Score | Why |
|---|---|---|
| Stops working without the sponsor's tech? | 2 | HSP mandates, attestations, verifier and receipt gate the escrow on HSK Chain |
| Would a real business pay? | 2 | Licensed KR remitters; the HashKey × Kbank × BPMG KR↔HK PoC |
| Real on-chain proof? | 1 → 2 | Local now; 2 once the mainnet run is recorded |
| Matches the brief's words? | 2 | "terms → Payment Mandate → signature → HSP verifies → on-chain payment" |
| One-sentence clear? | 2 | "Licensed remitters' agents settle KR→HK stablecoin transfers with compliance proofs on chain" |
| Core flow in 60% of the time? | 2 | Done by day 6 of 14 |

## Demo video (≤ 5 min, playbook timing)

| Time | On screen | Say |
|---|---|---|
| 0:00–0:25 | Console home | "Corridor: AI agents for licensed remitters that settle Korea→Hong Kong stablecoin transfers through HSP on HSK Chain, with compliance proofs attached." |
| 0:25–0:50 | Problem slide | "Korea's new cross-border VA transfer rules start this month. Hong Kong's Travel Rule starts at HK$8,000. Most illegal crypto FX runs on stablecoins split under the threshold. HashKey and Kbank have announced a KR↔HK corridor; this is the settlement layer it needs." |
| 0:50–2:00 | Case 001, live, no cuts | "A Seoul parts importer pays a Kowloon supplier ₩3M. Compliance: Travel Rule required, packet built. Two payout operators quote; the cheapest, Harbour Cash, can't get an HSP sanctions attestation, so it's dropped before money moves. HSP compliant payment: the mandate requires KYC and sanctions. Victoria's own verifier: ACCEPT. Escrow locks USDC.e on HSK Chain, the relayer anchors the HSP receipt, HKD is paid out, the escrow releases." |
| 2:00–2:40 | Blockscout, new tab | "This is a real transaction, you can open it yourself: the lock on CorridorEscrow, then the release to the payout operator. Status, amount, recipient." |
| 2:40–3:30 | Cases 101–103, then 201 | "The attack: HK$7,900 three times. The first passes. The second is linked and blocked. The third memo says '신고 안 되게 나눠서', 'split it so it isn't reported', and the agent refuses and tells the operator to resubmit as one transfer with full Travel-Rule data. Then a payout operator misses its SLA: the escrow refunds the sender, and the HSP receipt stays on the record." |
| 3:30–4:20 | Re-verify button, evidence/, test logs | "Every decision, refusals included, is an evidence pack whose hash is on chain. One click: the browser re-hashes the pack and reads EvidenceAnchor. 21 tests, phase reports, and feedback for HashKey verified on mainnet." |
| 4:20–4:50 | Known limits slide | "Honest limits: HSP runs on the sandbox, linked to mainnet by a relayer we disclose; the bank legs are simulated. Next: a pilot with a licensed operator in the KR↔HK corridor." |
| 4:50–5:00 | Logo + links | "Corridor. Compliant agent settlement on HSK Chain. @HSKChain #HSKChainHorizon" |

Recording: clean browser profile, 125% zoom, wallets pre-funded, run the demo once before recording, keep a backup take.

## Likely judge questions

- **Why agents and not a form?** The decisions depend on context: linking transfers across a time window and across senders, reading intent in a Korean memo, choosing compliance over price in a live auction, and verifying counterparties independently. The deterministic rules make the call; the LLM explains and adds signals.
- **Is this legal in Korea?** Corridor is infrastructure for licensed and registered operators. It doesn't convert KRW peer to peer, and the fiat legs stay with the licensed parties. It produces the records the new regime asks for.
- **Why HSK Chain and HSP?** HSP's compliant profile (attestations plus a subset-rule verifier) is exactly what a regulated corridor needs, and HSK Chain gives low fees, fast finality and USDC.e.
- **Testnet HSP and mainnet escrow?** The HSP sandbox is testnet-only. A relayer anchors the ACCEPTed receipt hash on mainnet. Once HSP runs on mainnet, the escrow can be registered as a custom HSP settlement adapter and the relayer goes away.
- **What stops a rogue relayer?** Today it's trusted (disclosed). Next step: verify the adapter's receipt signature on chain.

## Day-one questions for organisers (Telegram / pentabase)

1. Is a mainnet deployment strictly required for prizes, and does mainnet escrow plus testnet HSP count as using HSP?
2. Does the Seoul sandbox support compliant payments (`attests:kyc`, `attests:sanctions`)? Who runs the issuer, and can it attest our test addresses (and *refuse* one, for the demo)?
3. Coordinator `@hsp/sdk` or MCP gateway: which counts as the official HSP integration? Is there a chain-177 endpoint?
4. How long does registering a custom `@hsp/devkit` adapter take?
5. Are HKDAP or RDUSD available on HSK Chain for teams?
6. What are the rubric weights and the official-product bonus rules?

## Submission checklist

See [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md).

<!-- superseded checklist kept below for history -->
## Old checklist

- [ ] Contracts deployed and verified on HSK mainnet; addresses in README
- [ ] One full mainnet demo run recorded (Blockscout links visible)
- [ ] HSP Coordinator run (or clearly labelled simulator run if sandbox access never arrives)
- [ ] `ANTHROPIC_API_KEY` set for the recorded run so the narrative comes from Claude
- [ ] 3-minute video and 5-slide deck
- [ ] DoraHacks BUIDL page: track 2, repo link, video, real-vs-simulated table
- [ ] Submit by 2 Dec evening KST (buffer)
