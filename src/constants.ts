export const NETWORKS = {
  testnet: {
    chainId: 11155111,
    name: "Sepolia",
    rpcUrl: "https://rpc.sepolia.org",
    explorerUrl: "https://sepolia.etherscan.io",
    apiUrl: "https://api-testnet-7n7d.herokuapp.com",
    contracts: {
      token: "0x8D8572E3bBC1F813997b9C4503c2243CcF3f2D72",
      usdc: "0x10297B02cFBe672267903E92deEc36Cff24C5D77",
      profitDistributor: "0xA9dBEBd6898961cB5B3DA7BeeA9b3A1974956771",
      tradingVault: "0x3728F306Bc29d2A702cDb7919495E54F809405F8",
      governanceDao: "0x3DE4AB52e6Aaba118aa681eC83fb7c1bC176f664",
    },
  },
  mainnet: {
    chainId: 1,
    name: "Ethereum Mainnet",
    rpcUrl: "https://eth.llamarpc.com",
    explorerUrl: "https://etherscan.io",
    apiUrl: "https://api-7n7d.herokuapp.com",
    contracts: {
      token: "",
      usdc: "",
      profitDistributor: "",
      tradingVault: "",
      governanceDao: "",
    },
  },
} as const;

export const DECIMALS = {
  USDC: 6,
  TOKEN: 18,
  SHARES: 18,
} as const;

export const API_PATHS = {
  status: "/api/v1/agent/status",
  positions: "/api/v1/agent/positions",
  balance: "/api/v1/agent/balance",
  chat: "/api/v1/agent/chat",
  contracts: "/api/v1/agent/contracts",
  health: "/api/v1/agent/health",
} as const;
