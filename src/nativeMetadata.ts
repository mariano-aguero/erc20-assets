export type NativeMetadata = {
  name: string;
  symbol: string;
  decimals: number;
};

export const NATIVE_METADATA: Record<number, NativeMetadata> = {
  // Ethereum
  1: { name: "Ether", symbol: "ETH", decimals: 18 },
  11155111: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },

  // Optimism
  10: { name: "Ether", symbol: "ETH", decimals: 18 },
  11155420: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },

  // Arbitrum
  42161: { name: "Ether", symbol: "ETH", decimals: 18 },
  421614: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },

  // Base
  8453: { name: "Ether", symbol: "ETH", decimals: 18 },
  84532: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },

  // Linea
  59144: { name: "Ether", symbol: "ETH", decimals: 18 },

  // Ink
  57073: { name: "Ether", symbol: "ETH", decimals: 18 },
  763373: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },

  // BNB Smart Chain
  56: { name: "BNB", symbol: "BNB", decimals: 18 },

  // Gnosis
  100: { name: "xDAI", symbol: "XDAI", decimals: 18 },

  // Celo
  42220: { name: "Celo", symbol: "CELO", decimals: 18 },

  // Avalanche
  43114: { name: "Avalanche", symbol: "AVAX", decimals: 18 },
  43113: { name: "Avalanche", symbol: "AVAX", decimals: 18 },
};

export function getNativeMetadata(chainId: number): NativeMetadata | undefined {
  return NATIVE_METADATA[chainId];
}
