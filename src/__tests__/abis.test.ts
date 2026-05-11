import { describe, it, expect } from "vitest";
import { TRADING_VAULT_ABI } from "../abis/TradingVault";
import { USDC_ABI } from "../abis/USDC";
import { TOKEN_ABI } from "../abis/Token";
import { PROFIT_DISTRIBUTOR_ABI } from "../abis/ProfitDistributor";

describe("ABIs", () => {
  it("TradingVault ABI is a non-empty array", () => {
    expect(Array.isArray(TRADING_VAULT_ABI)).toBe(true);
    expect(TRADING_VAULT_ABI.length).toBeGreaterThan(0);
  });

  it("TradingVault ABI has deposit function", () => {
    const deposit = TRADING_VAULT_ABI.find(
      (e: { name?: string }) => e.name === "deposit",
    );
    expect(deposit).toBeDefined();
  });

  it("USDC ABI is a non-empty array", () => {
    expect(Array.isArray(USDC_ABI)).toBe(true);
    expect(USDC_ABI.length).toBeGreaterThan(0);
  });

  it("USDC ABI has approve function", () => {
    const approve = USDC_ABI.find(
      (e: { name?: string }) => e.name === "approve",
    );
    expect(approve).toBeDefined();
  });

  it("Token ABI is a non-empty array", () => {
    expect(Array.isArray(TOKEN_ABI)).toBe(true);
    expect(TOKEN_ABI.length).toBeGreaterThan(0);
  });

  it("Token ABI has balanceOf function", () => {
    const balanceOf = TOKEN_ABI.find(
      (e: { name?: string }) => e.name === "balanceOf",
    );
    expect(balanceOf).toBeDefined();
  });

  it("ProfitDistributor ABI is a non-empty array", () => {
    expect(Array.isArray(PROFIT_DISTRIBUTOR_ABI)).toBe(true);
    expect(PROFIT_DISTRIBUTOR_ABI.length).toBeGreaterThan(0);
  });

  it("ProfitDistributor ABI has stake function", () => {
    const stake = PROFIT_DISTRIBUTOR_ABI.find(
      (e: { name?: string }) => e.name === "stake",
    );
    expect(stake).toBeDefined();
  });
});
