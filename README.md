# MateOnChain

MateOnChain is an academic MVP for blockchain-based traceability in yerba mate supply chains.

It demonstrates how a yerba mate batch can be registered, updated through supply-chain milestones, and publicly verified by batch ID or QR code. The project models the core idea of a permissioned consortium traceability platform using a local EVM smart contract and a React web interface.

**Tagline:** Verifiable traceability from harvest to cup.

## What This MVP Does

- Registers yerba mate batches on a local blockchain.
- Allows authorized actors to append traceability events.
- Stores event metadata and a placeholder document hash.
- Provides a public verification page for any batch ID.
- Displays the full chronological traceability timeline.
- Generates a QR code that links to the public verification route.

## What This MVP Does Not Do

- It does not use Ethereum mainnet or any paid blockchain service.
- It does not implement tokens, NFTs, payments, or real gas economics.
- It does not upload documents to IPFS.
- It does not run a production Hyperledger Fabric network.
- It is not production-ready security software.

## Tech Stack

- **Smart contract:** Solidity
- **Blockchain development:** Hardhat
- **Local network:** Hardhat local node
- **Frontend:** React + Vite
- **Blockchain client:** ethers.js
- **Wallet for write actions:** MetaMask
- **QR generation:** qrcode.react

## Repository Structure

```text
MateOnChain/
├── contracts/
│   └── MateOnChainRegistry.sol
├── scripts/
│   ├── deploy.js
│   └── seed-demo.js
├── test/
│   └── MateOnChainRegistry.test.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/
│       │   └── mateonchainlogo.png
│       ├── components/
│       ├── contracts/
│       ├── lib/
│       ├── pages/
│       ├── main.jsx
│       └── styles.css
├── hardhat.config.js
├── package.json
└── README.md
```

## Requirements

- Node.js 18, 20, or 22 LTS recommended
- npm
- MetaMask browser extension for dashboard write actions

Hardhat may show warnings on unsupported Node versions. If possible, use an LTS Node version for the most reliable demo.

## Installation

Install backend and Hardhat dependencies from the repository root:

```bash
npm install
```

Install frontend dependencies:

```bash
npm install --prefix frontend
```

## Compile the Smart Contract

```bash
npm run compile
```

## Run Tests

```bash
npm test
```

The contract test suite covers:

- Owner can authorize actors.
- Unauthorized actor cannot create a batch.
- Authorized actor can create a batch.
- Duplicate batch ID is rejected.
- Authorized actor can add an event.
- Events can be retrieved.
- Adding an event to a non-existing batch fails.

## Local Demo Quickstart

Use three terminals.

### Terminal 1: Start Local Blockchain

```bash
npm run node
```

Keep this terminal open. It runs the local Hardhat blockchain at `http://127.0.0.1:8545`.

### Terminal 2: Deploy and Seed Demo Data

Deploy the contract:

```bash
npm run deploy:local
```

Seed the demo batch:

```bash
npm run seed:local
```

The deploy script writes the deployed contract address and ABI files to:

```text
frontend/src/contracts/contract-address.json
frontend/src/contracts/MateOnChainRegistry.json
```

### Terminal 3: Start the Frontend

```bash
npm run dev
```

Open the dashboard:

```text
http://localhost:5173
```

Open the seeded public verification page:

```text
http://localhost:5173/verify/MATE-2026-001
```

## MetaMask Setup for Write Actions

Reading and verifying batches does not require MetaMask. Creating batches and adding traceability events requires MetaMask because those actions send transactions.

Add this network in MetaMask:

- Network name: `Hardhat Local`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency symbol: `ETH`

Import one of the private keys printed by `npm run node`. These are local test accounts only.

The deployer account is authorized automatically by the contract constructor. If you use a different account, authorize it from the owner account before creating batches or adding events.

## Demo Seed Data

The seed script creates this batch:

- Batch ID: `MATE-2026-001`
- Product name: `Premium Organic Yerba Mate`
- Origin: `Misiones, Argentina`
- Producer: `Cooperativa Verde`

It also adds these traceability events:

- `HARVESTED` - `Cooperativa Verde` - `Oberá, Misiones` - `hash_sample_harvest_001`
- `DRIED` - `Secadero Norte` - `Oberá, Misiones` - `hash_sample_drying_001`
- `MILLED` - `Molino Sur` - `Misiones, Argentina` - `hash_sample_milling_001`
- `CERTIFIED` - `Organic Certifier Lab` - `Posadas, Misiones` - `hash_sample_certification_001`
- `PACKAGED` - `MateOnChain Export Unit` - `Misiones, Argentina` - `hash_sample_packaging_001`

## Smart Contract Summary

The contract is `MateOnChainRegistry.sol`.

It includes:

- Owner address.
- Authorized actor management.
- Batch registration.
- Traceability event storage.
- Public batch and event reads.
- Duplicate batch ID prevention.
- Non-existing batch validation.
- Required string validation.
- A simple forward-only event sequence.

Allowed event progression:

```text
HARVESTED -> DRIED -> MILLED -> CERTIFIED -> PACKAGED -> EXPORTED
```

Main functions:

- `createBatch(...)`
- `addTraceabilityEvent(...)`
- `getBatch(...)`
- `getBatchEvents(...)`
- `authorizeActor(address actor)`
- `revokeActor(address actor)`
- `isAuthorized(address actor)`

## Frontend Routes

- `/` - Dashboard for registering batches, adding events, and verifying batches.
- `/verify/:batchId` - Public verification page for a specific batch.

## Pitch Demo Flow

1. Show the dashboard and the MateOnChain tagline.
2. Explain that the MVP simulates a permissioned consortium traceability system with a local EVM contract.
3. Show the seeded batch `MATE-2026-001`.
4. Verify the batch from the dashboard.
5. Open `/verify/MATE-2026-001` and show the public page.
6. Point out the QR code linking to the verification route.
7. Walk through the timeline from harvest to packaging.
8. Highlight that each event has a timestamp, sender address, and document hash placeholder.

## Useful Commands

```bash
npm run compile
npm test
npm run node
npm run deploy:local
npm run seed:local
npm run dev
npm run build
```

## Troubleshooting

### The frontend is blank

Open the browser console and check for JavaScript errors. Also try a hard refresh with `Ctrl+Shift+R`.

### MetaMask says the network is wrong

Switch MetaMask to `Hardhat Local` with chain ID `31337`.

### Creating a batch fails with an authorization error

Only authorized actors can create batches or add events. Use the deployer account or authorize another address from the owner account.

### The seeded batch is missing

If you restart `npm run node`, the local blockchain state resets. Run these commands again:

```bash
npm run deploy:local
npm run seed:local
```

### The frontend points to an old contract

Run the deploy script again. It updates `frontend/src/contracts/contract-address.json`.

```bash
npm run deploy:local
```

## Academic Scope

This project is designed for a university pitch/demo. Future improvements could include:

- Role-specific event permissions.
- Certifier-only certification events.
- Real off-chain document storage with IPFS or another storage layer.
- A backend API for indexing and richer searches.
- A real permissioned blockchain network.
- Audit-ready security hardening.

## License

This repository is intended for academic use.
