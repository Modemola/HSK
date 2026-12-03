# Corridor

### AI agents that settle Korea→Hong Kong stablecoin transfers for licensed remitters, with HSP compliance proofs on HSK Chain

> Corridor lets licensed money-transfer companies send stablecoin payments from Korea to Hong Kong. Their AI agents refuse transfers that were split to dodge reporting, prove every payment was sanctions-screened, and leave a receipt any auditor can check on HSK Chain.

**It's not a mock.** Real transactions on HSK Chain testnet: an evidence pack [anchored on chain](https://testnet-explorer.hskchain.net/tx/0x97ef26e21b3a01506eb3e5f8bd0a0573ecfb49fddf5e9175eca331958c49d487) after the escrow [released](https://testnet-explorer.hskchain.net/tx/0x9922229faa467fcc818266c5450d9f1aef63e93f4e630ff28081f65c2fcc40cd) to the payout operator. Full run: [evidence/phase0-testnet-report.md](evidence/phase0-testnet-report.md). Mainnet deploy on demo-team selection; see [Known limits](#known-limits).

**Built for** HSK Chain Horizon Hackathon · Seoul · **Track** Agent Payments & A2A Settlement · **Team** @Modemola · **License** MIT

**Live proof page:** [https://corridor-silk.vercel.app](https://corridor-silk.vercel.app) (mirror: [GitHub Pages](https://modemola.github.io/hsk/proof/); [source](docs/proof/index.html)) · **Demo video:** [2:58, captions, recorded from the live product](https://modemola.github.io/hsk/demo/corridor-demo.mp4) ([captions](docs/demo/captions.md)) · **Chain:** HSK Chain testnet (133) now; mainnet (177) on demo-team selection

**Fastest way to judge this:** [open the proof page](https://corridor-silk.vercel.app) and read the three-step story at the top (allowed → blocked split → refund, each linked to its testnet transaction), then press **Re-verify against HSK Chain**: your browser re-hashes the evidence pack and checks its anchor on HSK testnet. No wallet, no server. The **Try the compliance rules** panel runs the same deterministic rules on your own input, locally in the browser (not on chain). Or run `cd agent && npm install && npm run demo` (no keys needed).

## Try it in two minutes
| Do this | You'll see |
|---|---|
| Open the [proof page](https://corridor-silk.vercel.app) | Counts from the recorded testnet run, then three steps: a transfer settled through HSP, a split transfer blocked, a refund after a missed deadline. Each step links to its HSK testnet transaction |
| Press **Open case** on step 2, then **Re-verify against HSK Chain** | Your browser re-hashes the evidence pack and asks `EvidenceAnchor` on HSK testnet, then explains in plain words what was checked and what it does not prove |
| Press a preset in **Try the compliance rules** (try "Near threshold" twice) | ALLOW, ALLOW_WITH_TRAVEL_RULE, HOLD or BLOCK with the findings, computed locally by the same rules (not on chain) |
| Read **What is real and what is simulated** at the bottom | Which layers are real contracts, which run on the HSP simulator, and which are simulated |

---

## The problem
Korea's amended FX Transactions Act brings cross-border virtual-asset transfers under registration and reporting from December 2026, and Hong Kong applies the Travel Rule to transfers of HK$8,000 or more. Stablecoins settle in seconds, but the compliance evidence (who was screened, by whom, and whether a transfer was split to stay under the threshold) is assembled separately, after the fact. That gap is how illegal crypto FX ("hwanchigi") works, and it's why licensed remitters can't use stablecoin rails with confidence.

## What Corridor does
Each licensed operator runs an agent. The sending operator's agent checks every transfer for structuring and sanctions risk, runs a quote auction among Hong Kong payout operators, and pays the winner through **HSP's compliant payment profile**, which requires KYC and sanctions attestations. The payout operator's agent verifies the payment itself. Value moves through an escrow on HSK Chain that releases only after the HSP receipt is anchored and the payout is confirmed, and refunds automatically if the payout misses its deadline. Every decision, including refusals, leaves an evidence pack whose hash is on chain.

## How it works
1. **Compliance Agent:** sanctions screening; structuring across one sender's linked transfers and smurfing across many senders; Travel-Rule threshold; Claude reads the memo for evasion intent (Korean or English). Deterministic rules decide ALLOW / HOLD / BLOCK.
2. **Quote auction:** Payout Agents registered in `CorridorRegistry` quote HKD for the USDC.e amount.
3. **HSP pre-flight:** any payee the HSP issuer won't attest `attests:sanctions` is excluded before money moves, even the cheapest.
4. **HSP compliant payment:** the mandate requires `attests:kyc` + `attests:sanctions` and is bound to the quote hash. The payout operator runs the HSP verifier as relying party: `ACCEPT` / `POLICY` / `PERMANENT`.
5. **Settles on HSK Chain:** `CorridorEscrow` locks USDC.e keyed to the HSP payment id. The relayer anchors the ACCEPTed receipt hash, the payout operator confirms HKD delivery, and the escrow releases. If the SLA lapses, anyone can trigger a refund to the sender, and the receipt stays attached.
6. **Evidence:** `EvidenceAnchor` stores keccak256 of each pack: compliance findings and narrative, auction, HSP mandate, receipt and attestation digests, an IVMS101-style Travel-Rule packet and a modelled BOK FX-report record.

## Why HSP and HSK Chain are essential
The brief asks for agents where "Payment Agent takes receiving agent's terms → creates Payment Mandate → wallet signature → HSP Gateway verifies and executes on-chain payment." Corridor is that loop with a regulated counterparty on each side:
- the receiving agent's **terms** are its signed quote;
- the **Payment Mandate** is HSP's, with compliance capabilities required in it;
- the **verification** is HSP's subset rule, run independently by the receiving agent;
- **execution** settles in USDC.e on HSK Chain.

Remove HSP and the attestations, the verifier decision and the receipt that unlocks the escrow are gone. Remove HSK Chain and there's no escrow, operator registry or evidence anchor.

## Live deployments
**HSK testnet (chain 133)**, deployed 29 Nov 2026 by [`0x3ACB…d185`](https://testnet-explorer.hskchain.net/address/0x3ACB6d0Cb65532A90665330f5FF4CbC0C68Cd185) ([`contracts/deployments/hashkeyTestnet.json`](contracts/deployments/hashkeyTestnet.json)):

| Contract | Address | Source |
| --- | --- | --- |
| CorridorRegistry | [`0x3C921F61…870D`](https://testnet-explorer.hskchain.net/address/0x3C921F614118BD88F35E0576f1143aC46aA1870D) | verified |
| CorridorEscrow | [`0x0752e0d2…03c7`](https://testnet-explorer.hskchain.net/address/0x0752e0d2fCb1b730b264EDeAc46D78a017ea03c7) | verified |
| EvidenceAnchor | [`0x635B5333…3585`](https://testnet-explorer.hskchain.net/address/0x635B53339d5F9AA7B0aE778BfAEf9B3082603585) | verified |
| Corridor Test USDC (tUSDC, **test token**) | [`0xb78c43e7…AA13`](https://testnet-explorer.hskchain.net/address/0xb78c43e7Df50a30D93f33B24De3554C9c286AA13) | not verified (explorer 413, see feedback #9) |

Operator wallets (derived from the deployer key, see `contracts/scripts/wallets.js`): sender [`0xE6fB…6957`](https://testnet-explorer.hskchain.net/address/0xE6fB0784BA1515807fe72CEad1C711a3d9ca6957), payout A [`0xd7A4…aC1B`](https://testnet-explorer.hskchain.net/address/0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B), payout B [`0xE6a8…9520`](https://testnet-explorer.hskchain.net/address/0xE6a80d670823DBb82a4d4891Ec59b1ACA7F19520).

**HSK mainnet (chain 177):** _pending demo-team selection_. Settlement asset there: USDC.e [`0x054ed458…8D0a`](https://hsk.blockscout.com/address/0x054ed45810DbBAb8B27668922D110669c9D88D0a).

## Run it yourself
```bash
# no keys, no wallet: local chain + HSP local simulator
cd contracts && npm install && npx hardhat test        # 10 tests
cd ../agent && npm install && npm test                  # 21 tests
npx tsc --noEmit                                        # typecheck
npm run demo                                            # 3 scenarios, 5 cases end to end (starts its own local chain)
npm run console                                         # http://localhost:4177
npm run snapshot                                        # local run → .corridor-data/proof-local.html
```

On HSK testnet (free: claim testnet HSK for the deployer at the HashKey faucet), with `DEPLOYER_PRIVATE_KEY` set:
```bash
cd contracts
USE_TEST_TOKEN=1 npx hardhat run scripts/deploy.js --network hashkeyTestnet   # tUSDC test token until the HSP faucet is live
npx hardhat run scripts/fund.js --network hashkeyTestnet
npx hardhat compile && node scripts/verify-blockscout.js hashkeyTestnet           # explorer verification (see feedback #9)
cd ../agent && CORRIDOR_NETWORK=testnet CORRIDOR_SLA_SECONDS=90 npm run demo && npm run snapshot
```

On HSK mainnet (fund the deployer with about 4 to 5 HSK and 1 USDC.e; USDC.e is locked at 1/10,000 of the displayed value, a few cents in total). Rehearse first on a local fork of mainnet. No funds are needed, and it uses a throwaway key ([evidence/mainnet-fork-report.md](evidence/mainnet-fork-report.md)):
```bash
scripts/rehearse-mainnet-fork.sh                              # fork of chain 177 + real USDC.e: deploy, fund, full demo
cd contracts
npx hardhat run scripts/status.js --network hashkeyMainnet   # balances
npx hardhat run scripts/deploy.js --network hashkeyMainnet   # deploy + register operators
SENDER_USDC=1 npx hardhat run scripts/fund.js --network hashkeyMainnet   # gas + 1 USDC.e to operators
cd ../agent && CORRIDOR_NETWORK=mainnet CORRIDOR_SLA_SECONDS=90 npm run demo && npm run snapshot
```

`npm run snapshot` only replaces `docs/proof/index.html` for an HSK Chain run (testnet or mainnet); a local-chain run writes `.corridor-data/proof-local.html`, so the published proof can't be overwritten by accident. These commands were run on a fresh clone on 30 Nov ([evidence/phase4-report.md](evidence/phase4-report.md)).

With the organisers' HSP sandbox: install `@hsp/sdk` from their repo and set `HSP_COORDINATOR_URL`, `HSP_API_KEY`, `HSP_ISSUER_URL`, `HSP_PRIVATE_KEY`, `HSP_ADAPTER_ADDRESS` and `HSP_TRUSTED_ISSUERS` (see `.env.example`). The agent switches from the simulator automatically.

## Known limits
- **Testnet only so far.** All three scenarios ran on HSK testnet (chain 133) on 29 Nov. Mainnet is required to claim prizes and is planned once we're selected as a demo team. On 1 Dec the full mainnet path was **rehearsed on a local fork of chain 177** with the real USDC.e: deploy, fund, 2 settled, 2 blocked, 1 refunded ([evidence/mainnet-fork-report.md](evidence/mainnet-fork-report.md)). A fork is not mainnet; no mainnet transaction exists yet.
- **On testnet the settlement token is "Corridor Test USDC" (tUSDC)**, a mintable test token, until the HSP sandbox faucet provides testnet USDC. It's labelled in the console and the deployment file; the demo log prints amounts as "USDC". Mainnet uses real USDC.e.
- **tUSDC source isn't verified on the explorer**: its inputs exceed the testnet explorer's request-size limit (feedback #9). Registry, Escrow and EvidenceAnchor are verified.
- **HSP runs on the local protocol simulator** until the organisers share the SDK and sandbox. The simulator follows the official guide's wire objects, subset rule and outcome classes, and is labelled `local-simulator` everywhere. `agent/src/hsp/coordinator.ts` targets the real SDK, but its field mapping is UNVERIFIED until the SDK is available. Sandbox access was requested from the organisers by email (hsp_hackathon, 29 Nov) and in the hackathon Telegram; no credentials had arrived at submission time. The HashKey Merchant docs now list hashkey-testnet USDC as `0x8FE3cB719Ee4410E236Cd6b72ab1fCDC06eF53c6` (6 decimals, EIP-3009; checked on chain 1 Dec); it replaces tUSDC once the deployer holds some (feedback #12).
- **The HSP gateway client is built but has not run live.** `agent/src/hsp/merchant.ts` implements HashKey Merchant's documented Cart Mandate, ES256K merchant JWT, HMAC request signing, payment query and webhook verification. It has 7 tests checked against the docs' own examples. `npm run hsp:merchant` builds and signs a real order for a recorded quote (dry run: [evidence/hsp-merchant-dryrun.log](evidence/hsp-merchant-dryrun.log)). Sending needs merchant credentials from HashKey operations, which we don't have (feedback #14).
- **HSP is documented on testnet only**, so mainnet escrow and testnet HSP are linked by a **trusted relayer** that anchors the ACCEPTed receipt hash.
- **Simulated:** KRW collection, HKD payout (FPS), FX rates, operator licences. **Modelled:** the Travel-Rule packet (IVMS101-style) and the Korean FX-report record (the official schema isn't public).
- **Demo sanctions watch-list.** Production screening comes from the HSP issuer and the operator's provider.
- **Memo analysis uses a keyword heuristic** unless `ANTHROPIC_API_KEY` is set. The console shows which ran for each case.
- **The proof page's "Try the compliance rules" panel is a browser port**, not the agent itself: it runs the deterministic rules and the keyword heuristic locally (no Claude, no chain, nothing recorded), uses a fixed demo beneficiary and assumes the sender's KYC data is on file unless unticked. `agent/test/browser-rules.test.ts` runs the page's port and requires results identical to `ComplianceAgent`.
- Not audited.

## Evidence
[`evidence/`](evidence/): phase reports, test logs (10/10 contracts, 21/21 agent), the full local and testnet demo logs, the testnet deployment report and console screenshots.

## Feedback for HashKey
See [feedback.md](feedback.md): 14 findings ranked by severity, verified against mainnet and the HSP docs source.

## Repository
| Path | What |
| --- | --- |
| `contracts/` | Solidity + Hardhat: registry, escrow (approve + EIP-3009), evidence anchor, tests, deploy/fund/status scripts |
| `agent/src/hsp/` | HSP types, relying-party verifier, local simulator, `@hsp/sdk` adapter, HashKey Merchant gateway client (`merchant.ts`) |
| `agent/src/compliance/` | rules, Claude intent analysis, Compliance Agent |
| `agent/src/agents/` | Sender Agent, Payout Agent, ledger |
| `agent/src/evidence/` | evidence pack, Travel-Rule packet, FX-report record |
| `agent/src/console/` | auditor console and static proof-page builder |
| `hack.md`, `prd.md`, `design.md`, `CLAUDE.md`, `docs/PRD-DELTA.md` | brief, product, design, AI rules, plan changes |
| `docs/PITCH.md`, `SUBMISSION_CHECKLIST.md`, `docs/build-in-public.md` | demo script, submission, posts |
