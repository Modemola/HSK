// Verifies the Corridor contracts on the HSK testnet explorer (Blockscout, Etherscan-compatible API).
//
//   npx hardhat compile && NODE_USE_ENV_PROXY=1 node scripts/verify-blockscout.js [hashkeyTestnet|hashkeyMainnet]
//
// Why not `hardhat verify`: it posts the whole project's solc input, and the explorer's APISIX
// gateway answers 413 Request Entity Too Large (an HTML page, which hardhat reports as
// "Unexpected token '<'"). This script sends only each contract's own import closure.
// The gateway limit sits between 43 KB (accepted) and 149 KB (rejected), so the test token
// (MockUSDC, 149 KB with its OpenZeppelin imports) still can't be verified this way. See feedback.md.
const fs = require("fs");
const path = require("path");
const { AbiCoder } = require("ethers");

const EXPLORER = {
  hashkeyTestnet: "https://testnet-explorer.hskchain.net",
  hashkeyMainnet: "https://hsk.blockscout.com",
};
// Confirmed by Blockscout itself after verification (compiler_version of verified contracts).
const COMPILER = "v0.8.28+commit.7893614a";

const root = path.join(__dirname, "..");
const buildInfos = fs
  .readdirSync(path.join(root, "artifacts", "build-info"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(root, "artifacts", "build-info", f), "utf8")));

function minimalInput(src, name) {
  const bi = buildInfos.find((b) => b.output.contracts?.[src]?.[name]);
  if (!bi) throw new Error(`no build info for ${src}:${name}; run npx hardhat compile`);
  const need = new Set();
  const queue = [src];
  while (queue.length) {
    const s = queue.pop();
    if (need.has(s)) continue;
    need.add(s);
    for (const n of bi.output.sources[s].ast.nodes) if (n.nodeType === "ImportDirective") queue.push(n.absolutePath);
  }
  return { ...bi.input, sources: Object.fromEntries([...need].map((s) => [s, bi.input.sources[s]])) };
}

async function submit(api, address, fq, ctorTypes, ctorArgs) {
  const [src, name] = fq.split(":");
  const sourceCode = JSON.stringify(minimalInput(src, name));
  const body = new URLSearchParams({
    module: "contract",
    action: "verifysourcecode",
    codeformat: "solidity-standard-json-input",
    contractaddress: address,
    contractname: fq,
    compilerversion: COMPILER,
    sourceCode,
    constructorArguements: AbiCoder.defaultAbiCoder().encode(ctorTypes, ctorArgs).slice(2),
  });
  const res = await fetch(`${api}/api`, { method: "POST", body });
  const text = await res.text();
  if (!res.ok) return `HTTP ${res.status} (${sourceCode.length} bytes): ${text.replace(/\s+/g, " ").slice(0, 80)}`;
  const j = JSON.parse(text);
  if (j.status !== "1") return `rejected: ${j.message} ${j.result ?? ""}`;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const s = await (await fetch(`${api}/api?module=contract&action=checkverifystatus&guid=${j.result}`)).json();
    if (!/pending/i.test(s.result)) return s.result;
  }
  return "still pending";
}

async function main() {
  const network = process.argv[2] || "hashkeyTestnet";
  const dep = JSON.parse(fs.readFileSync(path.join(root, "deployments", `${network}.json`), "utf8"));
  const api = EXPLORER[network];
  const jobs = [
    [dep.registry, "contracts/CorridorRegistry.sol:CorridorRegistry", ["address"], [dep.deployer]],
    [dep.escrow, "contracts/CorridorEscrow.sol:CorridorEscrow", ["address", "address", "address"], [dep.stablecoin, dep.registry, dep.deployer]],
    [dep.evidenceAnchor, "contracts/EvidenceAnchor.sol:EvidenceAnchor", ["address"], [dep.deployer]],
  ];
  if (dep.stablecoinIsTestToken) jobs.push([dep.stablecoin, "contracts/test/MockUSDC.sol:MockUSDC", [], []]);
  for (const [address, fq, types, args] of jobs) {
    console.log(`${fq.split(":")[1].padEnd(17)} ${address}  ${await submit(api, address, fq, types, args)}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
