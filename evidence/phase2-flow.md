# Phase 2: end-to-end flow

**What works (local chain, HSP local simulator, memo analysis by heuristic):** full log in [local-demo.log](local-demo.log); 11/11 agent tests in [agent-tests.log](agent-tests.log).

1. **Settlement, ₩3,000,000 SME → HK supplier:** Compliance ALLOW_WITH_TRAVEL_RULE → 2 quotes → Harbour Cash (cheapest) excluded pre-payment for missing `attests:sanctions:v1` → Victoria selected → HSP compliant payment → Victoria's verifier ACCEPT → escrow lock → receipt anchored → HKD payout (simulated) → escrow released → Settlement evidence anchored.
2. **Structuring, 3 × HK$7,900 from one worker:** #1 ALLOW and settled; #2 BLOCK (STRUCTURING_ORIGINATOR, HK$15,800 in 72 h); #3 BLOCK with the Korean memo flagged ("나눠서 보내기", "신고 회피"). Each block is anchored as Blocked evidence.
3. **SLA miss:** escrow locked and receipt anchored, payout operator never confirms → time passes → refund to sender → Refund evidence anchored with the receipt still attached.

Final on-chain record for Victoria: settled=2 refunded=1.

**Simulated in this run:** HSP Coordinator (local simulator with the guide's wire model and §10 outcome classes), HKD payout, FX rates.

**Pending:** the same run on HSK mainnet (needs funded wallets, see phase 0), and a run with `ANTHROPIC_API_KEY` set so the narrative comes from Claude.

```bash
cd agent && npm install && npm test && CORRIDOR_LLM=off npm run demo
```
