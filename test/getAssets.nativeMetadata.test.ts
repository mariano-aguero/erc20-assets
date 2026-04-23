import { describe, test, expect, beforeEach } from "bun:test";
import { getAssets, type Address } from "../src";
import { clearDeploymentBlockCache } from "../src/deployBlock";

function mockRpc(opts: { nativeBalance: bigint; chainId?: string }): {
  url: string;
  stop: () => void;
} {
  const chainIdHex = opts.chainId ?? "0x1";
  const srv = Bun.serve({
    port: 0,
    fetch: async (req) => {
      const body = (await req.json()) as { id: number; method: string; params: unknown[] };
      if (body.method === "eth_chainId") {
        return Response.json({ jsonrpc: "2.0", id: body.id, result: chainIdHex });
      }
      if (body.method === "eth_blockNumber") {
        return Response.json({ jsonrpc: "2.0", id: body.id, result: "0x64" });
      }
      if (body.method === "eth_getBalance") {
        return Response.json({
          jsonrpc: "2.0",
          id: body.id,
          result: "0x" + opts.nativeBalance.toString(16),
        });
      }
      if (body.method === "eth_getLogs") {
        return Response.json({ jsonrpc: "2.0", id: body.id, result: [] });
      }
      return Response.json({
        jsonrpc: "2.0",
        id: body.id,
        error: { code: -32601, message: "method not found" },
      });
    },
  });
  return { url: `http://localhost:${srv.port}`, stop: () => srv.stop() };
}

const OWNER = "0xabc0000000000000000000000000000000000000" as Address;

beforeEach(() => clearDeploymentBlockCache());

describe("getAssets native metadata integration", () => {
  test("populates native metadata when chainId is known (Ethereum)", async () => {
    const { url, stop } = mockRpc({ nativeBalance: 1_000_000_000_000_000_000n });
    const entries = await getAssets(OWNER, {
      chainId: 1,
      rpcUrl: url,
      fromBlock: 0n,
      maxLogRange: 10_000,
    });
    expect(entries.length).toBe(1);
    expect(entries[0]!.type).toBe("native");
    expect(entries[0]!.chainId).toBe(1);
    expect(entries[0]!.metadata).toEqual({ decimals: 18, name: "Ether", symbol: "ETH" });
    stop();
  });

  test("populates native metadata when chainId is known (BNB)", async () => {
    const { url, stop } = mockRpc({ nativeBalance: 500n });
    const entries = await getAssets(OWNER, {
      chainId: 56,
      rpcUrl: url,
      fromBlock: 0n,
      maxLogRange: 10_000,
    });
    expect(entries[0]!.metadata).toEqual({ decimals: 18, name: "BNB", symbol: "BNB" });
    expect(entries[0]!.chainId).toBe(56);
    stop();
  });

  test("falls back to empty metadata when chainId is unknown", async () => {
    const { url, stop } = mockRpc({ nativeBalance: 1n });
    const entries = await getAssets(OWNER, {
      chainId: 9999999,
      rpcUrl: url,
      fromBlock: 0n,
      maxLogRange: 10_000,
    });
    expect(entries[0]!.metadata).toEqual({ decimals: 18, name: "", symbol: "" });
    expect(entries[0]!.chainId).toBe(9999999);
    stop();
  });

  test("backward compat: no chainId means no change in output shape", async () => {
    const { url, stop } = mockRpc({ nativeBalance: 1n });
    const entries = await getAssets(OWNER, {
      rpcUrl: url,
      fromBlock: 0n,
      maxLogRange: 10_000,
    });
    expect(entries[0]!.metadata).toEqual({ decimals: 18, name: "", symbol: "" });
    expect(entries[0]!.chainId).toBeUndefined();
    stop();
  });
});
