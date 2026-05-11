import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ApiClient } from "../api";
import { ApiError } from "../types";

const BASE_URL = "https://api.test.com";
const API_KEY = "test-key-123";

describe("ApiClient", () => {
  let client: ApiClient;
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    client = new ApiClient(BASE_URL, API_KEY);
    fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockFetch(data: unknown, status = 200) {
    fetchSpy.mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? "OK" : "Error",
      json: () => Promise.resolve(data),
      text: () => Promise.resolve(JSON.stringify(data)),
    });
  }

  it("sends correct headers", async () => {
    mockFetch({ ok: true, data: {} });
    await client.status();
    expect(fetchSpy).toHaveBeenCalledWith(
      `${BASE_URL}/api/v1/agent/status`,
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          "X-API-Key": API_KEY,
        }),
      }),
    );
  });

  it("status() returns parsed response", async () => {
    const data = { ok: true, data: { vault: { status: "active" } } };
    mockFetch(data);
    const result = await client.status();
    expect(result).toEqual(data);
  });

  it("positions() calls correct path", async () => {
    mockFetch({ ok: true, data: { positions: [] } });
    await client.positions();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/positions"),
      expect.anything(),
    );
  });

  it("balance() includes address param", async () => {
    mockFetch({ ok: true, data: {} });
    await client.balance("0xabc");
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("address=0xabc"),
      expect.anything(),
    );
  });

  it("chat() sends POST with body", async () => {
    mockFetch({ ok: true, data: { response: "hi" } });
    await client.chat("hello", "0xabc", [{ role: "user", content: "test" }]);
    const call = fetchSpy.mock.calls[0];
    expect(call[1].method).toBe("POST");
    const body = JSON.parse(call[1].body);
    expect(body.message).toBe("hello");
    expect(body.walletAddress).toBe("0xabc");
    expect(body.conversationHistory).toHaveLength(1);
  });

  it("contracts() calls correct path", async () => {
    mockFetch({ ok: true, data: {} });
    await client.contracts();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/contracts"),
      expect.anything(),
    );
  });

  it("health() calls correct path", async () => {
    mockFetch({ ok: true, service: "api" });
    await client.health();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/health"),
      expect.anything(),
    );
  });

  it("throws ApiError on non-ok response", async () => {
    fetchSpy.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      text: () => Promise.resolve("not found"),
    });
    await expect(client.status()).rejects.toThrow(ApiError);
    await expect(client.status()).rejects.toThrow(/404/);
  });

  it("handles text() failure gracefully", async () => {
    fetchSpy.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      text: () => Promise.reject(new Error("fail")),
    });
    await expect(client.status()).rejects.toThrow(ApiError);
  });
});
