import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia } from "wagmi/chains";

/**
 * wagmi + RainbowKit configuration.
 *
 * Sepolia is the only supported chain, so RainbowKit's ConnectButton will
 * automatically show a "Wrong network" / switch prompt when the wallet is on
 * any other chain.
 *
 * `projectId` comes from WalletConnect Cloud (now cloud.reown.com).
 *
 * NOTE: `getDefaultConfig` throws if `projectId` is empty (it's evaluated at
 * module load, including during SSR/prerender), so we fall back to a
 * placeholder. With the placeholder, injected/browser wallets (MetaMask,
 * etc.) work fine — but WalletConnect/mobile-wallet QR connections require a
 * real id set in `.env.local`.
 */
const projectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "PLACEHOLDER_PROJECT_ID";

export const config = getDefaultConfig({
  appName: "Counter dApp",
  projectId,
  chains: [sepolia],
  ssr: true,
});
