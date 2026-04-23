import type { Address, AssetEntry, ChainConfig } from "./getAssets";
import { getAssets } from "./getAssets";

export type MultiChainConfig = Omit<ChainConfig, "chainId"> & { chainId: number };

export async function getAssetsMultiChain(
  owner: Address,
  chains: MultiChainConfig[]
): Promise<AssetEntry[]> {
  if (chains.length === 0) return [];
  const results = await Promise.all(chains.map((cfg) => getAssets(owner, cfg)));
  return results.flat();
}
