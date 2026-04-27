/**
 * DelegationClient — ERC-7710 delegation flows for trustless vault deposits.
 *
 * Integrates @metamask/smart-accounts-kit to create, sign, and summarize
 * delegations that allow the 7N7D trading agent to deposit USDC into the
 * vault on a user's behalf — without the user handing over private keys.
 *
 * Phase 1: types + structure (done).
 * Phase 2 (this PR): real MetaMask toolkit integration for delegation creation.
 * Phase 3: on-chain redemption + agent-side execution.
 */

import type { Address, Hex } from "viem";
import {
  createDelegation as mmCreateDelegation,
  type Delegation as MMDelegation,
  type SmartAccountsEnvironment,
  ScopeType,
} from "@metamask/smart-accounts-kit";
import type {
  Delegation,
  DelegationResult,
  DelegationStatus,
  VaultDepositDelegationConfig,
} from "./types";
import { ROOT_AUTHORITY } from "./constants";

export interface DelegationClientConfig {
  /** Chain ID (default: 421614 for Arbitrum Sepolia) */
  chainId?: number;
  /** The 7N7D agent address that will act as delegate */
  agentAddress: Address;
  /**
   * MetaMask Smart Accounts environment containing deployed contract addresses.
   * Obtain via `getSmartAccountsEnvironment({ chain })` from @metamask/smart-accounts-kit.
   * Required for creating real delegations with enforceable caveats.
   */
  environment?: SmartAccountsEnvironment;
}

/**
 * Maps a MetaMask Delegation to our internal Delegation type.
 */
function toInternalDelegation(
  mmDelegation: MMDelegation,
  delegator: Address,
  delegate: Address,
): Delegation {
  return {
    delegator,
    delegate,
    authority: (mmDelegation.authority ?? ROOT_AUTHORITY) as Hex,
    caveats: (mmDelegation.caveats ?? []).map((c) => ({
      enforcer: c.enforcer as Address,
      terms: c.terms as Hex,
    })),
    salt: mmDelegation.salt ? BigInt(mmDelegation.salt) : 0n,
    signature: (mmDelegation.signature ?? "0x") as Hex,
  };
}

export class DelegationClient {
  readonly chainId: number;
  readonly agentAddress: Address;
  readonly environment?: SmartAccountsEnvironment;

  constructor(config: DelegationClientConfig) {
    if (!config.agentAddress) {
      throw new Error("agentAddress is required");
    }
    this.chainId = config.chainId ?? 421614;
    this.agentAddress = config.agentAddress;
    this.environment = config.environment;
  }

  /**
   * Build an unsigned delegation for a vault deposit using the MetaMask
   * Delegation Toolkit. The delegation is scoped to transfer a capped
   * amount of USDC — the agent can then redeem it to call vault.deposit().
   *
   * Requires `environment` to be set in the client config. If not set,
   * falls back to a structural-only delegation (no enforceable caveats).
   *
   * The caller must sign this delegation with their smart account via
   * `smartAccount.signDelegation({ delegation })`.
   *
   * @param delegator - Address of the user's smart account
   * @param config - Vault deposit configuration (vault, USDC, max amount, expiry)
   * @returns An unsigned Delegation object ready for signing
   */
  buildVaultDepositDelegation(
    delegator: Address,
    config: VaultDepositDelegationConfig,
  ): Delegation {
    if (config.maxAmount <= 0n) {
      throw new Error("maxAmount must be positive");
    }

    if (config.expiry < 0n) {
      throw new Error("expiry must be non-negative");
    }

    if (!this.environment) {
      // Fallback: return structural delegation without toolkit caveats.
      // Useful for testing and when environment isn't available.
      return {
        delegator,
        delegate: this.agentAddress,
        authority: ROOT_AUTHORITY as Hex,
        caveats: [],
        salt: BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)),
        signature: "0x" as Hex,
      };
    }

    // Use MetaMask's createDelegation with ERC20 transfer scope.
    // This creates a delegation that allows the agent to move up to
    // maxAmount of USDC from the delegator's smart account.
    const mmDelegation = mmCreateDelegation({
      to: this.agentAddress,
      from: delegator,
      environment: this.environment,
      scope: {
        type: ScopeType.Erc20TransferAmount,
        tokenAddress: config.usdcAddress,
        maxAmount: config.maxAmount,
      },
    });

    return toInternalDelegation(mmDelegation, delegator, this.agentAddress);
  }

  /**
   * Check the status of a delegation.
   * Phase 3 will query on-chain DelegationManager for real status.
   */
  getDelegationStatus(_delegation: Delegation): DelegationStatus {
    // Phase 3: query on-chain DelegationManager
    return "active";
  }

  /**
   * Create a human-readable summary of a delegation.
   */
  summarize(
    delegation: Delegation,
    config: VaultDepositDelegationConfig,
  ): DelegationResult {
    const amountFormatted = (Number(config.maxAmount) / 1e6).toFixed(2);
    const expiryStr =
      config.expiry === 0n
        ? "no expiry"
        : `expires ${new Date(Number(config.expiry) * 1000).toISOString()}`;

    return {
      delegation,
      summary: `Delegate ${delegation.delegate} may deposit up to ${amountFormatted} USDC into vault ${config.vaultAddress} (${expiryStr})`,
    };
  }
}
