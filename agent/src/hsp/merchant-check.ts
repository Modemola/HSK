// Creates a real HSP (HashKey Merchant) one-time order for a Corridor payout quote, then polls
// the payment until the receiving agent can accept or reject it.
//   npm run hsp:merchant                 dry run: builds and signs everything, sends nothing
//   HSP_MERCHANT_APP_KEY=… HSP_MERCHANT_APP_SECRET=… HSP_MERCHANT_KEY_FILE=merchant.pem \
//     npm run hsp:merchant -- --send     live: POST /api/v1/merchant/orders on the QA gateway
// The payer then completes the gateway checkout at payment_url (EIP-712 Payment Mandate).
import crypto from "node:crypto";
import { MerchantClient, buildCartContents, cartHash, checkPayment, merchantCredentialsFromEnv, merchantJwt, signatureMessage, type CartTerms, type PaymentRecord } from "./merchant.ts";

const send = process.argv.includes("--send");
const id = `CR-${Math.floor(Date.now() / 1000)}-HSP`;
// The recorded testnet quote for case 001 (Victoria Payout, 2177.068215 USDC for HK$16,869.91).
const terms: CartTerms = {
  cartMandateId: id,
  paymentRequestId: `PAY-${id}`,
  merchantName: process.env.HSP_MERCHANT_NAME ?? "Victoria Payout (demo)",
  payTo: (process.env.HSP_MERCHANT_PAY_TO ?? "0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B") as `0x${string}`,
  usdTotal: Number(process.env.HSP_MERCHANT_USD ?? "1.00"), // small by default: testnet USDC from the gateway faucet
  label: `Corridor KR→HK payout ${id}`,
  network: "hashkey-testnet",
  expiresAt: new Date(Date.now() + 2 * 3600 * 1000),
};

const contents = buildCartContents(terms);
console.log("Cart Mandate contents (the receiving agent's terms):\n" + JSON.stringify(contents, null, 2));
console.log(`cart_hash ${cartHash(contents)}`);

const creds = merchantCredentialsFromEnv();
if (!send || !creds) {
  // Dry run with a throwaway key: shows the exact JWT and request-signature shapes. Nothing is sent.
  const { privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "secp256k1" });
  const jwt = merchantJwt({ merchantName: terms.merchantName, cartHash: cartHash(contents), privateKeyPem: privateKey.export({ type: "pkcs8", format: "pem" }).toString() });
  console.log(`merchant_authorization (throwaway key) header.claims: ${jwt.split(".").slice(0, 2).map((p) => Buffer.from(p, "base64url").toString()).join(" . ")}`);
  console.log("HMAC message lines:", JSON.stringify(signatureMessage({ method: "POST", path: "/api/v1/merchant/orders", body: { cart_mandate: { contents, merchant_authorization: jwt } }, timestamp: Math.floor(Date.now() / 1000), nonce: "<nonce>" }).split("\n")));
  console.log(send ? "\nNOT SENT: set HSP_MERCHANT_APP_KEY, HSP_MERCHANT_APP_SECRET and HSP_MERCHANT_KEY_FILE (from HashKey merchant onboarding)." : "\nDry run: nothing sent. Add --send with credentials to create the order on the gateway.");
  process.exit(0);
}

const client = new MerchantClient(creds);
const order = await client.createOrder(terms);
console.log(`order created on ${creds.host}: payment_request_id=${order.payment_request_id}\npayment_url=${order.payment_url}\nPay it at the URL (payer wallet signs the Payment Mandate). Polling…`);
for (let i = 0; i < 120; i++) {
  await new Promise((r) => setTimeout(r, 10_000));
  const got = await client.getPayments(id).catch((e: Error) => { console.log(`poll: ${e.message}`); return null; });
  const rec = (Array.isArray(got) ? got[0] : got) as PaymentRecord | null | undefined;
  if (!rec) continue;
  console.log(`status ${rec.status}${rec.tx_signature ? ` tx ${rec.tx_signature}` : ""}`);
  if (rec.status === "payment-finalized" || rec.status === "payment-failed") {
    console.log("receiving agent check:", JSON.stringify(checkPayment(rec, terms)));
    break;
  }
}
