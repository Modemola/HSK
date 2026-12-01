// FORK ONLY. Gives the deployer HSK and real USDC.e on a local Hardhat fork of HSK mainnet, so
// deploy.js / fund.js / the demo can be rehearsed with mainnet contracts and state before any
// real funds are spent. Refuses to run unless the node answers hardhat_* methods (i.e. a fork).
//   npx hardhat run scripts/fork-fund.js --network hashkeyMainnetFork
const { ethers, network } = require("hardhat");
const { corridorWallets } = require("./wallets");

const USDC_E = "0x054ed45810DbBAb8B27668922D110669c9D88D0a";
const HOLDER = process.env.FORK_USDC_HOLDER || "0x62cB71582F277ef581e5F282F78e482fa347Bde7"; // top holder per hsk.blockscout.com, 1 Dec

async function main() {
  const p = ethers.provider;
  const { chainId } = await p.getNetwork();
  if (chainId !== 177n) throw new Error(`expected a fork of chain 177, got ${chainId}`);
  try { await p.send("hardhat_metadata", []); } catch { throw new Error("not a Hardhat fork: refusing to run against a real network"); }
  const w = corridorWallets(p);
  await p.send("hardhat_setBalance", [w.deployer.address, ethers.toQuantity(ethers.parseEther("20"))]);
  await p.send("hardhat_setBalance", [HOLDER, ethers.toQuantity(ethers.parseEther("1"))]);
  await p.send("hardhat_impersonateAccount", [HOLDER]);
  // Talk to the node directly: Hardhat's configured-accounts layer won't sign for an impersonated address.
  const raw = new ethers.JsonRpcProvider(network.config.url, 177, { staticNetwork: true });
  const usdc = new ethers.Contract(USDC_E, ["function transfer(address,uint256) returns (bool)", "function balanceOf(address) view returns (uint256)"], new ethers.JsonRpcSigner(raw, HOLDER));
  await (await usdc.transfer(w.deployer.address, ethers.parseUnits("10", 6))).wait();
  await p.send("hardhat_stopImpersonatingAccount", [HOLDER]);
  console.log(`fork: deployer ${w.deployer.address} HSK ${ethers.formatEther(await p.getBalance(w.deployer.address))} USDC.e ${ethers.formatUnits(await usdc.balanceOf(w.deployer.address), 6)}`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
