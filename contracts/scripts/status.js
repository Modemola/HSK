// Prints chain, gas price and balances of the deployer and derived operator wallets.
const { ethers, network } = require("hardhat");
const { corridorWallets } = require("./wallets");
const USDC = { hashkeyMainnet: "0x054ed45810DbBAb8B27668922D110669c9D88D0a", hashkeyTestnet: "0x79AEc4EeA31D50792F61D1Ca0733C18c89524C9e" };
async function main() {
  const net = await ethers.provider.getNetwork();
  const fee = await ethers.provider.getFeeData();
  console.log(`network=${network.name} chainId=${net.chainId} gasPrice=${ethers.formatUnits(fee.gasPrice, "gwei")} gwei`);
  const erc20 = USDC[network.name] && new ethers.Contract(USDC[network.name], ["function balanceOf(address) view returns (uint256)"], ethers.provider);
  for (const [name, w] of Object.entries(corridorWallets())) {
    const hsk = ethers.formatEther(await ethers.provider.getBalance(w.address));
    const usdc = erc20 ? ethers.formatUnits(await erc20.balanceOf(w.address), 6) : "-";
    console.log(`${name.padEnd(9)} ${w.address}  HSK ${hsk}  USDC.e ${usdc}`);
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
