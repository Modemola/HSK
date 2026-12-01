// HashKey Merchant gateway client: the live HSP payment surface (AP2-style Cart Mandate →
// Payment Mandate → gateway executes on chain). Built from the official docs at
// https://hashkey-merchant.github.io/docs/en/ (authentication.md, api-reference.md,
// cart-mandate.md, webhook.md; read 1 Dec 2026). Every rule below cites the doc it comes from.
//
// In Corridor the receiving agent (payout operator) is the merchant: its quote becomes a Cart
// Mandate signed with its merchant key (its "terms"). The paying agent signs the Payment
// Mandate at the gateway's checkout (EIP-712), the gateway broadcasts, and the receiving agent
// independently confirms the payment record before releasing HKD.
//
// Status: UNVERIFIED against the live gateway. Credentials (app_key/app_secret) are issued by
// HashKey operations after merchant onboarding, and the QA host was not reachable from the build
// environment. The payer-side `/api/v1/payment/pay-mandate` call is not documented publicly, so
// the payer completes the gateway's own checkout at `payment_url`.
import crypto from "node:crypto";
import fs from "node:fs";
import { canonicalJson } from "../util/canonical.ts";

export const MERCHANT_HOSTS = {
  qa: "https://merchant-qa.hashkeymerchant.com", // testnet (api-reference.md "Base URLs")
  staging: "https://merchant-stg.hashkeymerchant.com", // mainnet tokens only
} as const;

/** Token rows from onboarding.md ("supported_chain_tokens"). */
export const MERCHANT_TOKENS = {
  "hashkey-testnet": { chainId: 133, coin: "USDC", address: "0x8FE3cB719Ee4410E236Cd6b72ab1fCDC06eF53c6", decimals: 6 },
  hashkey: { chainId: 177, coin: "USDC", address: "0x054ed45810DbBAb8B27668922D110669c9D88D0a", decimals: 6 },
} as const;
export type MerchantNetwork = keyof typeof MERCHANT_TOKENS;

const X402 = "https://www.x402.org/"; // cart-mandate.md: the only supported method today

const sha256Hex = (s: string) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

// ---- Cart Mandate (cart-mandate.md) ----------------------------------------------------------

export interface CartTerms {
  cartMandateId: string; // ID1, must be unique per one-time order
  paymentRequestId: string; // ID2
  merchantName: string;
  payTo: `0x${string}`;
  usdTotal: number; // details.total; currency must be USD
  label: string;
  network: MerchantNetwork;
  expiresAt: Date; // ~2h for one-time orders
}

export function buildCartContents(t: CartTerms) {
  const tok = MERCHANT_TOKENS[t.network];
  const value = t.usdTotal.toFixed(2);
  return {
    id: t.cartMandateId,
    user_cart_confirmation_required: true,
    payment_request: {
      method_data: [
        {
          supported_methods: X402,
          data: { x402Version: 2, network: t.network, chain_id: tok.chainId, contract_address: tok.address, pay_to: t.payTo, coin: tok.coin },
        },
      ],
      details: {
        id: t.paymentRequestId,
        // sum(display_items) must equal total (cart-mandate.md "Amount validation")
        display_items: [{ label: t.label, amount: { currency: "USD", value } }],
        total: { label: "Total", amount: { currency: "USD", value } },
      },
    },
    cart_expiry: t.expiresAt.toISOString().replace(/\.\d{3}Z$/, "Z"), // RFC 3339
    merchant_name: t.merchantName,
  };
}

/** cart_hash = hex(SHA-256(canonical JSON of cart_mandate.contents)) (cart-mandate.md "Canonical JSON"). */
export const cartHash = (contents: unknown) => sha256Hex(canonicalJson(contents));

/** ES256K JWT for `merchant_authorization` (authentication.md "ES256K JWT"). */
export function merchantJwt(opts: { merchantName: string; cartHash: string; privateKeyPem: string; now?: number; jti?: string }) {
  const iat = opts.now ?? Math.floor(Date.now() / 1000);
  const header = { alg: "ES256K", typ: "JWT" };
  const claims = {
    iss: opts.merchantName,
    sub: opts.merchantName,
    aud: "HashkeyMerchant",
    iat,
    exp: iat + 3600,
    jti: opts.jti ?? `JWT-${iat}-${crypto.randomBytes(6).toString("hex")}`,
    cart_hash: opts.cartHash,
  };
  const input = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  // JOSE ES256K signatures are raw r||s (64 bytes), not DER.
  const sig = crypto.sign("sha256", Buffer.from(input), { key: opts.privateKeyPem, dsaEncoding: "ieee-p1363" });
  return `${input}.${b64url(sig)}`;
}

// ---- Request signing (authentication.md "HMAC-SHA256 request signing") ---------------------

export function signatureMessage(p: { method: string; path: string; query?: string; body?: unknown; timestamp: number; nonce: string }) {
  const bodyHash = p.body === undefined ? "" : sha256Hex(canonicalJson(p.body));
  return [p.method.toUpperCase(), p.path, p.query ?? "", bodyHash, String(p.timestamp), p.nonce].join("\n");
}

