# Feedback for HashKey Chain / HSP

What we hit while building Corridor (Track 2) between 25 Nov and 3 Dec 2026, ranked by severity. Each item says whether **we verified it** or it was **reported by other teams** (unverified by us), and how to reproduce it.

## High

### 1. HSP SDK and sandbox not available during most of the build window (verified)
The HSP developer guide says the SDK repo, Coordinator URL, API key and faucet are "shared once the sandbox has been deployed — typically a few days later". As of 29 Nov (documentation commit `64ac108`), §12 still lists `<REPO_URL>`, `<COORDINATOR_URL>`, `<API_KEY>` and `<FAUCET_URL>` as placeholders, with the deadline on 3 Dec.
- **Impact:** teams can't integrate the official SDK until the final days. Most public Track 2 repos mock HSP instead.
- **Repro:** `curl https://raw.githubusercontent.com/HashkeyHSK/documentation/main/contents/docs/HSP/index.mdx | sed -n 305,320p`
- **Suggestion:** publish the sandbox on day 1, or publish `@hsp/core` types and the verifier on npm early so teams can code against real types.

### 2. Prizes require mainnet, but HSP is documented only on testnet (verified)
The brief requires HSK mainnet deployment to claim prizes. The HSP guide documents only `hashkey-testnet`, and no chain-177 Coordinator or adapter address is published.
- **Impact:** every Track 2 team has to bridge testnet HSP to mainnet contracts. We did it with a trusted relayer that anchors the ACCEPTed receipt hash, and disclose it.
- **Suggestion:** publish a mainnet adapter address (even observation-only), or state explicitly that testnet HSP plus mainnet contracts meets the rule.

### 3. Two different products are both called "HSP" (verified)
The brief links the HashKey Merchant docs: Cart Mandate, HMAC-SHA256 request signing, ES256K merchant JWT, registration via email. HashFans "Building on HSP" describes a different stack: Coordinator, `@hsp/sdk`, EIP-712 payer mandates, attestations, `HSPVerifier`.
- **Impact:** teams spend time on the wrong surface, and it's unclear which earns the "official products" bonus.
- **Suggestion:** one paragraph in the brief saying which surface is in scope and how the two relate.

## Medium

### 4. USDC.e EIP-712 domain is undocumented and `eip712Domain()` is missing (verified)
USDC.e on chain 177 (`0x054ed45810DbBAb8B27668922D110669c9D88D0a`) has `name()` = **"Bridged USDC"** and `version()` = "2". The merchant docs only say "USDC, EIP-3009". ERC-5267 `eip712Domain()` reverts, so wallets and SDKs can't discover the domain.
- **Impact:** signing EIP-3009 authorizations with the usual `"USD Coin"` domain fails with an invalid signature.
- **Repro:** `eth_call` to the token with `0x06fdde03` (name) and `0x84b0196e` (eip712Domain, reverts). We checked that `DOMAIN_SEPARATOR()` = `0x78101f50…259d` matches `{name:"Bridged USDC",version:"2",chainId:177}`.
- **Suggestion:** list the EIP-712 domain for each supported token in the Token Contracts page.

### 5. `eth_getLogs` range limit is undocumented (verified)
The public mainnet RPC rejects a 10,000-block `eth_getLogs` range with `-32602 "block range too large"`. Other teams report 5,000 works.
- **Suggestion:** document the limit on the network-info page.

### 6. APRO HSK/USD feed staleness (verified, plus a docs typo reported by others)
On 29 Nov, `latestRoundData()` on `0x86CE42c1b714149Dc3A7b17169EF67b5F78A224b` returned `updatedAt` **9.8 hours** old. Other teams report the Oracle docs page prints the address with 38 hex characters (a typo) and state a 1-hour heartbeat.
- **Impact:** trading agents can't use it as an execution price.
- **Suggestion:** fix the address, and document the real heartbeat and deviation threshold.

### 7. Explorer and faucet URLs in the docs redirect (verified)
- `https://hashkey.blockscout.com/` → **301** → `https://hsk.blockscout.com/`. Contract-verification clients that POST to the old API URL don't follow the redirect.
- `faucet.hsk.xyz` → `faucet.hashkeychain.net/faucet`. The testnet QuickStart still describes bridging Sepolia ETH first.
- **Suggestion:** update the canonical URLs in QuickStart and hardhat/foundry snippets.

### 8. Mainnet gas price sits at about 500 gwei (verified)
`eth_gasPrice` returned **500.001 gwei** on mainnet against 1.001 gwei on testnet (29 Nov). It's cheap in USD, but it's 500× testnet and catches budget estimates off guard.
- **Suggestion:** document the minimum base fee.

