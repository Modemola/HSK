// Builds a single self-contained HTML proof page from a recorded run (.corridor-data):
// console UI + run data + keccak library inlined. A judge opens it with no wallet and no
// server; "Re-verify" re-hashes each pack in the browser and calls EvidenceAnchor on HSK Chain.
//   npm run snapshot  →  ../docs/proof/index.html
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const dataDir = process.env.CORRIDOR_DATA_DIR ?? path.resolve(here, "..", "..", "..", ".corridor-data");
const meta = JSON.parse(fs.readFileSync(path.join(dataDir, "meta.json"), "utf8"));
// Only HSK Chain runs (testnet 133, mainnet 177) replace the published proof page. A local-chain
// run writes next to its data instead, so `npm run demo && npm run snapshot` on a fresh clone can't
// overwrite the recorded testnet proof with local-chain hashes.
const isHskChain = meta.chainId === 133 || meta.chainId === 177;
const out =
  process.env.SNAPSHOT_OUT ??
  (isHskChain ? path.resolve(here, "..", "..", "..", "docs", "proof", "index.html") : path.join(dataDir, "proof-local.html"));
const events = fs.readFileSync(path.join(dataDir, "events.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const packs: Record<string, string> = {};
for (const e of events) {
  if (e.type === "evidence.anchored") {
    packs[e.packHash] = fs.readFileSync(path.join(dataDir, "packs", `${e.packHash}.json`), "utf8"); // exact bytes
  }
}

const sha3 = fs.readFileSync(require.resolve("js-sha3/build/sha3.min.js"), "utf8");
// JSON inside <script>: escape "<" so pack contents can never close the tag.
const payload = JSON.stringify({ meta, events, packs }).replace(/</g, "\\u003c");
const inject =
  `<script>${sha3}</script>\n` +
  `<script>window.__CORRIDOR_SNAPSHOT__ = ${payload};</script>\n`;

// Replacer function, not a string: the minified library contains `$` sequences that
// String.replace would otherwise interpret as substitution patterns.
const marker = "<script>\n// Data access";
const template = fs.readFileSync(path.join(here, "index.html"), "utf8");
if (!template.includes(marker)) throw new Error("snapshot marker not found in index.html");
const html = template
  .replace(marker, () => `${inject}${marker}`)
  .replace("<title>Corridor Console</title>", "<title>Corridor Proof</title>");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB, ${events.length} events, ${Object.keys(packs).length} packs, network=${meta.network})`);