export function signedHeaders(p: { appKey: string; appSecret: string; method: string; path: string; query?: string; body?: unknown; timestamp?: number; nonce?: string }) {
  const timestamp = p.timestamp ?? Math.floor(Date.now() / 1000);
  const nonce = p.nonce ?? crypto.randomBytes(16).toString("hex");
  const message = signatureMessage({ ...p, timestamp, nonce });
  return {
    "X-App-Key": p.appKey,
    "X-Signature": crypto.createHmac("sha256", p.appSecret).update(message).digest("hex"),
    "X-Timestamp": String(timestamp),
    "X-Nonce": nonce,
  };
}

// ---- Webhooks (webhook.md "Signature") -------------------------------------------------------

export function verifyWebhook(rawBody: string, header: string, appSecret: string, nowSec = Math.floor(Date.now() / 1000)) {
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.trim().split("=", 2) as [string, string]));
  const t = Number(parts.t);
  if (!parts.v1 || !Number.isFinite(t)) return { ok: false, reason: "malformed X-Signature" };
  if (Math.abs(nowSec - t) > 300) return { ok: false, reason: "timestamp outside ±300s" };
  const expected = crypto.createHmac("sha256", appSecret).update(`${t}.${rawBody}`).digest();
  const given = Buffer.from(parts.v1, "hex");
  const ok = given.length === expected.length && crypto.timingSafeEqual(given, expected);
  return ok ? { ok: true } : { ok: false, reason: "signature mismatch" };
}

// ---- Receiving agent's own check of the payment record ---------------------------------------

export interface PaymentRecord {
  content_id: string;
  status: string;
  to_pay_address: string;
  token_address: string;
  chain: string; // CAIP-2
  usd_product_amount?: string;
  tx_signature?: string;
}

/** The payout agent releases HKD only for a finalized payment that matches its own terms. */
export function checkPayment(rec: PaymentRecord, t: CartTerms) {
  const tok = MERCHANT_TOKENS[t.network];
  const problems: string[] = [];
  if (rec.content_id !== t.cartMandateId) problems.push("cart_mandate_id differs");
  if (rec.status !== "payment-finalized") problems.push(`status is ${rec.status}, not payment-finalized`);
  if (rec.to_pay_address.toLowerCase() !== t.payTo.toLowerCase()) problems.push("payee differs from the quote");
  if (rec.token_address.toLowerCase() !== tok.address.toLowerCase()) problems.push("token differs");
  if (rec.chain !== `eip155:${tok.chainId}`) problems.push(`chain ${rec.chain} is not eip155:${tok.chainId}`);
  if (rec.usd_product_amount !== undefined && Number(rec.usd_product_amount) !== Number(t.usdTotal.toFixed(2))) problems.push("amount differs");
  if (!rec.tx_signature) problems.push("no on-chain tx_signature");
  return { accept: problems.length === 0, problems, txHash: rec.tx_signature };
}

// ---- HTTP client -----------------------------------------------------------------------------

export interface MerchantCredentials { appKey: string; appSecret: string; privateKeyPem: string; host: string }

export class MerchantClient {
  constructor(private readonly c: MerchantCredentials) {}

  private async call<T>(method: "GET" | "POST", path: string, opts: { query?: string; body?: unknown } = {}): Promise<T> {
    const headers = signedHeaders({ appKey: this.c.appKey, appSecret: this.c.appSecret, method, path, ...opts });
    // Send the canonical serialization so the bytes match the body hash that was signed.
    const res = await fetch(`${this.c.host}${path}${opts.query ? `?${opts.query}` : ""}`, {
      method,
      headers: { ...headers, ...(opts.body ? { "Content-Type": "application/json" } : {}) },
      body: opts.body ? canonicalJson(opts.body) : undefined,
    });
    const env = (await res.json()) as { code: number; msg: string; data: T };
    if (env.code !== 0) throw new Error(`HashKey Merchant ${method} ${path}: code ${env.code} (HTTP ${res.status}): ${env.msg}`);
    return env.data;
  }

  /** POST /api/v1/merchant/orders → { payment_request_id, payment_url, multi_pay } */
  createOrder(terms: CartTerms, redirectUrl?: string) {
    const contents = buildCartContents(terms);
    const merchant_authorization = merchantJwt({ merchantName: terms.merchantName, cartHash: cartHash(contents), privateKeyPem: this.c.privateKeyPem });
    const body = { cart_mandate: { contents, merchant_authorization }, ...(redirectUrl ? { redirect_url: redirectUrl } : {}) };
    return this.call<{ payment_request_id: string; payment_url: string; multi_pay: boolean }>("POST", "/api/v1/merchant/orders", { body });
  }

  /** GET /api/v1/merchant/payments?cart_mandate_id=… */
  getPayments(cartMandateId: string) {
    return this.call<PaymentRecord | PaymentRecord[]>("GET", "/api/v1/merchant/payments", { query: `cart_mandate_id=${encodeURIComponent(cartMandateId)}` });
  }
}

export function merchantCredentialsFromEnv(): MerchantCredentials | null {
  const { HSP_MERCHANT_APP_KEY: appKey, HSP_MERCHANT_APP_SECRET: appSecret, HSP_MERCHANT_KEY_FILE: keyFile } = process.env;
  if (!appKey || !appSecret || !keyFile) return null;
  const privateKeyPem = fs.readFileSync(keyFile, "utf8");
  return { appKey, appSecret, privateKeyPem, host: process.env.HSP_MERCHANT_HOST ?? MERCHANT_HOSTS.qa };
}
