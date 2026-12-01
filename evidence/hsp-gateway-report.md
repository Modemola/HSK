# HSP gateway client (1 Dec 2026)

## What works
`agent/src/hsp/merchant.ts` implements the merchant side of the **HashKey Merchant** gateway. That gateway is the public HSP payment surface: Cart Mandate → Payment Mandate → gateway executes on chain. Corridor's receiving agent (payout operator) acts as the merchant. The code was written from the official docs at `hashkey-merchant.github.io/docs/en/` (onboarding, authentication, api-reference, cart-mandate, webhook; read 1 Dec):

| Piece | Doc rule | Test |
|---|---|---|
| Canonical JSON → `cart_hash` (SHA-256) | cart-mandate.md "Canonical JSON" | matches the doc's example string |
| Cart Mandate: x402 v2 method, hashkey-testnet USDC `0x8FE3…53c6`, USD totals | cart-mandate.md, onboarding.md token table | fields and the amount rule (sum of items = total) |
| `merchant_authorization` ES256K JWT (aud `HashkeyMerchant`, `cart_hash` claim, raw r‖s signature) | authentication.md | verifies with the public key; claims exact |
| HMAC request signing (`METHOD\nPATH\nQUERY\nbodyHash\nts\nnonce`) | authentication.md | matches the doc's GET example; HMAC hex |
| Webhook `X-Signature: t=…,v1=…`, ±300 s | webhook.md | valid / tampered / stale |
| Receiving agent's check: `payment-finalized`, payee, token, `eip155:133`, amount, tx hash | api-reference.md payment record | accept and reject cases |

Commands:
```
cd agent && npm test           # 21 pass, 0 fail (7 new in test/merchant.test.ts)
cd agent && npx tsc --noEmit   # clean
cd agent && npm run hsp:merchant   # dry run → evidence/hsp-merchant-dryrun.log (throwaway key; nothing sent)
```

## Not done, and why
- **No live gateway call.**
  - Sending needs `app_key`/`app_secret` and a registered merchant public key. HashKey operations issue these after an organisation invite (onboarding.md).
  - `merchant-qa.hashkeymerchant.com` was not reachable from the build container.
  - With credentials: `HSP_MERCHANT_APP_KEY=… HSP_MERCHANT_APP_SECRET=… HSP_MERCHANT_KEY_FILE=merchant.pem npm run hsp:merchant -- --send`.
- **The agent payer is not automated.** The payer endpoint (`/api/v1/payment/pay-mandate`) has no reference page, so the payer completes the gateway checkout at `payment_url`. See feedback #14.
- **The recorded proof run still uses the labelled local HSP simulator.**

## Blocked on keys (same day)
- **Mainnet deploy and run (task 3).** The environment's `DEPLOYER_PRIVATE_KEY` holds a 42-character value, the shape of an address rather than a private key, and ethers rejects it. No transaction can be signed here.
- **Claude re-recording (task 4).** No `ANTHROPIC_API_KEY` is set. A Claude-on run only matters for the HSK Chain run, which needs the deployer key anyway.
