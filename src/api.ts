import { API_PATHS } from "./constants";
import {
  ApiError,
  type ApiResponse,
  type BalanceData,
  type ChatData,
  type ContractsData,
  type HealthData,
  type PositionsData,
  type StatusData,
} from "./types";

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
  ) {}

  private async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": this.apiKey,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new ApiError(
        `API request failed: ${res.status} ${res.statusText} — ${body}`,
        res.status,
      );
    }

    return res.json() as Promise<T>;
  }

  async status(): Promise<ApiResponse<StatusData>> {
    return this.request(API_PATHS.status);
  }

  async positions(): Promise<ApiResponse<PositionsData>> {
    return this.request(API_PATHS.positions);
  }

  async balance(address: string): Promise<ApiResponse<BalanceData>> {
    return this.request(`${API_PATHS.balance}?address=${address}`);
  }

  async chat(
    message: string,
    walletAddress?: string,
    conversationHistory?: Array<{ role: string; content: string }>,
  ): Promise<ApiResponse<ChatData>> {
    return this.request(API_PATHS.chat, {
      method: "POST",
      body: JSON.stringify({ message, walletAddress, conversationHistory }),
    });
  }

  async contracts(): Promise<ApiResponse<ContractsData>> {
    return this.request(API_PATHS.contracts);
  }

  async health(): Promise<HealthData> {
    return this.request(API_PATHS.health);
  }
}
