// Same derivation as contracts/scripts/wallets.js:
//   key(label) = keccak256(deployerKey ‖ utf8("corridor:" + label))
import { concat, keccak256, toHex, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";

export function deployerKey(): Hex {
  const raw = (process.env.DEPLOYER_PRIVATE_KEY ?? "").trim();
  if (!raw) throw new Error("DEPLOYER_PRIVATE_KEY is not set");
  return (raw.startsWith("0x") ? raw : `0x${raw}`) as Hex;
}

export function derivedKey(label: "sender" | "payoutA" | "payoutB"): Hex {
  return keccak256(concat([deployerKey(), toHex(`corridor:${label}`)]));
}

export function corridorAccounts() {
  return {
    deployer: privateKeyToAccount(deployerKey()),
    sender: privateKeyToAccount(derivedKey("sender")),
    payoutA: privateKeyToAccount(derivedKey("payoutA")),
    payoutB: privateKeyToAccount(derivedKey("payoutB")),
  };
}
