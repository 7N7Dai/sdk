/**
 * ERC-7710 Delegation types for trustless vault deposits.
 *
 * These types model the MetaMask Delegation Toolkit concepts
 * used to grant limited, purpose-specific permissions for
 * depositing into the 7N7D trading vault without exposing
 * full wallet control.
 */

import type { Address, Hex } from "viem";

/** A caveat restricts what actions a delegation permits. */
export interface Caveat {
  /** Address of the caveat enforcer contract */
  enforcer: Address;
  /** ABI-encoded terms the enforcer validates */
  terms: Hex;
}

/** A delegation grants specific permissions from a delegator to a delegate. */
export interface Delegation {
  /** Address granting the delegation */
  delegator: Address;
  /** Address receiving the delegation (the 7N7D agent) */
  delegate: Address;
  /** Smart account implementation authority */
  authority: Hex;
  /** Caveats restricting the delegation scope */
  caveats: Caveat[];
  /** Random salt for uniqueness */
  salt: bigint;
  /** EIP-712 signature from the delegator */
  signature: Hex;
}

/** Configuration for creating a vault deposit delegation. */
export interface VaultDepositDelegationConfig {
  /** The vault contract address to deposit into */
  vaultAddress: Address;
  /** The USDC token address */
  usdcAddress: Address;
  /** Maximum amount (in USDC base units) the delegate can deposit */
  maxAmount: bigint;
  /** Unix timestamp after which the delegation expires (0 = no expiry) */
  expiry: bigint;
}

/** Result of creating a delegation. */
export interface DelegationResult {
  /** The signed delegation object */
  delegation: Delegation;
  /** Human-readable summary of what was delegated */
  summary: string;
}

/** Status of a delegation. */
export type DelegationStatus = "active" | "expired" | "revoked" | "redeemed";
