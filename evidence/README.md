# Evidence

Phase reports, logs and screenshots. Nothing here is hand-written output: logs are captured from the commands listed in each report.

| Phase | Report | Status |
|---|---|---|
| 0 · setup | [phase0-setup.md](phase0-setup.md) | Chain access verified |
| 0 · testnet deploy + run | [phase0-testnet-report.md](phase0-testnet-report.md) | ✅ deployed, 3 of 4 verified, 3 cases run on HSK testnet (29 Nov); mainnet pending selection |
| 1 · contracts | [phase1-contracts.md](phase1-contracts.md) | ✅ 10/10 tests |
| 2 · end-to-end flow | [phase2-flow.md](phase2-flow.md) | ✅ local chain and HSK testnet; mainnet run pending |
| 3 · console | [phase3-console.md](phase3-console.md) | ✅ |
| Mainnet-fork rehearsal | [mainnet-fork-report.md](mainnet-fork-report.md) | ✅ full demo on a local fork of chain 177 with real USDC.e; found and fixed the SLA wait bug; mainnet itself pending |
| HSP gateway client | [hsp-gateway-report.md](hsp-gateway-report.md) | ✅ built and tested against the official docs; live call needs merchant credentials |
| 4 · proof page, fresh clone | [phase4-report.md](phase4-report.md) | ✅ story + Try-it, 390/1400 px checked, fresh clone passes |

Logs: [contracts-tests.log](contracts-tests.log) · [agent-tests.log](agent-tests.log) · [local-demo.log](local-demo.log) · [testnet-demo.log](testnet-demo.log) · [testnet-verify.log](testnet-verify.log)

