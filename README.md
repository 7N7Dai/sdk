# @7n7d/sdk

TypeScript SDK for the 7N7D protocol — REST API and on-chain contract interactions.

## Installation

```bash
npm install @7n7d/sdk
# or
pnpm add @7n7d/sdk
```

## Quick Start

```typescript
import { SevenNSevenD } from "@7n7d/sdk";

const client = new SevenNSevenD({
  apiKey: "your-api-key",
  network: "testnet",
  privateKey: process.env.PRIVATE_KEY, // optional, for on-chain txs
});

// REST API
const status = await client.api.status();
const positions = await client.api.positions();
const chat = await client.api.chat("What is the current APY?");

// Vault (ERC-4626)
await client.vault.deposit("1000"); // Deposit 1000 USDC
await client.vault.withdraw("500"); // Request withdrawal of 500 shares
const tvl = await client.vault.totalAssets();
const price = await client.vault.sharePrice();

// Staking
await client.staking.stake("1000"); // Stake 1000 7N7D
await client.staking.unstake("500"); // Unstake 500 7N7D
const rewards = await client.staking.earned("0x...");
await client.staking.claim(); // Claim USDC rewards

// Token
const balance = await client.token.balance("0x...");
await client.token.approve("0x...", "1000");
```

## Configuration

| Option       | Required | Default                                  | Description                     |
| ------------ | -------- | ---------------------------------------- | ------------------------------- |
| `apiKey`     | Yes      | —                                        | API key for agent endpoints     |
| `apiUrl`     | No       | `https://api-testnet-7n7d.herokuapp.com` | Base URL for the REST API       |
| `rpcUrl`     | No       | `https://rpc.sepolia.org`                | Ethereum JSON-RPC URL           |
| `privateKey` | No       | —                                        | Private key for on-chain txs    |
| `network`    | No       | `"testnet"`                              | `"testnet"` or `"mainnet"`      |

## Error Handling

The SDK exports typed error classes:

- `ApiError` — HTTP errors from the REST API
- `ContractError` — On-chain transaction failures
- `ConfigError` — Invalid configuration

```typescript
import { ApiError, ContractError } from "@7n7d/sdk";

try {
  await client.vault.deposit("1000");
} catch (err) {
  if (err instanceof ContractError) {
    console.error("Transaction failed:", err.message);
  }
}
```
