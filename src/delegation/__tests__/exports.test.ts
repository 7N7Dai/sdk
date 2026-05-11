import { describe, it, expect } from "vitest";
import * as delegation from "../index";

describe("delegation/index exports", () => {
  it("exports DelegationClient", () => {
    expect(delegation.DelegationClient).toBeDefined();
  });

  it("exports constants", () => {
    expect(delegation.CAVEAT_ENFORCERS).toBeDefined();
    expect(delegation.DELEGATION_EIP712_DOMAIN).toBeDefined();
    expect(delegation.ROOT_AUTHORITY).toBeDefined();
  });
});
