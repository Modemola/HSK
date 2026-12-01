// Tops up the derived operator wallets from the deployer: HSK for gas, USDC.e for the sender.
//   npx hardhat run scripts/fund.js --network hashkeyMainnet
// Env: GAS_PER_OPERATOR (HSK, default 0.6), SENDER_USDC (default 4.5)
const { ethers, network } = require("hardhat");
const { corridorWallets } = require("./wallets");

const USDC = {
  hashkeyMainnet: "0x054ed45810DbBAb8B27668922D110669c9D88D0a",
  hashkeyTestnet: "0x8FE3cB719Ee4410E236Cd6b72ab1fCDC06eF53c6",
  hashkeyMainnetFork: "0x054ed45810DbBAb8B27668922D110669c9D88D0a",
};

async function main() {
  const w = corridorWallets(ethers.provider);
  const gas = ethers.parseEther(process.env.GAS_PER_OPERATOR || (network.name.startsWith("hashkeyMainnet") ? "0.6" : "0.02"));
  const usdcTarget = ethers.parseUnits(process.env.SENDER_USDC || "4.5", 6);
  const fmt = (v) => ethers.formatEther(v);

  console.log(`network=${network.name} deployer=${w.deployer.address} HSK=${fmt(await ethers.provider.getBalance(w.deployer.address))}`);
  for (const name of ["sender", "payoutA", "payoutB"]) {
    const addr = w[name].address;
    const bal = await ethers.provider.getBalance(addr);
    if (bal < gas) {
      const tx = await w.deployer.sendTransaction({ to: addr, value: gas - bal });
      await tx.wait();
      console.log(`gas → ${name} ${addr} +${fmt(gas - bal)} HSK  tx ${tx.hash}`);
    } else {
      console.log(`gas ok  ${name} ${addr} ${fmt(bal)} HSK`);
    }
  }

  const fs = require("fs");
  const path = require("path");
  const depFile = path.join(__dirname, "..", "deployments", `${network.name}.json`);
  const dep = fs.existsSync(depFile) ? JSON.parse(fs.readFileSync(depFile, "utf8")) : null;
  const token = dep?.stablecoin || USDC[network.name];
  if (dep?.stablecoinIsTestToken) {
    // Test token: mint instead of transferring real funds.
    const t = new ethers.Contract(token, ["function mint(address,uint256)", "function balanceOf(address) view returns (uint256)"], w.deployer);
    const have = await t.balanceOf(w.sender.address);
    if (have < usdcTarget * 1000n) {
      const tx = await t.mint(w.sender.address, usdcTarget * 1000n);
      await tx.wait();
      console.log(`tUSDC minted → sender ${ethers.formatUnits(usdcTarget * 1000n, 6)}  tx ${tx.hash}`);
    }
  } else if (token) {
    const erc20 = new ethers.Contract(
      token,
      ["function balanceOf(address) view returns (uint256)", "function transfer(address,uint256) returns (bool)"],
      w.deployer,
    );
    const have = await erc20.balanceOf(w.sender.address);
    if (have < usdcTarget) {
      const tx = await erc20.transfer(w.sender.address, usdcTarget - have);
      await tx.wait();
      console.log(`USDC → sender +${ethers.formatUnits(usdcTarget - have, 6)}  tx ${tx.hash}`);
    } else {
      console.log(`USDC ok sender ${ethers.formatUnits(have, 6)}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
