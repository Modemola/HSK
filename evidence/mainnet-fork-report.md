# Mainnet-fork rehearsal (1 Dec 2026)

**What this is:** the exact mainnet deploy and demo path, run against a **local Hardhat fork of HSK mainnet** (chain 177), using the real USDC.e contract (`0x054e…8D0a`) and mainnet state. A throwaway key was used and nothing was sent to mainnet. It is a rehearsal, not the mainnet deployment the rules require, which is still pending (see the README's Known limits).

**Why:** the real run can't happen from the build environment. The environment's `DEPLOYER_PRIVATE_KEY` holds an address rather than a key, and the deployer has 0 HSK / 0 USDC.e on mainnet (read via `eth_getBalance` / `balanceOf`, 1 Dec). The rehearsal makes sure the mainnet run works the first time once those are fixed.

## Command
```
scripts/rehearse-mainnet-fork.sh [out-dir]
```
The script:
1. forks `mainnet.hsk.xyz` with interval mining;
2. `fork-fund.js` gives the throwaway deployer HSK and 10 USDC.e from an impersonated holder, and refuses to run unless the node is a Hardhat fork;
3. runs the unchanged `deploy.js` and `fund.js`;
4. runs `npm run demo` with `CORRIDOR_NETWORK=mainnet`, writing its data to the output directory, never to `.corridor-data`.

## Result ([mainnet-fork-rehearsal.log](mainnet-fork-rehearsal.log))
| Step | Result |
|---|---|
| Fork | chain 177 at block 30,876,699 (`0x1d7201b`) |
| deploy.js | Registry, Escrow, EvidenceAnchor deployed against real USDC.e; 3 operators registered; `stablecoinIsTestToken: false` |
| fund.js | 0.6 HSK to each operator, 4.5 USDC.e to the sender |
| Demo, value scale 1/10,000 | 001 SETTLED, 101 SETTLED, 102 BLOCKED, 103 BLOCKED, 201 REFUNDED after the 90 s SLA; 5 evidence packs anchored |
| On-chain operator record | Victoria Payout: settled = 2, refunded = 1, volume 0.318894 USDC.e |

**Bug found and fixed.** Scenario 3's refund reverted with `NotExpired()` on the first fork run. The demo slept on the wall clock, but the contract compares `block.timestamp` with the deadline, and a fork with no new blocks doesn't advance its clock. The demo now waits until **chain time** passes the deadline (`agent/src/demo/run.ts`), and the fork mines every 2 s. On the testnet run this was hidden because blocks kept coming.

## Budget for the real mainnet run (from the rehearsal)
- Deploy + register 3 operators: 0.80 to 1.15 HSK of gas (two fork runs at forked gas prices).
- `fund.js` sends 0.6 HSK to each of 3 operators (1.8 HSK; whatever they don't spend stays in our wallets).
- USDC.e: the demo locks 0.41 USDC.e in total at 1/10,000 scale, and the refunded 0.087 comes back. Run `SENDER_USDC=1 npx hardhat run scripts/fund.js --network hashkeyMainnet` instead of the 4.5 default.
- **Fund the deployer with about 4 HSK and 1 USDC.e.** The README's "about 5 HSK" leaves margin.

## Not covered
- The real network's block timing, gas spikes, and Blockscout verification of the mainnet contracts.
- HSP still runs on the labelled local simulator.
