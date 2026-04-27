export interface SevenNSevenDConfig {
  apiKey: string;
  apiUrl?: string;
  rpcUrl?: string;
  privateKey?: string;
  network?: "testnet" | "mainnet";
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data: T;
}

export interface StatusData {
  vault: {
    status: string;
    network: string;
  };
  agent: {
    status: string;
    positions: number;
  };
  timestamp: string;
}

export interface Position {
  [key: string]: unknown;
}

export interface PositionsData {
  positions: Position[];
  timestamp: string;
}

export interface BalanceData {
  address: string;
  network: string;
  contracts: {
    tradingVault: string;
    token: string;
    usdc: string;
  };
  timestamp: string;
}

export interface ChatData {
  response: string;
  intent: string;
  action: unknown | null;
  timestamp: string;
}

export interface ContractsData {
  network: string;
  chainId: string;
  contracts: {
    tradingVault: string;
    token: string;
    usdc: string;
    profitDistributor: string;
    governanceDao: string;
  };
  rpcUrl: string;
  explorerUrl: string;
  timestamp: string;
}

export interface HealthData {
  ok: boolean;
  service: string;
  version: string;
  timestamp: string;
}

export interface WithdrawalRequest {
  shares: bigint;
  requestTime: bigint;
  processed: boolean;
}

export class SdkError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "SdkError";
  }
}

export class ApiError extends SdkError {
  constructor(
    message: string,
    public readonly status: number,
    cause?: unknown,
  ) {
    super(message, "API_ERROR", cause);
    this.name = "ApiError";
  }
}

export class ContractError extends SdkError {
  constructor(message: string, cause?: unknown) {
    super(message, "CONTRACT_ERROR", cause);
    this.name = "ContractError";
  }
}

export class ConfigError extends SdkError {
  constructor(message: string) {
    super(message, "CONFIG_ERROR");
    this.name = "ConfigError";
  }
}
