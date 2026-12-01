// HashKey Merchant (HSP gateway) client, checked against the examples in the official docs.
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { canonicalJson } from "../src/util/canonical.ts";
import { buildCartContents, cartHash, checkPayment, merchantJwt, signatureMessage, signedHeaders, verifyWebhook, type CartTerms } from "../src/hsp/merchant.ts";

const terms: CartTerms = {
  cartMandateId: "CR-1-001", paymentRequestId: "PAY-CR-1-001", merchantName: "Victoria Payout (demo)",
  payTo: "0xd7A4e1088B237706dE5088fdc5F1024A38E5aC1B", usdTotal: 2177.068215, label: "KR→HK payout CR-1-001",
  network: "hashkey-testnet", expiresAt: new Date("2026-12-01T12:00:00.000Z"),
};

test("canonical JSON matches the cart-mandate.md example", () => {
  assert.equal(canonicalJson({ merchant_name: "My Store", id: "cart-123", cart_expiry: "2024-03-01T12:00:00Z" }),
    '{"cart_expiry":"2024-03-01T12:00:00Z","id":"cart-123","merchant_name":"My Store"}');
});

test("signature message matches the authentication.md GET example", () => {
  assert.equal(signatureMessage({ method: "get", path: "/api/v1/merchant/payments", query: "cart_mandate_id=ORDER-123", timestamp: 1709123456, nonce: "a3f1b2c4d5e6" }),
    "GET\n/api/v1/merchant/payments\ncart_mandate_id=ORDER-123\n\n1709123456\na3f1b2c4d5e6");
  const body = { b: 1, a: [2] };
  const lines = signatureMessage({ method: "POST", path: "/api/v1/merchant/orders", body, timestamp: 1, nonce: "n" }).split("\n");
  assert.equal(lines[3], crypto.createHash("sha256").update('{"a":[2],"b":1}').digest("hex"));
  assert.equal(lines[2], "");
});

test("X-Signature is HMAC-SHA256(app_secret, message) in hex", () => {
  const h = signedHeaders({ appKey: "ak_test", appSecret: "secret", method: "GET", path: "/p", timestamp: 10, nonce: "abc" });
  assert.equal(h["X-Signature"], crypto.createHmac("sha256", "secret").update("GET\n/p\n\n\n10\nabc").digest("hex"));
  assert.deepEqual(Object.keys(h), ["X-App-Key", "X-Signature", "X-Timestamp", "X-Nonce"]);
});

test("Cart Mandate has the required fields and passes the documented amount rule", () => {
  const c = buildCartContents(terms);
  const m = c.payment_request.method_data[0]!;
  assert.equal(m.supported_methods, "https://www.x402.org/");
  assert.deepEqual(m.data, { x402Version: 2, network: "hashkey-testnet", chain_id: 133, contract_address: "0x8FE3cB719Ee4410E236Cd6b72ab1fCDC06eF53c6", pay_to: terms.payTo, coin: "USDC" });
  const d = c.payment_request.details;
  assert.equal(d.total.amount.currency, "USD");
  assert.equal(d.total.amount.value, "2177.07");
  assert.equal(d.display_items.reduce((s, i) => s + Number(i.amount.value), 0), Number(d.total.amount.value));
  assert.equal(c.cart_expiry, "2026-12-01T12:00:00Z");
  assert.match(cartHash(c), /^[0-9a-f]{64}$/);
});

test("merchant_authorization is a verifiable ES256K JWT over cart_hash", () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "secp256k1" });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const h = cartHash(buildCartContents(terms));
  const jwt = merchantJwt({ merchantName: terms.merchantName, cartHash: h, privateKeyPem: pem, now: 1000, jti: "JWT-1000-x" });
  const [hdr, body, sig] = jwt.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(hdr!, "base64url").toString()), { alg: "ES256K", typ: "JWT" });
  assert.deepEqual(JSON.parse(Buffer.from(body!, "base64url").toString()),
    { iss: terms.merchantName, sub: terms.merchantName, aud: "HashkeyMerchant", iat: 1000, exp: 4600, jti: "JWT-1000-x", cart_hash: h });
  const raw = Buffer.from(sig!, "base64url");
  assert.equal(raw.length, 64);
  assert.ok(crypto.verify("sha256", Buffer.from(`${hdr}.${body}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, raw));
});

test("webhook signature: valid, tampered, stale", () => {
  const raw = '{"event_type":"payment","status":"payment-finalized"}';
  const t = 2000;
  const v1 = crypto.createHmac("sha256", "s").update(`${t}.${raw}`).digest("hex");
  assert.deepEqual(verifyWebhook(raw, `t=${t},v1=${v1}`, "s", t + 10), { ok: true });
  assert.equal(verifyWebhook(raw + " ", `t=${t},v1=${v1}`, "s", t).ok, false);
  assert.equal(verifyWebhook(raw, `t=${t},v1=${v1}`, "s", t + 301).reason, "timestamp outside ±300s");
});

test("receiving agent accepts only a finalized payment that matches its terms", () => {
  const ok = { content_id: "CR-1-001", status: "payment-finalized", to_pay_address: terms.payTo.toLowerCase(), token_address: "0x8fe3cb719ee4410e236cd6b72ab1fcdc06ef53c6", chain: "eip155:133", usd_product_amount: "2177.07", tx_signature: "0xabc" };
  assert.deepEqual(checkPayment(ok, terms), { accept: true, problems: [], txHash: "0xabc" });
  const bad = checkPayment({ ...ok, status: "payment-included", to_pay_address: "0x0000000000000000000000000000000000000001", tx_signature: undefined }, terms);
  assert.equal(bad.accept, false);
  assert.deepEqual(bad.problems, ["status is payment-included, not payment-finalized", "payee differs from the quote", "no on-chain tx_signature"]);
});
