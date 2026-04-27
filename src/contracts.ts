import { ethers } from "ethers";
import { TRADING_VAULT_ABI } from "./abis/TradingVault";
import { USDC_ABI } from "./abis/USDC";
import { TOKEN_ABI } from "./abis/Token";
import { PROFIT_DISTRIBUTOR_ABI } from "./abis/ProfitDistributor";
import { DECIMALS } from "./constants";
import { ConfigError, ContractError, type WithdrawalRequest } from "./types";

interface ContractAddresses {
  token: string;
  usdc: string;
  profitDistributor: string;
  tradingVault: string;
}

interface ContractsConfig {
  provider: ethers.JsonRpcProvider;
  signer?: ethers.Wallet;
  addresses: ContractAddresses;
  explorerUrl: string;
}

function requireSigner(signer: ethers.Wallet | undefined): ethers.Wallet {
  if (!signer) {
    throw new ConfigError(
      "A privateKey is required for on-chain transactions",
    );
  }
  return signer;
}

function wrapContractError(message: string, err: unknown): never {
  throw new ContractError(message, err);
}

export class VaultClient {
  private readonly vault: ethers.Contract;
  private readonly usdc: ethers.Contract;
  private readonly signer?: ethers.Wallet;
  private readonly explorerUrl: string;

  constructor(config: ContractsConfig) {
    const runner = config.signer ?? config.provider;
    this.vault = new ethers.Contract(
      config.addresses.tradingVault,
      TRADING_VAULT_ABI,
      runner,
    );
    this.usdc = new ethers.Contract(
      config.addresses.usdc,
      USDC_ABI,
      runner,
    );
    this.signer = config.signer;
    this.explorerUrl = config.explorerUrl;
  }

  /** Deposit USDC into the vault. Amount in human-readable units (e.g. "1000" = 1000 USDC). */
  async deposit(amount: string): Promise<{ txHash: string; explorerLink: string }> {
    const signer = requireSigner(this.signer);
    const parsedAmount = ethers.parseUnits(amount, DECIMALS.USDC);

    try {
      // Approve vault to spend USDC
      const approveTx = await this.usdc.approve(
        await this.vault.getAddress(),
        parsedAmount,
      );
      await approveTx.wait();

      // Deposit into vault
      const depositTx = await this.vault.deposit(
        parsedAmount,
        signer.address,
      );
      const receipt = await depositTx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError(`Deposit of ${amount} USDC failed`, err);
    }
  }

  /** Request withdrawal of vault shares. Amount in human-readable share units. */
  async withdraw(shares: string): Promise<{ txHash: string; explorerLink: string }> {
    requireSigner(this.signer);
    const parsedShares = ethers.parseUnits(shares, DECIMALS.SHARES);

    try {
      const tx = await this.vault.requestWithdrawal(parsedShares);
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError(`Withdrawal request for ${shares} shares failed`, err);
    }
  }

  /** Get vault share balance for an address. Returns human-readable string. */
  async balance(address: string): Promise<string> {
    try {
      const bal: bigint = await this.vault.balanceOf(address);
      return ethers.formatUnits(bal, DECIMALS.SHARES);
    } catch (err) {
      wrapContractError(`Failed to get vault balance for ${address}`, err);
    }
  }

  /** Get current share price (assets per 1 share). */
  async sharePrice(): Promise<string> {
    try {
      const oneShare = ethers.parseUnits("1", DECIMALS.SHARES);
      const assets: bigint = await this.vault.convertToAssets(oneShare);
      return ethers.formatUnits(assets, DECIMALS.USDC);
    } catch (err) {
      wrapContractError("Failed to get share price", err);
    }
  }

  /** Get total vault TVL in USDC. */
  async totalAssets(): Promise<string> {
    try {
      const total: bigint = await this.vault.totalAssets();
      return ethers.formatUnits(total, DECIMALS.USDC);
    } catch (err) {
      wrapContractError("Failed to get total assets", err);
    }
  }

  /** Get withdrawal request status for an address. */
  async withdrawalRequest(address: string): Promise<WithdrawalRequest> {
    try {
      const [shares, requestTime, processed] =
        await this.vault.withdrawalRequests(address);
      return { shares, requestTime, processed };
    } catch (err) {
      wrapContractError(
        `Failed to get withdrawal request for ${address}`,
        err,
      );
    }
  }
}

