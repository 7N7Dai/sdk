import { describe, it, expect, vi } from "vitest";
import { ConfigError } from "../types";

// Mock ethers to avoid real provider creation
vi.mock("ethers", () => {
  const Contract = vi.fn().mockImplementation(() => ({}));
  const JsonRpcProvider = vi.fn().mockImplementation(() => ({}));
  const Wallet = vi.fn().mockImplementation(function (this: Record<string, unknown>, pk: string, provider: unknown) {
    this.address = "0x1234567890abcdef1234567890abcdef12345678";
    this.provider = provider;
    return this;
  });
  return {
    ethers: {
      Contract,
      JsonRpcProvider,
      Wallet,
      parseUnits: vi.fn(),
      formatUnits: vi.fn(),
    },
  };
});

import { SevenNSevenD } from "../client";

describe("SevenNSevenD", () => {
  it("constructs with required config", () => {
    const sdk = new SevenNSevenD({ apiKey: "test-key" });
    expect(sdk.api).toBeDefined();
    expect(sdk.vault).toBeDefined();
    expect(sdk.staking).toBeDefined();
    expect(sdk.token).toBeDefined();
  });

  it("throws ConfigError when apiKey is missing", () => {
    expect(() => new SevenNSevenD({ apiKey: "" })).toThrow(ConfigError);
    expect(() => new SevenNSevenD({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("throws ConfigError for unknown network", () => {
    expect(
      () => new SevenNSevenD({ apiKey: "key", network: "badnet" as "testnet" }),
    ).toThrow(ConfigError);
    expect(
      () => new SevenNSevenD({ apiKey: "key", network: "badnet" as "testnet" }),
    ).toThrow("Unknown network");
  });

  it("defaults to testnet", () => {
    const sdk = new SevenNSevenD({ apiKey: "key" });
    expect(sdk).toBeDefined();
  });

  it("accepts mainnet network", () => {
    const sdk = new SevenNSevenD({ apiKey: "key", network: "mainnet" });
    expect(sdk).toBeDefined();
  });

  it("accepts custom apiUrl and rpcUrl", () => {
    const sdk = new SevenNSevenD({
      apiKey: "key",
      apiUrl: "https://custom-api.com",
      rpcUrl: "https://custom-rpc.com",
    });
    expect(sdk).toBeDefined();
  });

  it("creates signer when privateKey provided", () => {
    const sdk = new SevenNSevenD({
      apiKey: "key",
      privateKey: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    });
    expect(sdk).toBeDefined();
  });
});
