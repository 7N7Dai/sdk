import { describe, it, expect, vi, beforeEach } from "vitest";
import { DelegationClient } from "../client";
import { ROOT_AUTHORITY } from "../constants";
import type { Address } from "viem";

// Mock MetaMask smart-accounts-kit for environment path tests
vi.mock("@metamask/smart-accounts-kit", async (importOriginal) => {
  const original = await importOriginal<typeof import("@metamask/smart-accounts-kit")>();
  return {
    ...original,
    createDelegation: vi.fn(),
  };
});

const AGENT_ADDRESS = "0x992264E591fC70a467b6a5B3763DE94384989Dd7" as Address;
const USER_ADDRESS = "0x1234567890abcdef1234567890abcdef12345678" as Address;
const VAULT_ADDRESS = "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" as Address;
const USDC_ADDRESS = "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" as Address;

describe("DelegationClient", () => {
  it("constructs with required config", () => {
    const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });
    expect(client.agentAddress).toBe(AGENT_ADDRESS);
    expect(client.chainId).toBe(421614);
  });

  it("accepts custom chainId", () => {
    const client = new DelegationClient({
      agentAddress: AGENT_ADDRESS,
      chainId: 42161,
    });
    expect(client.chainId).toBe(42161);
  });

  it("throws if agentAddress is missing", () => {
    expect(
      () => new DelegationClient({ agentAddress: "" as Address }),
    ).toThrow("agentAddress is required");
  });

  describe("buildVaultDepositDelegation", () => {
    const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });

    it("returns a valid unsigned delegation", () => {
      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 1000_000000n, // 1000 USDC
        expiry: 0n,
      });

      expect(delegation.delegator).toBe(USER_ADDRESS);
      expect(delegation.delegate).toBe(AGENT_ADDRESS);
      expect(delegation.authority).toBe(ROOT_AUTHORITY);
      expect(delegation.signature).toBe("0x");
      expect(typeof delegation.salt).toBe("bigint");
      expect(delegation.caveats).toEqual([]);
    });

    it("throws if maxAmount is zero", () => {
      expect(() =>
        client.buildVaultDepositDelegation(USER_ADDRESS, {
          vaultAddress: VAULT_ADDRESS,
          usdcAddress: USDC_ADDRESS,
          maxAmount: 0n,
          expiry: 0n,
        }),
      ).toThrow("maxAmount must be positive");
    });

    it("throws if maxAmount is negative", () => {
      expect(() =>
        client.buildVaultDepositDelegation(USER_ADDRESS, {
          vaultAddress: VAULT_ADDRESS,
          usdcAddress: USDC_ADDRESS,
          maxAmount: -1n,
          expiry: 0n,
        }),
      ).toThrow("maxAmount must be positive");
    });

    it("throws if expiry is negative", () => {
      expect(() =>
        client.buildVaultDepositDelegation(USER_ADDRESS, {
          vaultAddress: VAULT_ADDRESS,
          usdcAddress: USDC_ADDRESS,
          maxAmount: 100_000000n,
          expiry: -1n,
        }),
      ).toThrow("expiry must be non-negative");
    });
  });

  describe("getDelegationStatus", () => {
    it("returns active (stub)", () => {
      const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });
      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 100_000000n,
        expiry: 0n,
      });
      expect(client.getDelegationStatus(delegation)).toBe("active");
    });
  });

  describe("with environment (MetaMask toolkit)", () => {
    it("falls back to structural delegation without environment", () => {
      const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });
      expect(client.environment).toBeUndefined();

      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 1000_000000n,
        expiry: 0n,
      });

      // Without environment, should get structural delegation (no caveats)
      expect(delegation.caveats).toEqual([]);
      expect(delegation.authority).toBe(ROOT_AUTHORITY);
    });

    it("accepts environment config for toolkit integration", () => {
      // Verify the client stores environment when provided
      const mockEnv = { caveatEnforcers: {} } as any;
      const client = new DelegationClient({
        agentAddress: AGENT_ADDRESS,
        environment: mockEnv,
      });
      expect(client.environment).toBe(mockEnv);
    });
  });

  describe("summarize", () => {
    it("produces human-readable summary without expiry", () => {
      const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });
      const config = {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 500_000000n,
        expiry: 0n,
      };
      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, config);
      const result = client.summarize(delegation, config);

      expect(result.summary).toContain("500.00 USDC");
      expect(result.summary).toContain("no expiry");
      expect(result.summary).toContain(AGENT_ADDRESS);
      expect(result.delegation).toBe(delegation);
    });

    it("includes expiry date when set", () => {
      const client = new DelegationClient({ agentAddress: AGENT_ADDRESS });
      const config = {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 100_000000n,
        expiry: 1735689600n, // 2025-01-01T00:00:00Z
      };
      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, config);
      const result = client.summarize(delegation, config);

      expect(result.summary).toContain("expires");
      expect(result.summary).toContain("2025");
    });
  });

  describe("buildVaultDepositDelegation with environment (MetaMask toolkit path)", () => {
    const mockEnv = { caveatEnforcers: {} } as any;

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("calls mmCreateDelegation and maps to internal delegation when environment is set", async () => {
      const { createDelegation } = await import("@metamask/smart-accounts-kit");
      const mockMMDelegation = {
        authority: "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
        caveats: [
          {
            enforcer: "0xENFORCER" as Address,
            terms: "0xTERMS" as `0x${string}`,
          },
        ],
        salt: "12345",
        signature: "0xSIG",
      };
      (createDelegation as ReturnType<typeof vi.fn>).mockReturnValue(mockMMDelegation);

      const client = new DelegationClient({
        agentAddress: AGENT_ADDRESS,
        environment: mockEnv,
      });

      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 1000_000000n,
        expiry: 0n,
      });

      expect(createDelegation).toHaveBeenCalledWith({
        to: AGENT_ADDRESS,
        from: USER_ADDRESS,
        environment: mockEnv,
        scope: expect.objectContaining({
          tokenAddress: USDC_ADDRESS,
          maxAmount: 1000_000000n,
        }),
      });

      expect(delegation.delegator).toBe(USER_ADDRESS);
      expect(delegation.delegate).toBe(AGENT_ADDRESS);
      expect(delegation.authority).toBe(mockMMDelegation.authority);
      expect(delegation.caveats).toHaveLength(1);
      expect(delegation.caveats[0].enforcer).toBe("0xENFORCER");
      expect(delegation.caveats[0].terms).toBe("0xTERMS");
      expect(delegation.salt).toBe(12345n);
      expect(delegation.signature).toBe("0xSIG");
    });

    it("handles mmDelegation with missing optional fields (null/undefined fallbacks)", async () => {
      const { createDelegation } = await import("@metamask/smart-accounts-kit");
      const mockMMDelegation = {
        // authority and caveats omitted (undefined) → fallback to ROOT_AUTHORITY and []
        salt: undefined,
        signature: undefined,
      };
      (createDelegation as ReturnType<typeof vi.fn>).mockReturnValue(mockMMDelegation);

      const client = new DelegationClient({
        agentAddress: AGENT_ADDRESS,
        environment: mockEnv,
      });

      const delegation = client.buildVaultDepositDelegation(USER_ADDRESS, {
        vaultAddress: VAULT_ADDRESS,
        usdcAddress: USDC_ADDRESS,
        maxAmount: 500_000000n,
        expiry: 0n,
      });

      expect(delegation.authority).toBe(ROOT_AUTHORITY);
      expect(delegation.caveats).toEqual([]);
      expect(delegation.salt).toBe(0n);
      expect(delegation.signature).toBe("0x");
    });
  });
});
