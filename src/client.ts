import { ethers } from "ethers";
import { ApiClient } from "./api";
import { VaultClient, StakingClient, TokenClient } from "./contracts";
import { NETWORKS } from "./constants";
import { ConfigError, type SevenNSevenDConfig } from "./types";

export class SevenNSevenD {
  public readonly api: ApiClient;
  public readonly vault: VaultClient;
  public readonly staking: StakingClient;
  public readonly token: TokenClient;

  constructor(config: SevenNSevenDConfig) {
    if (!config.apiKey) {
      throw new ConfigError("apiKey is required");
    }

    const network = config.network ?? "testnet";
    const networkConfig = NETWORKS[network];
    if (!networkConfig) {
      throw new ConfigError(`Unknown network: ${network}`);
    }

    const apiUrl = config.apiUrl ?? networkConfig.apiUrl;
    const rpcUrl = config.rpcUrl ?? networkConfig.rpcUrl;

    // REST API client
    this.api = new ApiClient(apiUrl, config.apiKey);

    // On-chain clients
    const provider = new ethers.JsonRpcProvider(rpcUrl, networkConfig.chainId);
    const signer = config.privateKey
      ? new ethers.Wallet(config.privateKey, provider)
      : undefined;

    const contractsConfig = {
      provider,
      signer,
      addresses: networkConfig.contracts,
      explorerUrl: networkConfig.explorerUrl,
    };

    this.vault = new VaultClient(contractsConfig);
    this.staking = new StakingClient(contractsConfig);
    this.token = new TokenClient(contractsConfig);
  }
}