export class StakingClient {
  private readonly distributor: ethers.Contract;
  private readonly token: ethers.Contract;
  private readonly signer?: ethers.Wallet;
  private readonly explorerUrl: string;

  constructor(config: ContractsConfig) {
    const runner = config.signer ?? config.provider;
    this.distributor = new ethers.Contract(
      config.addresses.profitDistributor,
      PROFIT_DISTRIBUTOR_ABI,
      runner,
    );
    this.token = new ethers.Contract(
      config.addresses.token,
      TOKEN_ABI,
      runner,
    );
    this.signer = config.signer;
    this.explorerUrl = config.explorerUrl;
  }

  /** Stake 7N7D tokens. Amount in human-readable units. */
  async stake(amount: string): Promise<{ txHash: string; explorerLink: string }> {
    const signer = requireSigner(this.signer);
    const parsedAmount = ethers.parseUnits(amount, DECIMALS.TOKEN);

    try {
      // Approve distributor to spend tokens
      const approveTx = await this.token.approve(
        await this.distributor.getAddress(),
        parsedAmount,
      );
      await approveTx.wait();

      const tx = await this.distributor.stake(parsedAmount);
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError(`Staking ${amount} 7N7D failed`, err);
    }
  }

  /** Unstake 7N7D tokens. Amount in human-readable units. */
  async unstake(amount: string): Promise<{ txHash: string; explorerLink: string }> {
    requireSigner(this.signer);
    const parsedAmount = ethers.parseUnits(amount, DECIMALS.TOKEN);

    try {
      const tx = await this.distributor.withdraw(parsedAmount);
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError(`Unstaking ${amount} 7N7D failed`, err);
    }
  }

  /** Get pending USDC rewards for an address. Returns human-readable string. */
  async earned(address: string): Promise<string> {
    try {
      const rewards: bigint = await this.distributor.earned(address);
      return ethers.formatUnits(rewards, DECIMALS.USDC);
    } catch (err) {
      wrapContractError(`Failed to get earned rewards for ${address}`, err);
    }
  }

  /** Claim pending USDC rewards. */
  async claim(): Promise<{ txHash: string; explorerLink: string }> {
    requireSigner(this.signer);

    try {
      const tx = await this.distributor.getReward();
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError("Failed to claim rewards", err);
    }
  }

  /** Get staked balance for an address. Returns human-readable string. */
  async balance(address: string): Promise<string> {
    try {
      const bal: bigint = await this.distributor.balanceOf(address);
      return ethers.formatUnits(bal, DECIMALS.TOKEN);
    } catch (err) {
      wrapContractError(`Failed to get staked balance for ${address}`, err);
    }
  }
}

export class TokenClient {
  private readonly token: ethers.Contract;
  private readonly signer?: ethers.Wallet;
  private readonly explorerUrl: string;

  constructor(config: ContractsConfig) {
    const runner = config.signer ?? config.provider;
    this.token = new ethers.Contract(
      config.addresses.token,
      TOKEN_ABI,
      runner,
    );
    this.signer = config.signer;
    this.explorerUrl = config.explorerUrl;
  }

  /** Get 7N7D token balance for an address. Returns human-readable string. */
  async balance(address: string): Promise<string> {
    try {
      const bal: bigint = await this.token.balanceOf(address);
      return ethers.formatUnits(bal, DECIMALS.TOKEN);
    } catch (err) {
      wrapContractError(`Failed to get token balance for ${address}`, err);
    }
  }

  /** Approve a spender to use 7N7D tokens. Amount in human-readable units. */
  async approve(
    spender: string,
    amount: string,
  ): Promise<{ txHash: string; explorerLink: string }> {
    requireSigner(this.signer);
    const parsedAmount = ethers.parseUnits(amount, DECIMALS.TOKEN);

    try {
      const tx = await this.token.approve(spender, parsedAmount);
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        explorerLink: `${this.explorerUrl}/tx/${receipt.hash}`,
      };
    } catch (err) {
      wrapContractError(`Failed to approve ${amount} 7N7D for ${spender}`, err);
    }
  }
}
