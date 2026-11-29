# Corridor: PRD (source document; changes go to docs/PRD-DELTA.md)

## Problem
Licensed remittance operators sending money from Korea to Hong Kong face two new requirements at once. Korea's amended FX Transactions Act brings cross-border virtual-asset transfers under registration and reporting from December 2026. Hong Kong applies the Travel Rule to virtual-asset transfers of HK$8,000 or more. Stablecoin rails settle in seconds, but the compliance evidence (who paid whom, screened by whom, why, and whether the transfer was split to avoid reporting) lives in separate systems and is assembled after the fact. Illegal crypto FX ("hwanchigi") uses exactly that gap.

## User
- **Buyer:** a licensed Korean sending operator (small-sum remitter or registered VA-transfer business) and its licensed Hong Kong payout partners. Reference buyer: the announced HashKey × Kbank × BPMG KR↔HK stablecoin PoC.
- **Users:** the operators' agents; the compliance officer and auditor who read the console.
- **End customers:** KYC'd SMEs paying HK suppliers; migrant workers sending family support.

## Core flow
1. Customer instruction → **Compliance Agent**: sanctions screen, structuring/smurfing across linked transfers, Travel-Rule threshold, memo intent (Claude). Deterministic decision: ALLOW / ALLOW_WITH_TRAVEL_RULE / HOLD / BLOCK.
2. **Sender Agent** requests quotes from Payout Agents registered in `CorridorRegistry`.
3. HSP pre-flight: drop any payee the issuer won't attest `attests:sanctions`.
4. **HSP compliant payment** to the winner (mandate requires KYC + sanctions), bound to the quote hash.
5. **Payout Agent** runs the HSP verifier itself as relying party → ACCEPT / REJECT.
6. `CorridorEscrow` on HSK Chain locks USDC.e (mandateHash = HSP paymentId).
7. Relayer anchors the ACCEPTed receipt hash; payout operator pays HKD and claims. If the SLA lapses, the sender is refunded with the receipt still attached.
8. Evidence pack (compliance, auction, HSP triple, Travel-Rule packet, FX-report record) → keccak256 anchored in `EvidenceAnchor`, for settlements, refunds and blocks alike.

## On-chain (HSK Chain mainnet 177)
`CorridorRegistry`, `CorridorEscrow` (USDC.e, EIP-3009 + approve), `EvidenceAnchor`.

## Out of scope
Real KRW collection and HKD payout rails; real operator licensing; production sanctions lists; an official BOK report schema (modelled); trustless receipt verification on chain (relayer is trusted).
