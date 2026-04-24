import { describe, test, expect, beforeEach } from "bun:test";
import { getAssetsMultiChain, type Address } from "../src";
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

describe("getAssetsMultiChain", () => {
  test("returns empty array for empty chains list", async () => {
    const entries = await getAssetsMultiChain(OWNER, []);
    expect(entries).toEqual([]);
  });

  test("flattens entries from multiple chains with chainId populated", async () => {
    const eth = mockRpc({ nativeBalance: 1_000_000_000_000_000_000n });
    const base = mockRpc({ nativeBalance: 2_000_000_000_000_000_000n });

    const entries = await getAssetsMultiChain(OWNER, [
      { chainId: 1, rpcUrl: eth.url, fromBlock: 0n, maxLogRange: 10_000 },
      { chainId: 8453, rpcUrl: base.url, fromBlock: 0n, maxLogRange: 10_000 },
    ]);

    expect(entries.length).toBe(2);

    const ethEntry = entries.find((e) => e.chainId === 1);
    expect(ethEntry).toBeDefined();
    expect(ethEntry!.type).toBe("native");
    expect(ethEntry!.metadata.symbol).toBe("ETH");

    const baseEntry = entries.find((e) => e.chainId === 8453);
    expect(baseEntry).toBeDefined();
    expect(baseEntry!.type).toBe("native");
    expect(baseEntry!.metadata.symbol).toBe("ETH");

    eth.stop();
    base.stop();
  });

  test("applies native metadata per chain (BNB vs ETH)", async () => {
    const eth = mockRpc({ nativeBalance: 1n });
    const bnb = mockRpc({ nativeBalance: 1n });

    const entries = await getAssetsMultiChain(OWNER, [
      { chainId: 1, rpcUrl: eth.url, fromBlock: 0n, maxLogRange: 10_000 },
      { chainId: 56, rpcUrl: bnb.url, fromBlock: 0n, maxLogRange: 10_000 },
    ]);

    const bnbEntry = entries.find((e) => e.chainId === 56);
    expect(bnbEntry!.metadata.symbol).toBe("BNB");
    expect(bnbEntry!.metadata.name).toBe("BNB");

    const ethEntry = entries.find((e) => e.chainId === 1);
    expect(ethEntry!.metadata.symbol).toBe("ETH");
    expect(ethEntry!.metadata.name).toBe("Ether");

    eth.stop();
    bnb.stop();
  });
});
