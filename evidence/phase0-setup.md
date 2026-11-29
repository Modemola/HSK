# Phase 0: setup

**Date:** 29 Nov 2026

## What works
- HSK Chain mainnet RPC reachable: `eth_chainId` = `0xb1` (177), block ~30,795,318.
- Testnet RPC reachable: chain 133, block ~36,375,558.
- Explorer `hsk.blockscout.com` returns 200.
- Hardhat works against both networks (`scripts/status.js`), with the proxy mapping in `hardhat.config.js`.
- USDC.e on mainnet checked live: `name()` "Bridged USDC", `version()` "2", 6 decimals; `DOMAIN_SEPARATOR` matches that domain.

## Wallets
Operator wallets are derived from `DEPLOYER_PRIVATE_KEY` (`contracts/scripts/wallets.js`). Only addresses are ever printed:

| Role | Address |
|---|---|
| deployer / relayer | `0x3ACB6d0Cb65532A90665330f5FF4CbC0C68Cd185` |
| sender operator | `0xE6fB0784BA1515807fe72CEad1C711a3d9ca6957` |
| payout A (Victoria) | `0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B` |
| payout B (Harbour Cash) | `0xE6a80d670823DBb82a4d4891Ec59b1ACA7F19520` |

## Blocked
- All four wallets hold 0 HSK on mainnet and testnet. The team can't fund mainnet now, so the plan is testnet first (PRD-DELTA 7). This needs a faucet claim for the deployer; testnet gas is 1 gwei, so the whole run costs about 0.01 test HSK.

## Commands
```bash
cd contracts && npx hardhat run scripts/status.js --network hashkeyMainnet
```
