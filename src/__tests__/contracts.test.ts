import { describe, it, expect, vi, beforeEach } from "vitest";
import { ethers } from "ethers";
import { VaultClient, StakingClient, TokenClient } from "../contracts";
import { ConfigError, ContractError } from "../types";

// Mock ethers
vi.mock("ethers", () => {
  const mockContract = {
    approve: vi.fn(),
    getAddress: vi.fn().mockResolvedValue("0xvault"),
    deposit: vi.fn(),
    requestWithdrawal: vi.fn(),
    balanceOf: vi.fn(),
    convertToAssets: vi.fn(),
    totalAssets: vi.fn(),
    withdrawalRequests: vi.fn(),
    stake: vi.fn(),
    withdraw: vi.fn(),
    earned: vi.fn(),
    getReward: vi.fn(),
  };

  return {
    ethers: {
      Contract: vi.fn().mockImplementation(() => ({ ...mockContract })),
      JsonRpcProvider: vi.fn().mockImplementation(() => ({})),
      Wallet: vi.fn().mockImplementation(function (this: Record<string, unknown>) {
        this.address = "0xsigner";
        return this;
      }),
      parseUnits: vi.fn().mockReturnValue(1000000n),
      formatUnits: vi.fn().mockReturnValue("1000.0"),
    },
  };
});

function makeConfig(withSigner = true) {
  const provider = new ethers.JsonRpcProvider("http://localhost:8545", 1);
  const signer = withSigner ? new ethers.Wallet("0xkey", provider) : undefined;
  return {
    provider,
    signer,
    addresses: {
      token: "0xtoken",
      usdc: "0xusdc",
      profitDistributor: "0xdist",
      tradingVault: "0xvault",
    },
    explorerUrl: "https://etherscan.io",
  };
}

const mockTxReceipt = { hash: "0xtxhash" };
const mockTx = { wait: vi.fn().mockResolvedValue(mockTxReceipt) };

describe("VaultClient", () => {
  let vault: VaultClient;

  beforeEach(() => {
    vault = new VaultClient(makeConfig());
  });

  it("constructs without signer", () => {
    const v = new VaultClient(makeConfig(false));
    expect(v).toBeDefined();
  });

  it("deposit() requires signer", async () => {
    const v = new VaultClient(makeConfig(false));
    await expect(v.deposit("100")).rejects.toThrow(ConfigError);
  });

  it("deposit() approves and deposits", async () => {
    // Access internal contract via any
    const v = vault as unknown as { vault: Record<string, unknown>; usdc: Record<string, unknown> };
    (v.usdc.approve as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);
    (v.vault.deposit as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);
    (v.vault.getAddress as ReturnType<typeof vi.fn>).mockResolvedValue("0xvault");

    const result = await vault.deposit("100");
    expect(result.txHash).toBe("0xtxhash");
    expect(result.explorerLink).toContain("0xtxhash");
  });

  it("deposit() wraps errors as ContractError", async () => {
    const v = vault as unknown as { usdc: Record<string, unknown>; vault: Record<string, unknown> };
    (v.vault.getAddress as ReturnType<typeof vi.fn>).mockResolvedValue("0xvault");
    (v.usdc.approve as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("revert"));

    await expect(vault.deposit("100")).rejects.toThrow(ContractError);
  });

  it("withdraw() requires signer", async () => {
    const v = new VaultClient(makeConfig(false));
    await expect(v.withdraw("10")).rejects.toThrow(ConfigError);
  });

  it("withdraw() calls requestWithdrawal", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.requestWithdrawal as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);

    const result = await vault.withdraw("10");
    expect(result.txHash).toBe("0xtxhash");
  });

  it("withdraw() wraps errors", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.requestWithdrawal as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(vault.withdraw("10")).rejects.toThrow(ContractError);
  });

  it("balance() returns formatted value", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.balanceOf as ReturnType<typeof vi.fn>).mockResolvedValue(1000000000000000000n);

    const bal = await vault.balance("0xaddr");
    expect(bal).toBe("1000.0");
  });

  it("balance() wraps errors", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.balanceOf as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(vault.balance("0xaddr")).rejects.toThrow(ContractError);
  });

  it("sharePrice() returns formatted value", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.convertToAssets as ReturnType<typeof vi.fn>).mockResolvedValue(1000000n);

    const price = await vault.sharePrice();
    expect(price).toBe("1000.0");
  });

  it("sharePrice() wraps errors", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.convertToAssets as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(vault.sharePrice()).rejects.toThrow(ContractError);
  });

  it("totalAssets() returns formatted value", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.totalAssets as ReturnType<typeof vi.fn>).mockResolvedValue(5000000000n);

    const total = await vault.totalAssets();
    expect(total).toBe("1000.0");
  });

  it("totalAssets() wraps errors", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.totalAssets as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(vault.totalAssets()).rejects.toThrow(ContractError);
  });

  it("withdrawalRequest() returns structured data", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.withdrawalRequests as ReturnType<typeof vi.fn>).mockResolvedValue([
      100n, 1700000000n, false,
    ]);

    const req = await vault.withdrawalRequest("0xaddr");
    expect(req.shares).toBe(100n);
    expect(req.requestTime).toBe(1700000000n);
    expect(req.processed).toBe(false);
  });

  it("withdrawalRequest() wraps errors", async () => {
    const v = vault as unknown as { vault: Record<string, unknown> };
    (v.vault.withdrawalRequests as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(vault.withdrawalRequest("0xaddr")).rejects.toThrow(ContractError);
  });
});

