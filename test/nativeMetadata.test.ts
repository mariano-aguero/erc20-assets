import { describe, test, expect } from "bun:test";
import { NATIVE_METADATA, getNativeMetadata } from "../src/nativeMetadata";

describe("nativeMetadata registry", () => {
  test("returns ETH metadata for Ethereum mainnet", () => {
    expect(getNativeMetadata(1)).toEqual({
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    });
  });

  test("returns BNB metadata for BNB Smart Chain", () => {
    expect(getNativeMetadata(56)).toEqual({
      name: "BNB",
      symbol: "BNB",
      decimals: 18,
    });
  });

  test("returns AVAX metadata for Avalanche C-Chain", () => {
    expect(getNativeMetadata(43114)).toEqual({
      name: "Avalanche",
      symbol: "AVAX",
      decimals: 18,
    });
  });

  test("returns XDAI metadata for Gnosis", () => {
    expect(getNativeMetadata(100)).toEqual({
      name: "xDAI",
      symbol: "XDAI",
      decimals: 18,
    });
  });

  test("returns undefined for unknown chainId", () => {
    expect(getNativeMetadata(9999999)).toBeUndefined();
  });

  test("contains all 16 production chainIds", () => {
    const expected = [
      1, 10, 56, 100, 8453, 42161, 42220, 43113, 43114,
      57073, 59144, 84532, 421614, 763373, 11155111, 11155420,
    ];
    for (const chainId of expected) {
      expect(NATIVE_METADATA[chainId]).toBeDefined();
    }
  });
});
