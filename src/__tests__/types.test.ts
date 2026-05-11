import { describe, it, expect } from "vitest";
import { SdkError, ApiError, ContractError, ConfigError } from "../types";

describe("SdkError", () => {
  it("constructs with message and code", () => {
    const err = new SdkError("boom", "TEST_ERR");
    expect(err.message).toBe("boom");
    expect(err.code).toBe("TEST_ERR");
    expect(err.name).toBe("SdkError");
    expect(err.cause).toBeUndefined();
    expect(err).toBeInstanceOf(Error);
  });

  it("constructs with cause", () => {
    const cause = new Error("root");
    const err = new SdkError("wrapped", "WRAP", cause);
    expect(err.cause).toBe(cause);
  });
});

describe("ApiError", () => {
  it("constructs with status", () => {
    const err = new ApiError("not found", 404);
    expect(err.message).toBe("not found");
    expect(err.status).toBe(404);
    expect(err.code).toBe("API_ERROR");
    expect(err.name).toBe("ApiError");
    expect(err).toBeInstanceOf(SdkError);
  });

  it("constructs with cause", () => {
    const cause = new Error("network");
    const err = new ApiError("fail", 500, cause);
    expect(err.cause).toBe(cause);
  });
});

describe("ContractError", () => {
  it("constructs with message and cause", () => {
    const cause = new Error("revert");
    const err = new ContractError("tx failed", cause);
    expect(err.message).toBe("tx failed");
    expect(err.code).toBe("CONTRACT_ERROR");
    expect(err.name).toBe("ContractError");
    expect(err.cause).toBe(cause);
    expect(err).toBeInstanceOf(SdkError);
  });

  it("constructs without cause", () => {
    const err = new ContractError("no cause");
    expect(err.cause).toBeUndefined();
  });
});

describe("ConfigError", () => {
  it("constructs with message", () => {
    const err = new ConfigError("missing key");
    expect(err.message).toBe("missing key");
    expect(err.code).toBe("CONFIG_ERROR");
    expect(err.name).toBe("ConfigError");
    expect(err).toBeInstanceOf(SdkError);
  });
});