describe("StakingClient", () => {
  let staking: StakingClient;

  beforeEach(() => {
    staking = new StakingClient(makeConfig());
  });

  it("constructs without signer", () => {
    const s = new StakingClient(makeConfig(false));
    expect(s).toBeDefined();
  });

  it("stake() requires signer", async () => {
    const s = new StakingClient(makeConfig(false));
    await expect(s.stake("100")).rejects.toThrow(ConfigError);
  });

  it("stake() approves and stakes", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown>; token: Record<string, unknown> };
    (s.token.approve as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);
    (s.distributor.getAddress as ReturnType<typeof vi.fn>).mockResolvedValue("0xdist");
    (s.distributor.stake as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);

    const result = await staking.stake("100");
    expect(result.txHash).toBe("0xtxhash");
  });

  it("stake() wraps errors", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown>; token: Record<string, unknown> };
    (s.distributor.getAddress as ReturnType<typeof vi.fn>).mockResolvedValue("0xdist");
    (s.token.approve as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(staking.stake("100")).rejects.toThrow(ContractError);
  });

  it("unstake() requires signer", async () => {
    const s = new StakingClient(makeConfig(false));
    await expect(s.unstake("100")).rejects.toThrow(ConfigError);
  });

  it("unstake() calls withdraw", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.withdraw as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);

    const result = await staking.unstake("100");
    expect(result.txHash).toBe("0xtxhash");
  });

  it("unstake() wraps errors", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.withdraw as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(staking.unstake("100")).rejects.toThrow(ContractError);
  });

  it("earned() returns formatted value", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.earned as ReturnType<typeof vi.fn>).mockResolvedValue(5000000n);

    const rewards = await staking.earned("0xaddr");
    expect(rewards).toBe("1000.0");
  });

  it("earned() wraps errors", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.earned as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(staking.earned("0xaddr")).rejects.toThrow(ContractError);
  });

  it("claim() requires signer", async () => {
    const s = new StakingClient(makeConfig(false));
    await expect(s.claim()).rejects.toThrow(ConfigError);
  });

  it("claim() calls getReward", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.getReward as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);

    const result = await staking.claim();
    expect(result.txHash).toBe("0xtxhash");
  });

  it("claim() wraps errors", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.getReward as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(staking.claim()).rejects.toThrow(ContractError);
  });

  it("balance() returns formatted value", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.balanceOf as ReturnType<typeof vi.fn>).mockResolvedValue(1000000000000000000n);

    const bal = await staking.balance("0xaddr");
    expect(bal).toBe("1000.0");
  });

  it("balance() wraps errors", async () => {
    const s = staking as unknown as { distributor: Record<string, unknown> };
    (s.distributor.balanceOf as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(staking.balance("0xaddr")).rejects.toThrow(ContractError);
  });
});

describe("TokenClient", () => {
  let token: TokenClient;

  beforeEach(() => {
    token = new TokenClient(makeConfig());
  });

  it("constructs without signer", () => {
    const t = new TokenClient(makeConfig(false));
    expect(t).toBeDefined();
  });

  it("balance() returns formatted value", async () => {
    const t = token as unknown as { token: Record<string, unknown> };
    (t.token.balanceOf as ReturnType<typeof vi.fn>).mockResolvedValue(1000000000000000000n);

    const bal = await token.balance("0xaddr");
    expect(bal).toBe("1000.0");
  });

  it("balance() wraps errors", async () => {
    const t = token as unknown as { token: Record<string, unknown> };
    (t.token.balanceOf as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(token.balance("0xaddr")).rejects.toThrow(ContractError);
  });

  it("approve() requires signer", async () => {
    const t = new TokenClient(makeConfig(false));
    await expect(t.approve("0xspender", "100")).rejects.toThrow(ConfigError);
  });

  it("approve() calls token.approve", async () => {
    const t = token as unknown as { token: Record<string, unknown> };
    (t.token.approve as ReturnType<typeof vi.fn>).mockResolvedValue(mockTx);

    const result = await token.approve("0xspender", "100");
    expect(result.txHash).toBe("0xtxhash");
  });

  it("approve() wraps errors", async () => {
    const t = token as unknown as { token: Record<string, unknown> };
    (t.token.approve as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("fail"));

    await expect(token.approve("0xspender", "100")).rejects.toThrow(ContractError);
  });
});
