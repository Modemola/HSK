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
- All four wallets hold 0 HSK and 0 USDC.e on mainnet. Deploying needs about 3 HSK of gas at 500 gwei; the full demo about 2 HSK more, plus ~4.5 USDC.e for the sender.

## Commands
```bash
cd contracts && npx hardhat run scripts/status.js --network hashkeyMainnet
```
