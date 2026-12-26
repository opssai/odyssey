# Fuji Odyssey

A Unity WebGL adventure game bridged to a React + Vite console with ERC-1155 POAP minting on the **Avalanche Fuji Testnet**.

## Tech Stack

- **Game Simulation:** Unity WebGL, C# (`WebGLBridge.jslib`)
- **Frontend Console:** React 19, Vite, Tailwind CSS, `react-unity-webgl`, `ethers.js`
- **Backend Session Store:** Node.js, Express (optional in-memory session store)
- **Smart Contracts:** Solidity (ERC-1155 POAP), Hardhat, Avalanche Fuji Testnet

## Project Architecture

```text
fuji-odyssey/
├── blockchain/                # THE LEDGER
│   ├── contracts/             # GenesisProtocol.sol (ERC-1155 POAP contract)
│   └── hardhat.config.js      # Avalanche Fuji RPC + Chain ID config
├── unity/                     # THE SIMULATION
│   ├── Assets/Scripts/        # FujiCatController.cs, WebGLBridge.cs, GemPickup.cs
│   ├── Assets/Plugins/        # WebGLBridge.jslib (Unity → Browser bridge)
│   └── Build/                 # Exported WebGL files
├── backend/                   # THE MEMORY (No DB — in-memory session store)
│   ├── models/Player.js       # Player state model
│   └── server.js              # Express API
└── frontend/                  # THE CONSOLE (React + Vite)
    ├── public/unity/          # ← Drop Unity WebGL build here
    ├── src/
    │   ├── App.jsx            # Master Scroll Container
    │   ├── components/        # Header, GameCanvas, BentoHUD, Footer, etc.
    │   ├── hooks/             # useWallet, useMint, useUnityBridge
    │   └── contracts/         # GenesisProtocol.json ABI
    └── vite.config.js
```

## Network

| Field          | Value                                  |
|----------------|----------------------------------------|
| Network Name   | Avalanche Fuji Testnet                 |
| Chain ID       | 43113                                  |
| RPC URL        | https://api.avax-test.network/ext/bc/C/rpc |
| Currency       | AVAX                                   |
| Contract       | 0x9488b1eBb608fAF04FE0764b198c742A9839Fe7b |

## Quick Start

### Frontend (The Console)
```bash
cd frontend
npm install
npm run dev        # → http://localhost:5173
```

### Backend (The Memory)
```bash
cd backend
node server.js     # (optional — frontend degrades gracefully without it)
```

### Unity → React Bridge
1. Export Unity WebGL to `frontend/public/unity/Build/`
2. The React app auto-connects via `useUnityWebBridge`
3. Player beats level → `GenesisAltar.cs` calls `JS_TriggerPoapMint` →
   React opens MetaMask → `mintGenesis()` is signed on Avalanche Fuji Testnet

## Gameplay Loop
1. Control the Fuji Cat through neon grasslands
2. Collect gems (each pickup updates React's Bento HUD via `SyncScore`)
3. Deposit all gems at the Genesis Altar
4. MetaMask prompts to sign the POAP mint on Avalanche Fuji Testnet
5. POAP is archived forever on the blockchain

## License
MIT — see [LICENSE](./LICENSE).