### 9. `hardhat verify` fails on the testnet explorer with "Unexpected token '<'" (verified)
The explorer's APISIX gateway in front of `testnet-explorer.hskchain.net/api` rejects large POST bodies with **413 Request Entity Too Large** (an HTML page). `hardhat verify` (hardhat-verify 2.1.4) posts the whole project's solc input, so it fails with `Unexpected token '<', "<html>"... is not valid JSON`, which reads like a client bug.
- **Measured (29 Nov):** a 43 KB standard-json input was accepted; 149 KB (an ERC-20 with OpenZeppelin `ERC20Permit` imports) got 413. The limit is somewhere in between.
- **Impact:** most teams can't verify with the standard tool. Our test token (`MockUSDC`, 149 KB of sources) is still unverified.
- **Workaround:** post only the contract's own import closure to the Etherscan-compatible endpoint (`contracts/scripts/verify-blockscout.js`). Registry, Escrow and EvidenceAnchor verified this way.
- **Repro:** `npx hardhat verify --network hashkeyTestnet <address> <args>` with a project that imports OpenZeppelin; or POST a >150 KB body to `https://testnet-explorer.hskchain.net/api`.
- **Suggestion:** raise the gateway's body limit (Blockscout's own default handles multi-MB inputs) and return JSON errors from `/api`.

## Low

### 10. Verifier outcome classes appear only in prose (verified)
`ACCEPT / RETRYABLE / POLICY / PERMANENT` are defined only in the guide's §10 table. Without the SDK, teams invent their own (our first draft used ACCEPT/REJECT).
- **Suggestion:** publish the types package early (see item 1).

### 11. Testnet explorer hostname (partly verified)
The QuickStart lists `testnet-explorer.hsk.xyz`, which failed to connect for other teams (we did not test it). We verified that `testnet-explorer.hskchain.net` works: our whole testnet run (29 Nov) is browsable there and its `/api` and `/api/v2` endpoints answer.

---

### 12. Two "USDC" contracts on testnet, and no documented faucet for either (verified)
The merchant docs (hashfans.io, merchant-docs-all-in-one.pdf) list testnet USDC as `0x79AEc4EeA31D50792F61D1Ca0733C18c89524C9e`. A second contract, `0x8FE3cB719Ee4410E236Cd6b72ab1fCDC06eF53c6` ("USD Coin", USDC, 6 decimals), is also live on chain 133 and gets passed around as the "HSP sandbox USDC". The docs don't say which one HSP uses or where builders can get test balances.
**Reproduce:** call `symbol()` and `decimals()` on both addresses via https://testnet.hsk.xyz; search the merchant PDF for "faucet" (no results).
**Suggestion:** name one canonical testnet stablecoin for HSP and link a faucet next to it.
**Update 1 Dec:** the HashKey Merchant docs (`hashkey-merchant.github.io/docs/en/onboarding.md`) now list `0x8FE3…53c6` as hashkey-testnet USDC (EIP-3009). Corridor's gateway client uses that one. The PDF/hashfans value `0x79AE…4C9e` was not updated.

### 13. Merchant docs: request body hash example disagrees with the text (verified)
`authentication.md` says `bodyHash = hex(SHA256(canonicalJSON(requestBody)))`, but the Bash example hashes the raw `BODY` string as typed. The two differ unless the client sends canonical JSON.
**Reproduce:** compare "Step 1 — Body hash" with the `BODY_HASH=$(printf "%s" "$BODY" | openssl dgst …)` line in the same page.
**Suggestion:** say which bytes the server hashes. Corridor sends the canonical serialization, so both readings give the same hash.

### 14. No self-serve path to the HSP gateway for hackathon teams; payer API undocumented (verified)
Merchant onboarding needs an organisation invite from HashKey operations (`onboarding.md` step 2). Teams report that the QA MCP gateway is gated by an egress-IP allowlist. The payer side (`/api/v1/payment/pay-mandate`, shown in the README architecture diagram) has no reference page, so an *agent* payer has to go through the human checkout at `payment_url`.
- **Impact:** an autonomous agent-to-agent payment, the core of Track 2, can't be built from the public docs alone. Corridor's gateway client (`agent/src/hsp/merchant.ts`) is complete and tested against the docs but could not be run live.
- **Suggestion:** publish QA app credentials for registered teams on day 1, and document the Payment Mandate submission (EIP-712 domain, types, endpoint) for agent payers.

## What worked well
- HSK Chain is plain EVM: Hardhat, viem and OpenZeppelin 5 worked unchanged.
- The HSP trust model (zero custody, pinned adapter, subset rule) is clean, and it's exactly what a regulated relying party needs. Corridor's design follows it directly.
- The HashFans docs source is public on GitHub, which made it possible to track changes.
