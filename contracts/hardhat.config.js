require("@nomicfoundation/hardhat-toolbox");
const { subtask } = require("hardhat/config");
const {
  TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD,
} = require("hardhat/builtin-tasks/task-names");
const path = require("path");

const SOLC_VERSION = "0.8.28";

// Hardhat's HTTP provider only honours lowercase `http_proxy`; map the standard HTTPS proxy
// variable so remote networks work behind an egress proxy.
if (!process.env.http_proxy && process.env.HTTPS_PROXY) process.env.http_proxy = process.env.HTTPS_PROXY;

// binaries.soliditylang.org may be unreachable (sandboxed CI, restricted
// networks). Use the solcjs build shipped in the `solc` npm package instead.
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, async (args, hre, runSuper) => {
  if (args.solcVersion === SOLC_VERSION) {
    const compilerPath = path.join(__dirname, "node_modules", "solc", "soljson.js");
    return {
      compilerPath,
      isSolcJs: true,
      version: args.solcVersion,
      longVersion: require("solc/package.json").version,
    };
  }
  return runSuper();
});

// Only a well-formed 32-byte hex key is used. Anything else (e.g. an address pasted by mistake)
// is ignored with a warning, so local tests keep working; remote deploys then fail loudly for lack of a signer.
const rawKey = (process.env.DEPLOYER_PRIVATE_KEY || "").trim();
const validKey = /^(0x)?[0-9a-fA-F]{64}$/.test(rawKey);
if (rawKey && !validKey) console.warn("[hardhat.config] DEPLOYER_PRIVATE_KEY is not a 32-byte private key; ignoring it.");
const accounts = validKey ? [rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`] : [];

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: SOLC_VERSION,
    settings: { optimizer: { enabled: true, runs: 500 }, evmVersion: "shanghai" },
  },
  networks: {
    // Mainnet-fork rehearsal: FORK_CHAIN_ID=177 npx hardhat node --fork https://mainnet.hsk.xyz
    // Interval mining keeps the fork's clock moving like a live chain (the SLA refund depends on it).
    hardhat: process.env.FORK_CHAIN_ID ? { chainId: Number(process.env.FORK_CHAIN_ID), mining: { auto: true, interval: 2000 } } : {},
    hashkeyMainnetFork: { url: process.env.FORK_RPC || "http://127.0.0.1:8545", chainId: 177, accounts },
    hashkeyTestnet: { url: process.env.HSK_TESTNET_RPC || "https://testnet.hsk.xyz", chainId: 133, accounts },
    hashkeyMainnet: { url: process.env.HSK_MAINNET_RPC || "https://mainnet.hsk.xyz", chainId: 177, accounts },
  },
  etherscan: {
    apiKey: { hashkeyMainnet: "empty", hashkeyTestnet: "empty" },
    customChains: [
      {
        network: "hashkeyMainnet",
        chainId: 177,
        urls: { apiURL: "https://hsk.blockscout.com/api", browserURL: "https://hsk.blockscout.com" },
      },
      {
        network: "hashkeyTestnet",
        chainId: 133,
        urls: {
          apiURL: "https://testnet-explorer.hskchain.net/api",
          browserURL: "https://testnet-explorer.hskchain.net",
        },
      },
    ],
  },
  sourcify: { enabled: false },
};
