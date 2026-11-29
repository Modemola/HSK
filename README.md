# Corridor

### AI agents that settle Korea→Hong Kong stablecoin transfers for licensed remitters, with HSP compliance proofs on HSK Chain

> Corridor lets licensed money-transfer companies send stablecoin payments from Korea to Hong Kong. Their AI agents refuse transfers that were split to dodge reporting, prove every payment was sanctions-screened, and leave a receipt any auditor can check on HSK Chain.

**Built for** HSK Chain Horizon Hackathon · Seoul · **Track** Agent Payments & A2A Settlement · **Team** @Modemola · **License** MIT

**Live proof page:** [`docs/proof/index.html`](docs/proof/index.html) · **Demo video:** _to be recorded_ · **Chain:** HSK Chain mainnet (177)

**It's not a mock.** Real transactions on HSK Chain: _testnet run pending a faucet claim (free); mainnet deploy on demo-team selection. See [Known limits](#known-limits). Every step already runs on a local EVM chain from one command._

**Fastest way to judge this:** open [`docs/proof/index.html`](docs/proof/index.html) and press **Re-verify against HSK Chain**. No wallet, no server. Or run `cd agent && npm install && npm run demo` (no keys needed).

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
| Contract | Address |
| --- | --- |
| CorridorRegistry | _pending mainnet deploy_ |
| CorridorEscrow | _pending mainnet deploy_ |
| EvidenceAnchor | _pending mainnet deploy_ |
| USDC.e (settlement asset, HashKey) | [`0x054ed458…8D0a`](https://hsk.blockscout.com/address/0x054ed45810DbBAb8B27668922D110669c9D88D0a) |

Operator wallets (derived from the deployer key, see `contracts/scripts/wallets.js`): sender [`0xE6fB…6957`](https://hsk.blockscout.com/address/0xE6fB0784BA1515807fe72CEad1C711a3d9ca6957), payout A [`0xd7A4…aC1B`](https://hsk.blockscout.com/address/0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B), payout B [`0xE6a8…9520`](https://hsk.blockscout.com/address/0xE6a80d670823DBb82a4d4891Ec59b1ACA7F19520).

## Run it yourself
```bash
# no keys, no wallet: local chain + HSP local simulator
cd contracts && npm install && npx hardhat test        # 10 tests
cd ../agent && npm install && npm test                  # 11 tests
npm run demo                                            # 3 cases end to end
npm run console                                         # http://localhost:4177
npm run snapshot                                        # rebuild docs/proof/index.html
```

On HSK testnet (free: claim testnet HSK for the deployer at the HashKey faucet), with `DEPLOYER_PRIVATE_KEY` set:
```bash
cd contracts
USE_TEST_TOKEN=1 npx hardhat run scripts/deploy.js --network hashkeyTestnet   # tUSDC test token until the HSP faucet is live
npx hardhat run scripts/fund.js --network hashkeyTestnet
cd ../agent && CORRIDOR_NETWORK=testnet CORRIDOR_SLA_SECONDS=90 npm run demo && npm run snapshot
```

On HSK mainnet (about 5 HSK of gas; USDC.e locked at 1/10,000 of the displayed value, a few cents in total):
```bash
cd contracts
npx hardhat run scripts/status.js --network hashkeyMainnet   # balances
npx hardhat run scripts/deploy.js --network hashkeyMainnet   # deploy + register operators
npx hardhat run scripts/fund.js   --network hashkeyMainnet   # gas + USDC.e to operators
cd ../agent && CORRIDOR_NETWORK=mainnet CORRIDOR_SLA_SECONDS=90 npm run demo && npm run snapshot
```

With the organisers' HSP sandbox: install `@hsp/sdk` from their repo and set `HSP_COORDINATOR_URL`, `HSP_API_KEY`, `HSP_ISSUER_URL`, `HSP_PRIVATE_KEY`, `HSP_ADAPTER_ADDRESS` and `HSP_TRUSTED_ISSUERS` (see `.env.example`). The agent switches from the simulator automatically.

## Known limits
- **No public-chain transaction yet.** The plan is testnet now (free) and mainnet once selected as a demo team, which is what the brief requires to claim. The deployer `0x3ACB…d185` is waiting on a testnet faucet claim. Contracts are tested; deploy, fund and status scripts are ready for both networks.
- **On testnet the settlement token is "Corridor Test USDC" (tUSDC)** until the HSP sandbox faucet provides testnet USDC. It's labelled in the console. Mainnet uses real USDC.e.
- **HSP runs on the local protocol simulator** until the organisers share the SDK and sandbox. The simulator follows the official guide's wire objects, subset rule and outcome classes, and is labelled `local-simulator` everywhere. `agent/src/hsp/coordinator.ts` targets the real SDK, but its field mapping is UNVERIFIED until the SDK is available.
- **HSP is documented on testnet only**, so mainnet escrow and testnet HSP are linked by a **trusted relayer** that anchors the ACCEPTed receipt hash.
- **Simulated:** KRW collection, HKD payout (FPS), FX rates, operator licences. **Modelled:** the Travel-Rule packet (IVMS101-style) and the Korean FX-report record (the official schema isn't public).
- **Demo sanctions watch-list.** Production screening comes from the HSP issuer and the operator's provider.
- **Memo analysis uses a keyword heuristic** unless `ANTHROPIC_API_KEY` is set. The console shows which ran for each case.
- Not audited.

## Evidence
[`evidence/`](evidence/): phase reports, test logs (10/10 contracts, 11/11 agent), the full local demo log and console screenshots.

## Feedback for HashKey
See [feedback.md](feedback.md): 10 findings ranked by severity, verified against mainnet and the HSP docs source.

## Repository
| Path | What |
| --- | --- |
| `contracts/` | Solidity + Hardhat: registry, escrow (approve + EIP-3009), evidence anchor, tests, deploy/fund/status scripts |
| `agent/src/hsp/` | HSP types, relying-party verifier, local simulator, `@hsp/sdk` adapter |
| `agent/src/compliance/` | rules, Claude intent analysis, Compliance Agent |
| `agent/src/agents/` | Sender Agent, Payout Agent, ledger |
| `agent/src/evidence/` | evidence pack, Travel-Rule packet, FX-report record |
| `agent/src/console/` | auditor console and static proof-page builder |
| `hack.md`, `prd.md`, `design.md`, `CLAUDE.md`, `docs/PRD-DELTA.md` | brief, product, design, AI rules, plan changes |
| `docs/PITCH.md`, `SUBMISSION_CHECKLIST.md`, `docs/build-in-public.md` | demo script, submission, posts |
