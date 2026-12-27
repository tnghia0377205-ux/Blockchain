import type { Address } from "viem";
import deployedContracts from "~~/contracts/deployedContracts";

export const ISL_TOKEN_ABI = [
  {
    type: "function",
    name: "name",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "symbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "totalSupply",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export const ISL_CROWDSALE_ABI = [
  {
    type: "function",
    name: "token",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "rate",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "weiRaised",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "tokensAvailable",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "buyTokens",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    type: "event",
    name: "TokensPurchased",
    inputs: [
      { name: "purchaser", type: "address", indexed: true },
      { name: "weiPaid", type: "uint256", indexed: false },
      { name: "tokensBought", type: "uint256", indexed: false },
    ],
  },
] as const;

type DeployedMap = Record<number, Record<string, { address: Address } | undefined> | undefined>;

/**
 * Tra cứu địa chỉ hợp đồng ưu tiên từ deployedContracts.ts theo chainId,
 * nếu chưa deploy cục bộ thì dùng biến môi trường fallback.
 */
export function resolveISLContractAddress(
  chainId: number,
  contractName: "ISLToken" | "ISLCrowdsale",
  envFallback?: string,
): Address | undefined {
  const contracts = deployedContracts as unknown as DeployedMap;
  const deployedAddress = contracts[chainId]?.[contractName]?.address;
  if (deployedAddress) {
    return deployedAddress;
  }

  if (envFallback && envFallback.startsWith("0x") && envFallback.length === 42) {
    return envFallback as Address;
  }

  return undefined;
}
