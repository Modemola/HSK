// The proof page's "Try it" panel runs a browser port of the compliance rules. This test runs the
// exact <script id="compliance-port"> from the console page and requires the same results as the
// agent's ComplianceAgent (heuristic intent), so the port cannot drift from rules.ts / intent.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ComplianceAgent } from "../src/compliance/agent.ts";
import { FX, RULES, WATCHLIST } from "../src/compliance/rules.ts";
import { EVASION_PATTERNS, PURPOSE_PATTERNS } from "../src/compliance/intent.ts";
import type { TransferRequest } from "../src/compliance/types.ts";

process.env.CORRIDOR_LLM = "off";

const html = fs.readFileSync(new URL("../src/console/index.html", import.meta.url), "utf8");
const src = html.match(/<script id="compliance-port">([\s\S]*?)<\/script>/)?.[1];
assert.ok(src, "compliance-port script not found in index.html");
const ctx: Record<string, any> = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const port = ctx.CorridorRules;
// Objects from another realm have a different prototype; compare plain JSON.
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));

interface Input { sender: string; amountKrw: number; memo: string; kycOnFile: boolean }

/** Runs a sequence of inputs through both the port and a fresh ComplianceAgent; returns both results. */
async function both(inputs: Input[]) {
  const agent = new ComplianceAgent();
  const history: unknown[] = [];
  const out = [];
  for (const [i, input] of inputs.entries()) {
    const req = plain(port.buildRequest(input, `TRY-${i + 1}`, 1_800_000_000 + i * 600)) as TransferRequest;
    out.push({ browser: plain(port.review(req, history)), agent: plain(await agent.review(req)) });
  }
  return out;
}

test("browser port constants and patterns match rules.ts and intent.ts", () => {
  assert.deepEqual(plain(port.FX), plain(FX));
  assert.deepEqual(plain(port.RULES), plain(RULES));
  assert.deepEqual(plain(port.WATCHLIST), plain(WATCHLIST));
  const pat = (ps: [RegExp, string][]) => plain(ps.map(([re, label]) => [re.source, re.flags, label]));
  assert.deepEqual(pat(port.EVASION_PATTERNS), pat(EVASION_PATTERNS));
  assert.deepEqual(pat(port.PURPOSE_PATTERNS), pat(PURPOSE_PATTERNS));
});

test("browser port agrees with ComplianceAgent on every Try-it preset", async () => {
  const expected = ["ALLOW_WITH_TRAVEL_RULE", "ALLOW", "HOLD"];
  assert.equal(port.PRESETS.length, expected.length);
  for (const [i, p] of (port.PRESETS as Input[]).entries()) {
    const r = (await both([p]))[0]!;
    assert.deepEqual(r.browser, r.agent, `preset ${i}`);
    assert.equal(r.agent.decision, expected[i], `preset ${i} decision`);
  }
});

test("browser port agrees on structuring, smurfing, sanctions and Travel-Rule gaps", async () => {
  const near = { amountKrw: 1_394_350, memo: "for family", kycOnFile: true };
  const cases: Input[][] = [
    [{ sender: "Nguyen Van An", ...near }, { sender: "Nguyen Van An", ...near, memo: "family 2" }], // structuring → BLOCK
    [{ sender: "A Kim", ...near }, { sender: "B Lee", ...near }, { sender: "C Park", ...near }], // smurfing → BLOCK
    [{ sender: "Lazarus Trading", amountKrw: 500_000, memo: "goods", kycOnFile: true }], // watch-list → BLOCK
    [{ sender: "Seoul Auto Parts Co.", amountKrw: 3_000_000, memo: "invoice", kycOnFile: false }], // gaps → HOLD
    [{ sender: "Han", amountKrw: 200_000, memo: "cash for my friend, split in two", kycOnFile: true }],
  ];
  const finals = [];
  for (const seq of cases) {
    const rs = await both(seq);
    for (const r of rs) assert.deepEqual(r.browser, r.agent);
    finals.push(rs.at(-1)!.agent.decision);
  }
  assert.deepEqual(finals, ["BLOCK", "BLOCK", "BLOCK", "HOLD", "HOLD"]);
});
