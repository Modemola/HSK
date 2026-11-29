# Phase 1: contracts

**What works:** `CorridorRegistry`, `CorridorEscrow`, `EvidenceAnchor`, all 10 tests passing ([log](contracts-tests.log)).

Covered by tests:
- operator registration, roles, deactivation, escrow-only outcome writes
- lock → anchor HSP receipt → payout confirm → release; release blocked without receipt, blocked for the wrong payout operator
- refund only after the SLA; receipt hash kept on the refunded record; double refund rejected
- amount, hash and SLA bounds (60 s – 7 days)
- relayer-only, one-time receipt anchoring
- EIP-3009 `receiveWithAuthorization` lock bound to every term: redirecting a signed authorization to another payout operator fails
- evidence anchoring is append-only, de-duplicated and anchorer-only

**Compiler:** solc 0.8.28 (solcjs from npm, because binaries.soliditylang.org is unreachable here), optimizer 500 runs, EVM `shanghai`.

```bash
cd contracts && npm install && npx hardhat test
```
