import { useState, useCallback, useEffect } from "react";
import { ethers } from "ethers";
import { FUJI_CHAIN } from "../constants";

/**
 * useWallet — MetaMask connection, Avalanche Fuji network switch, address state.
 *
 * Returns:
 *   walletAddress  — connected wallet (null when disconnected)
 *   isConnecting   — loading flag during connection handshake
 *   connectWallet  — call to prompt MetaMask
 *   disconnect     — clears local state (MetaMask keeps its own session)
 */
export function useWallet(addLog) {
  const [walletAddress, setWalletAddress]   = useState(null);
  const [isConnecting, setIsConnecting]     = useState(false);

  /** Ensure the user is on Avalanche Fuji Testnet; add it if not present. */
  const ensureFujiChain = useCallback(async (provider) => {
    const network = await provider.getNetwork();
    if (network.chainId.toString() === FUJI_CHAIN.chainId) return; // already correct

    addLog?.("WRONG_NETWORK — SWITCHING_TO_AVALANCHE_FUJI...");
    const hexChainId = `0x${BigInt(FUJI_CHAIN.chainId).toString(16)}`;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: hexChainId }],
      });
    } catch (err) {
      // 4902 = chain not added yet
      if (err.code === 4902 || (err.message && err.message.includes("Unrecognized chain ID"))) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId:         hexChainId,
            chainName:       FUJI_CHAIN.name,
            rpcUrls:         [FUJI_CHAIN.rpcUrl],
            nativeCurrency:  { name: "AVAX", symbol: "AVAX", decimals: 18 },
            blockExplorerUrls: [FUJI_CHAIN.blockExplorer],
          }],
        });
      } else {
        throw err;
      }
    }

    addLog?.("AVALANCHE_FUJI_CONNECTED");
  }, [addLog]);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      addLog?.("METAMASK_NOT_FOUND — install MetaMask to continue");
      return null;
    }

    setIsConnecting(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const address  = accounts[0];

      setWalletAddress(address);
      addLog?.(`NEURAL_LINK: ${address.slice(0, 6)}...${address.slice(-4)}`);

      await ensureFujiChain(provider);
      return address;
    } catch (err) {
      addLog?.(`CONNECTION_FAILED: ${err.message}`);
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [ensureFujiChain, addLog]);

  const disconnect = useCallback(() => {
    setWalletAddress(null);
    addLog?.("NEURAL_LINK_SEVERED");
  }, [addLog]);

  // Stay in sync if user manually changes account in MetaMask extension
  useEffect(() => {
    if (!window.ethereum) return;
    const handler = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setWalletAddress(accounts[0]);
        addLog?.(`ACCOUNT_CHANGED: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
      }
    };
    window.ethereum.on("accountsChanged", handler);
    return () => window.ethereum.removeListener("accountsChanged", handler);
  }, [disconnect, addLog]);

  return { walletAddress, isConnecting, connectWallet, disconnect };
}
