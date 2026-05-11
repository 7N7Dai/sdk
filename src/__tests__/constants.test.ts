import { describe, it, expect } from "vitest";
import { NETWORKS, DECIMALS, API_PATHS } from "../constants";

describe("NETWORKS", () => {
  it("has testnet config", () => {
    expect(NETWORKS.testnet.chainId).toBe(11155111);
    expect(NETWORKS.testnet.name).toBe("Sepolia");
    expect(NETWORKS.testnet.rpcUrl).toContain("sepolia");
    expect(NETWORKS.testnet.explorerUrl).toContain("sepolia");
    expect(NETWORKS.testnet.apiUrl).toContain("testnet");
    expect(NETWORKS.testnet.contracts.token).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(NETWORKS.testnet.contracts.usdc).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(NETWORKS.testnet.contracts.tradingVault).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(NETWORKS.testnet.contracts.profitDistributor).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(NETWORKS.testnet.contracts.governanceDao).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });

  it("has mainnet config with empty contracts", () => {
    expect(NETWORKS.mainnet.chainId).toBe(1);
    expect(NETWORKS.mainnet.name).toBe("Ethereum Mainnet");
    expect(NETWORKS.mainnet.contracts.token).toBe("");
  });
});

describe("DECIMALS", () => {
  it("has correct decimal values", () => {
    expect(DECIMALS.USDC).toBe(6);
    expect(DECIMALS.TOKEN).toBe(18);
    expect(DECIMALS.SHARES).toBe(18);
  });
});

describe("API_PATHS", () => {
  it("has all expected paths", () => {
    expect(API_PATHS.status).toBe("/api/v1/agent/status");
    expect(API_PATHS.positions).toBe("/api/v1/agent/positions");
    expect(API_PATHS.balance).toBe("/api/v1/agent/balance");
    expect(API_PATHS.chat).toBe("/api/v1/agent/chat");
    expect(API_PATHS.contracts).toBe("/api/v1/agent/contracts");
    expect(API_PATHS.health).toBe("/api/v1/agent/health");
  });
});
