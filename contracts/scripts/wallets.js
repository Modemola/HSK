// Demo operator wallets derived from DEPLOYER_PRIVATE_KEY, so no extra secrets are stored:
//   key(label) = keccak256(deployerKey ‖ utf8("corridor:" + label))
// The same derivation lives in agent/src/demo/wallets.ts. Prints addresses only, never keys.
const { ethers } = require("ethers");

const LABELS = ["sender", "payoutA", "payoutB"];

function deployerKey() {
  const raw = (process.env.DEPLOYER_PRIVATE_KEY || "").trim();
  if (!raw) throw new Error("DEPLOYER_PRIVATE_KEY is not set");
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

function derivedWallet(label, provider) {
  const key = ethers.keccak256(ethers.concat([deployerKey(), ethers.toUtf8Bytes(`corridor:${label}`)]));
  return new ethers.Wallet(key, provider);
}

function corridorWallets(provider) {
  return {
    deployer: new ethers.Wallet(deployerKey(), provider),
    ...Object.fromEntries(LABELS.map((l) => [l, derivedWallet(l, provider)])),
  };
}

module.exports = { corridorWallets, LABELS };

if (require.main === module) {
  const w = corridorWallets();
  for (const [name, wallet] of Object.entries(w)) console.log(`${name.padEnd(9)} ${wallet.address}`);
}
