#!/bin/sh
# Rehearse the HSK mainnet deploy and the full demo on a LOCAL FORK of chain 177, with the real
# USDC.e contract and mainnet state, before spending real funds. Nothing touches mainnet.
#   scripts/rehearse-mainnet-fork.sh [out-dir]
# Uses a throwaway key (generated if FORK_KEY_FILE is unset), never your real deployer key.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:-$(mktemp -d)}
mkdir -p "$OUT"
export no_proxy=127.0.0.1,localhost NO_PROXY=127.0.0.1,localhost
KEY_FILE=${FORK_KEY_FILE:-$OUT/fork.key}
[ -f "$KEY_FILE" ] || (umask 077; node -e 'console.log("0x"+require("crypto").randomBytes(32).toString("hex"))' > "$KEY_FILE")
DEPLOYER_PRIVATE_KEY=$(cat "$KEY_FILE")
export DEPLOYER_PRIVATE_KEY

rpc() { curl -s --noproxy '*' -X POST 127.0.0.1:8545 -H 'content-type: application/json' -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"$1\",\"params\":[]}"; }

cd "$ROOT/contracts"
FORK_CHAIN_ID=177 npx hardhat node --fork "${HSK_MAINNET_RPC:-https://mainnet.hsk.xyz}" --port 8545 > "$OUT/fork-node.log" 2>&1 &
NODE_PID=$!
trap 'kill $NODE_PID 2>/dev/null || true' EXIT
i=0
until rpc eth_chainId | grep -q result; do
  i=$((i + 1)); [ "$i" -gt 60 ] && { echo "fork node did not start"; exit 1; }
  sleep 2
done
echo "fork of chain 177 at block $(rpc eth_blockNumber)"

npx hardhat run scripts/fork-fund.js --network hashkeyMainnetFork
npx hardhat run scripts/deploy.js --network hashkeyMainnetFork
npx hardhat run scripts/fund.js --network hashkeyMainnetFork

cd "$ROOT/agent"
CORRIDOR_NETWORK=mainnet HSK_MAINNET_RPC=http://127.0.0.1:8545 \
  CORRIDOR_DEPLOYMENT_FILE="$ROOT/contracts/deployments/hashkeyMainnetFork.json" \
  CORRIDOR_DATA_DIR="$OUT/data" CORRIDOR_SLA_SECONDS="${CORRIDOR_SLA_SECONDS:-90}" npm run demo
echo "rehearsal output: $OUT"
