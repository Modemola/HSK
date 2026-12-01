# Build-in-Public drafts (tag @HSKChain, #HSKChainHorizon)

Rules for every post: link the proof page or a tx, call the HSP part "local simulator" until a live gateway run exists, and claim mainnet only after the deploy.

**1 · The problem (post now)**
> Korea's new rules on cross-border crypto transfers start in December. Hong Kong's Travel Rule kicks in at HK$8,000.
>
> What happens when someone sends HK$7,900 three times?
>
> We're building Corridor for @HSKChain Horizon Seoul: AI agents for licensed remitters that catch that and prove every payment was screened. 🧵 #HSKChainHorizon

**2 · Verify it yourself (post now, with the proof page link)**
> Don't trust our demo. Check it.
>
> Open https://modemola.github.io/hsk/proof/, pick any case and press Re-verify. Your browser re-hashes the evidence pack and asks our EvidenceAnchor contract on @HSKChain testnet whether it's anchored. No wallet, no server.
>
> Or type your own transfer into "Try the compliance rules". #HSKChainHorizon [screenshot of the "Verified on HSK testnet" stamp]

**3 · Structuring caught (with the blocked-case screenshot)**
> Memo: "신고 안 되게 세 번 나눠서 보내요". In English: "sending in three parts so it isn't reported".
>
> Corridor's compliance agent linked the transfers (HK$23,700 in 72h), blocked #2 and #3, and anchored the refusal on @HSKChain testnet so an auditor can verify it later: [tx 0x8f4f…403d link] #HSKChainHorizon

**4 · Compliance over price (with the auction screenshot)**
> Corridor's agents run a payout auction. The cheapest quote lost because its operator had no sanctions attestation, so the sending agent dropped it before any money moved. The receiving agent then ran the HSP verifier itself: ACCEPT.
>
> HSP runs on our local protocol simulator until sandbox access arrives; the escrow release is real on @HSKChain testnet: [tx 0x9922…40cd link] #HSKChainHorizon

**5 · Feedback (with feedback.md)**
> We wrote up 14 findings from building on HSP and @HSKChain, each marked as verified by us or reported by others, with repro steps: two testnet USDCs, explorer verification limits, the undocumented payer API for agent payments, and more. Hope it helps the next builders. [link to feedback.md] #HSKChainHorizon

**6 · Mainnet (only after the deploy)**
> Corridor is live on @HSKChain mainnet. Escrow releases only after the HSP receipt is anchored and the payout is confirmed. If the payout misses its SLA, the sender gets a refund with the compliance proofs attached.
>
> Tx: [blockscout link] #HSKChainHorizon
