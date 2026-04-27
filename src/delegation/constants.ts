/**
 * Delegation module constants.
 */

import type { Address } from "viem";

/**
 * Well-known caveat enforcer addresses.
 * These are deployed by MetaMask's Delegation Framework.
 * Addresses will be updated once deployed to Arbitrum Sepolia.
 */
export const CAVEAT_ENFORCERS = {
  /** Limits the total value that can be transferred */
  allowedAmount: "0x0000000000000000000000000000000000000000" as Address,
  /** Restricts which contract methods can be called */
  allowedMethods: "0x0000000000000000000000000000000000000000" as Address,
  /** Restricts which contract addresses can be called */
  allowedTargets: "0x0000000000000000000000000000000000000000" as Address,
  /** Enforces a time-based expiry on the delegation */
  timestamp: "0x0000000000000000000000000000000000000000" as Address,
} as const;

/**
 * EIP-712 domain for signing delegations.
 * Updated once DelegationManager is deployed to Arbitrum Sepolia.
 */
export const DELEGATION_EIP712_DOMAIN = {
  name: "DelegationManager",
  version: "1",
  chainId: 421614, // Arbitrum Sepolia
  verifyingContract: "0x0000000000000000000000000000000000000000" as Address,
} as const;

/** The zero hash used as root authority for top-level delegations. */
export const ROOT_AUTHORITY =
  "0x0000000000000000000000000000000000000000000000000000000000000000" as const;
