import { describe, it, expect, vi } from "vitest";

// Mock ethers before importing index
vi.mock("ethers", () => ({
  ethers: {
    Contract: vi.fn().mockImplementation(() => ({})),
    JsonRpcProvider: vi.fn().mockImplementation(() => ({})),
    Wallet: vi.fn().mockImplementation(function (this: Record<string, unknown>) {
      this.address = "0x1234";
      return this;
    }),
    parseUnits: vi.fn(),
    formatUnits: vi.fn(),
  },
}));

import * as sdk from "../index";

describe("index exports", () => {
  it("exports SevenNSevenD", () => {
    expect(sdk.SevenNSevenD).toBeDefined();
  });

  it("exports ApiClient", () => {
    expect(sdk.ApiClient).toBeDefined();
  });

  it("exports VaultClient, StakingClient, TokenClient", () => {
    expect(sdk.VaultClient).toBeDefined();
    expect(sdk.StakingClient).toBeDefined();
    expect(sdk.TokenClient).toBeDefined();
  });

  it("exports constants", () => {
    expect(sdk.NETWORKS).toBeDefined();
    expect(sdk.DECIMALS).toBeDefined();
    expect(sdk.API_PATHS).toBeDefined();
  });

  it("exports error classes", () => {
    expect(sdk.SdkError).toBeDefined();
    expect(sdk.ApiError).toBeDefined();
    expect(sdk.ContractError).toBeDefined();
    expect(sdk.ConfigError).toBeDefined();
  });

  it("exports ABIs", () => {
    expect(sdk.TRADING_VAULT_ABI).toBeDefined();
    expect(sdk.USDC_ABI).toBeDefined();
    expect(sdk.TOKEN_ABI).toBeDefined();
    expect(sdk.PROFIT_DISTRIBUTOR_ABI).toBeDefined();
  });

  it("exports delegation module", () => {
    expect(sdk.DelegationClient).toBeDefined();
    expect(sdk.CAVEAT_ENFORCERS).toBeDefined();
    expect(sdk.DELEGATION_EIP712_DOMAIN).toBeDefined();
    expect(sdk.ROOT_AUTHORITY).toBeDefined();
  });
});
