import { getFullnodeUrl } from "@mysten/sui/client";
import { createNetworkConfig } from "@mysten/dapp-kit";

// Define supported Sui networks
const { networkConfig, useNetworkVariable, useNetworkVariables } = createNetworkConfig({
  mainnet: {
    url: getFullnodeUrl("mainnet"),
    variables: {
      explorerUrl: "https://suiscan.xyz/mainnet",
    },
  },
  testnet: {
    url: getFullnodeUrl("testnet"),
    variables: {
      explorerUrl: "https://suiscan.xyz/testnet",
    },
  },
  devnet: {
    url: getFullnodeUrl("devnet"),
    variables: {
      explorerUrl: "https://suiscan.xyz/devnet",
    },
  },
});

export { networkConfig, useNetworkVariable, useNetworkVariables };

export const SUI_TOKEN = {
  symbol: "SUI",
  decimals: 9,
  coinType: "0x2::sui::SUI",
};

export const formatSUI = (amount: bigint | number, decimals: number = 9): string => {
  const value = typeof amount === "bigint" ? Number(amount) : amount;
  const sui = value / Math.pow(10, decimals);
  // Use Math.floor to prevent showing more than actual balance
  return (Math.floor(sui * 10000) / 10000).toString();
};

export const getTxExplorerUrl = (txHash: string, network: string = "testnet"): string => {
  const explorerUrls: Record<string, string> = {
    mainnet: "https://suiscan.xyz/mainnet/tx",
    testnet: "https://suiscan.xyz/testnet/tx",
    devnet: "https://suiscan.xyz/devnet/tx",
  };
  return `${explorerUrls[network] || explorerUrls.testnet}/${txHash}`;
};

export const getAddressExplorerUrl = (address: string, network: string = "testnet"): string => {
  const explorerUrls: Record<string, string> = {
    mainnet: "https://suiscan.xyz/mainnet/account",
    testnet: "https://suiscan.xyz/testnet/account",
    devnet: "https://suiscan.xyz/devnet/account",
  };
  return `${explorerUrls[network] || explorerUrls.testnet}/${address}`;
};
