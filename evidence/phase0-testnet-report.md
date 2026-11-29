# Phase 0 (testnet): deploy, fund, verify and run Corridor on HSK Chain testnet

Date: 29 Nov 2026 · Network: HSK testnet, chain 133 (`eth_chainId` = `0x85` via https://testnet.hsk.xyz) · Gas price: 1.001 gwei

## What works
- All four contracts deployed and wired on testnet; the three demo operators are registered on chain.
- Registry, Escrow and EvidenceAnchor sources are **verified** on the testnet explorer (compiler `v0.8.28+commit.7893614a`, confirmed by the explorer).
- The full agent flow ran on testnet for all three cases: 2 settlements (lock → HSP receipt anchored → release → evidence pack anchored), 2 blocked structuring attempts (evidence pack anchored, no money moved), 1 SLA refund (lock → receipt anchored → refund → evidence pack anchored). Exit code 0.
- The proof page (`docs/proof/index.html`) was rebuilt from this run. Headless Chromium clicked **Re-verify against HSK Chain**: it showed ✅ `keccak256(pack) recomputed: 0x4727a738…59fb` and ✅ `anchored on chain`, with the only RPC request going to `https://testnet.hsk.xyz/`. Screenshot: [screenshots/proof-testnet-reverify.png](screenshots/proof-testnet-reverify.png).

## What is labelled / not real
- **Settlement token is the test token tUSDC** (`stablecoinIsTestToken: true` in the deployment file), minted by the deployer. The demo log prints its amounts as "USDC".
- **HSP runs on the local protocol simulator** (`HSP=local-simulator` in the log); the HSP receipt hashes anchored on chain come from the simulator.
- FPS payout and FX rates are simulated (labelled in the log). The memo analysis ran with `CORRIDOR_LLM=off` (keyword heuristic, shown as `intent: heuristic`).

## Addresses
| Role | Address |
| --- | --- |
| Deployer / relayer / anchorer | [`0x3ACB6d0Cb65532A90665330f5FF4CbC0C68Cd185`](https://testnet-explorer.hskchain.net/address/0x3ACB6d0Cb65532A90665330f5FF4CbC0C68Cd185) |
| CorridorRegistry (verified) | [`0x3C921F614118BD88F35E0576f1143aC46aA1870D`](https://testnet-explorer.hskchain.net/address/0x3C921F614118BD88F35E0576f1143aC46aA1870D) |
| CorridorEscrow (verified) | [`0x0752e0d2fCb1b730b264EDeAc46D78a017ea03c7`](https://testnet-explorer.hskchain.net/address/0x0752e0d2fCb1b730b264EDeAc46D78a017ea03c7) |
| EvidenceAnchor (verified) | [`0x635B53339d5F9AA7B0aE778BfAEf9B3082603585`](https://testnet-explorer.hskchain.net/address/0x635B53339d5F9AA7B0aE778BfAEf9B3082603585) |
| Corridor Test USDC, tUSDC (test token, not verified) | [`0xb78c43e7Df50a30D93f33B24De3554C9c286AA13`](https://testnet-explorer.hskchain.net/address/0xb78c43e7Df50a30D93f33B24De3554C9c286AA13) |
| Sender operator "Hanbit Remit (demo)" | [`0xE6fB0784BA1515807fe72CEad1C711a3d9ca6957`](https://testnet-explorer.hskchain.net/address/0xE6fB0784BA1515807fe72CEad1C711a3d9ca6957) |
| Payout A "Victoria Payout (demo)" | [`0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B`](https://testnet-explorer.hskchain.net/address/0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B) |
| Payout B "Harbour Cash (demo)" | [`0xE6a80d670823DBb82a4d4891Ec59b1ACA7F19520`](https://testnet-explorer.hskchain.net/address/0xE6a80d670823DBb82a4d4891Ec59b1ACA7F19520) |

## Deployment and funding transactions (deployer)
Listed from the explorer API (`/api/v2/addresses/0x3ACB…d185/transactions`); all `success`.

| Block | Step | Tx |
| --- | --- | --- |
| 36401332 | deploy tUSDC | [`0x0f0aa971…8b88d4`](https://testnet-explorer.hskchain.net/tx/0x0f0aa971136ade5d8b77079179bb0d9dd77142b913d5b8b28adad3672d8b88d4) |
| 36401334 | deploy CorridorRegistry | [`0xfbb7b960…4f8564`](https://testnet-explorer.hskchain.net/tx/0xfbb7b960c76dd9b8d55491d9a1d9ed9b6d4ea4302c9638ee3e2479be5e4f8564) |
| 36401339 | deploy CorridorEscrow | [`0x6520a8dc…48fc1f`](https://testnet-explorer.hskchain.net/tx/0x6520a8dce5fc0dfe2767a289baf0670a91e063cc08c2aca9483cd4f45e48fc1f) |
| 36401343 | deploy EvidenceAnchor | [`0xc147abb3…031fa6`](https://testnet-explorer.hskchain.net/tx/0xc147abb31fde0b3f045bb9980f32b1a7bf5abfb958571789f3a3702e3e031fa6) |
| 36401345 | registry.setEscrow | [`0x83122f72…7100f3`](https://testnet-explorer.hskchain.net/tx/0x83122f7236f1d8f5de90c586ddd7e93c9785c2fc85bdd4d0b47fffb8047100f3) |
| 36401350 | escrow.setRelayer | [`0x40a96db9…cdfc33`](https://testnet-explorer.hskchain.net/tx/0x40a96db9a53eb443f9dd12e8b9b165513bd8e86135805c7a1bcdc8f92ecdfc33) |
| 36401354 | anchor.setAnchorer | [`0x3e8378e1…370faa`](https://testnet-explorer.hskchain.net/tx/0x3e8378e1a807f3cd3607c295631c62ab8f1812aa445d5b5683f551b36e370faa) |
| 36401356 | registerOperator (sender) | [`0xde7d6804…9faa2a`](https://testnet-explorer.hskchain.net/tx/0xde7d6804bb0b56fc2155c803f004928e3d60ba0208577026bd4d31d5349faa2a) |
| 36401358 | registerOperator (payout A) | [`0x90214b2b…337710`](https://testnet-explorer.hskchain.net/tx/0x90214b2b67f0ef42bd97760b63de384b593f7760e6c5446f75028d2368337710) |
| 36401363 | registerOperator (payout B) | [`0xd50d27a4…467eb8`](https://testnet-explorer.hskchain.net/tx/0xd50d27a4be0ca3a0914f98102c4d83153c6a9e98d34ab479453ad7ad84467eb8) |
| 36401370 | 0.02 HSK gas → sender | [`0xba374b7b…63db07`](https://testnet-explorer.hskchain.net/tx/0xba374b7b0b7536ab8c3341dc0f5297e5488aac64ba42932b48dd26835f63db07) |
| 36401372 | 0.02 HSK gas → payout A | [`0x77658b32…be0d8f`](https://testnet-explorer.hskchain.net/tx/0x77658b3218aae1588b1785e07aad3b7b2cfb2b12fbfeefb6152ceace9cbe0d8f) |
| 36401374 | 0.02 HSK gas → payout B | [`0xa2508055…7e4025`](https://testnet-explorer.hskchain.net/tx/0xa2508055a2e8298c03ff7f415a0b077ae0c6f1ac92891210dfdfd288f97e4025) |
| 36401377 | mint 4,500 tUSDC → sender | [`0xce82b6d8…1fd7ec`](https://testnet-explorer.hskchain.net/tx/0xce82b6d80b148d6244494f8c5c396333ac80aef4c26e3687021a9627981fd7ec) |

The deployer's earlier transaction at block 36400951 ([`0x8389b475…f4d1cf`](https://testnet-explorer.hskchain.net/tx/0x8389b47565cfb94f036b1548b23db738702b49fe6e2f668cb7e82f487ef4d1cf), a self-transfer) predates this run.

## Demo transactions
From [testnet-demo.log](testnet-demo.log) (ANSI stripped).

| Case | Step | Tx |
| --- | --- | --- |
| CR-1795989530-001 | escrow: locked 2177.068215 USDC | [`0x20624a33…24ea2b`](https://testnet-explorer.hskchain.net/tx/0x20624a335f1e70b5de828f18ad9314e4ad287d87b23071489d61d8534024ea2b) |
| CR-1795989530-001 | relayer: HSP receipt anchored | [`0xaa1887d7…5b6662`](https://testnet-explorer.hskchain.net/tx/0xaa1887d7d2bf32fc557084c8dee3ea08b8d4269056aaa0ec30011088a55b6662) |
| CR-1795989530-001 | escrow: released to payout operator | [`0x9922229f…cc40cd`](https://testnet-explorer.hskchain.net/tx/0x9922229faa467fcc818266c5450d9f1aef63e93f4e630ff28081f65c2fcc40cd) |
| CR-1795989530-001 | evidence: Settlement pack 0x4727a738bfe71169… anchored | [`0x97ef26e2…49d487`](https://testnet-explorer.hskchain.net/tx/0x97ef26e21b3a01506eb3e5f8bd0a0573ecfb49fddf5e9175eca331958c49d487) |
| CR-1795989551-101 | escrow: locked 1011.865022 USDC | [`0x130c1344…a66929`](https://testnet-explorer.hskchain.net/tx/0x130c134408aa68a25d34897aa02aa8010fadbc1ed4cdad198c7fda3465a66929) |
| CR-1795989551-101 | relayer: HSP receipt anchored | [`0x0bcfa530…b0a894`](https://testnet-explorer.hskchain.net/tx/0x0bcfa530063850a2c72ec87dc025202af615cea17695c836e78ad284d2b0a894) |
| CR-1795989551-101 | escrow: released to payout operator | [`0x4b9f12f6…d6931a`](https://testnet-explorer.hskchain.net/tx/0x4b9f12f62af4e149eaf82da7d3722955cf80ed64901cdb16f15dcd2077d6931a) |
| CR-1795989551-101 | evidence: Settlement pack 0x1e04adc6cf1db14b… anchored | [`0x39ab1a30…a277c6`](https://testnet-explorer.hskchain.net/tx/0x39ab1a305ec3a90a3a084aaf7e501e2e881e62121c288fc7b63d1ae3caa277c6) |
| CR-1795989551-102 | evidence: Blocked pack 0x6e25cbc5cfc20de1… anchored | [`0xced71494…3a2bc4`](https://testnet-explorer.hskchain.net/tx/0xced7149436b83d0a33512232f40ce8ed5f6b527dc7165e16671a9b5cfa3a2bc4) |
| CR-1795989551-103 | evidence: Blocked pack 0x1781cbb08f755b5a… anchored | [`0x8f4f7c7f…b8403d`](https://testnet-explorer.hskchain.net/tx/0x8f4f7c7f7f1f8d17158b3e7943d2c8b152db527063cd64a6a2f283a910b8403d) |
| CR-1795989579-201 | escrow: locked 870.827286 USDC | [`0xfb761193…5e577d`](https://testnet-explorer.hskchain.net/tx/0xfb7611938367e77e086ea13760c4812aa9dadbc453ec3389a8d03b9f295e577d) |
| CR-1795989579-201 | relayer: HSP receipt anchored | [`0x1ab495ec…1cbd73`](https://testnet-explorer.hskchain.net/tx/0x1ab495ecbb381995a49b1d038fbb0f45365cc7cff3230c4b4bfb30ed271cbd73) |
| CR-1795989579-201 | escrow: refunded to sender after SLA | [`0xbd1272a9…011ff8`](https://testnet-explorer.hskchain.net/tx/0xbd1272a96c7f5d281a7820d0b2b45bd5973abc98c216242918c416b7fa011ff8) |
| CR-1795989579-201 | evidence: Refund pack 0x282b8ef711b049c0… anchored | [`0xf5404774…aa82ec`](https://testnet-explorer.hskchain.net/tx/0xf5404774ffa3ca866b4e08ff8abaca95cc72774f88f93e93b6af8cfaa2aa82ec) |

Cases: `-001` SME invoice (settled), `-101` structuring attempt part 1 (allowed, settled), `-102` / `-103` parts 2 and 3 (blocked), `-201` payout operator misses the 90 s SLA (refunded). On-chain record for Victoria Payout (demo) after the run: settled=2, refunded=1.

## Gas spent
Deployer: 0.1 → 0.0343 HSK (deploy, wiring, 3 × 0.02 HSK to operators, demo relayer/anchor txs). Operators after the run: sender 0.0192, payout A 0.0198, payout B 0.02 HSK.

## Commands
```bash
# network check (after adding HSK hosts to the environment allowlist)
curl -s -X POST https://testnet.hsk.xyz -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}'        # → "0x85"
cd contracts && npm install && npx hardhat test                            # 10 passing
npx hardhat run scripts/status.js --network hashkeyTestnet                 # deployer 0.1 HSK, gas 1.001 gwei
USE_TEST_TOKEN=1 npx hardhat run scripts/deploy.js --network hashkeyTestnet # → deployments/hashkeyTestnet.json
GAS_PER_OPERATOR=0.02 npx hardhat run scripts/fund.js --network hashkeyTestnet
npx hardhat verify --network hashkeyTestnet <addr> <args>                  # fails: explorer 413 (feedback #9)
NODE_USE_ENV_PROXY=1 node scripts/verify-blockscout.js hashkeyTestnet       # → testnet-verify.log
cd ../agent && npm install
CORRIDOR_NETWORK=testnet CORRIDOR_SLA_SECONDS=90 CORRIDOR_LLM=off npm run demo   # → testnet-demo.log
npm run snapshot                                                           # docs/proof/index.html, network=testnet
npm test && npx tsc --noEmit                                               # 11 passing, typecheck clean
```

The verify log ([testnet-verify.log](testnet-verify.log)) is from a re-run after the first submission, so the three contracts show "already verified"; the first submissions returned `Pass - Verified` from `checkverifystatus`.
