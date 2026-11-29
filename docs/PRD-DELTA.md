# PRD deltas

Numbered changes where reality differed from `prd.md`.

1. **HSP runs on testnet only (26 Nov).** The HashFans HSP guide documents only an organiser-hosted sandbox Coordinator on `hashkey-testnet`; no chain-177 Coordinator is documented. Corridor therefore runs HSP on testnet and the escrow on mainnet, linked by a trusted relayer that anchors the ACCEPTed receipt hash. A custom devkit adapter would remove the relayer once mainnet HSP exists.
2. **HSP SDK not yet available (26 Nov).** The `@hsp/sdk` repository is shared with teams "a few days" after the sandbox is deployed. Until then the demo uses a local protocol simulator with the same wire objects and subset rule, labelled `local-simulator` everywhere it appears. `agent/src/hsp/coordinator.ts` wires the official SDK when credentials arrive.
3. **Pre-flight attestation check added (26 Nov).** Not in the original PRD. The Sender Agent asks the issuer which capabilities it will attest for each payee *before* paying, so a non-screened payee is excluded without any money moving. A REJECT after payment would have needed a refund on the HSP leg.
4. **No HSKSwap leg (26 Nov).** The only liquid pool is WHSK/USDT and USDT is the wrong rail for a Korean regulatory audience, so the settlement asset stays USDC.e.
5. **Name screening tightened (26 Nov).** Tests showed a substring match flagged "Kim" against "Kim Jong Chol". Screening now requires every token of the listed name.
6. **Value scaling on mainnet (26 Nov).** Real KRW amounts are shown; on-chain locks use `CORRIDOR_VALUE_SCALE` (default 0.001 on mainnet) so the full demo costs about 4 USDC.e. The console shows the scale.
