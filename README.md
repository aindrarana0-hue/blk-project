# BlockForge Ledger

BlockForge Ledger is a beginner-to-intermediate blockchain project built with
React. It is a local blockchain simulator where users can create wallet
transactions, mine blocks, earn mining rewards, inspect the blockchain, and test
tamper detection.

## Project Overview

This project demonstrates how a blockchain works internally. It does not use
real cryptocurrency or connect to a public blockchain network. Instead, it
simulates the core blockchain concepts in a simple frontend application.

Users can:

- Create transactions between demo wallets
- Add transactions to a mempool
- Mine pending transactions into a new block
- Earn a mining reward
- View wallet balances
- Explore all mined blocks
- Validate the blockchain
- Tamper with block data and see validation fail

## Technologies Used

| Technology | Use in Project |
| --- | --- |
| React | Builds the user interface and manages app state |
| Vite | Runs the local development server and production build |
| JavaScript | Handles blockchain logic, mining, validation, and balances |
| crypto-js | Generates SHA-256 hashes for blocks |
| lucide-react | Provides icons for the dashboard UI |
| CSS | Styles the responsive frontend layout |

## Blockchain Concepts Implemented

### Genesis Block

The first block in the blockchain. It gives starting coins to demo wallets.

### Transactions

Users create transactions by selecting a sender wallet, receiver wallet, amount,
and memo.

### Mempool

New transactions first go into the mempool. They are pending until mined into a
block.

### Mining

Mining creates a new block from pending transactions. The miner also receives a
reward transaction.

### SHA-256 Hashing

Each block gets a hash generated from:

- Block index
- Timestamp
- Previous block hash
- Transactions
- Nonce

### Proof of Work

The project uses a simple proof-of-work rule. A valid block hash must start with
three zeros, such as:

```text
000abc...
```

The app keeps changing the nonce until it finds a hash that satisfies this rule.

### Previous Hash Linking

Every new block stores the hash of the previous block. This connects all blocks
into a chain.

### Chain Validation

The app checks whether:

- Each stored hash still matches the block data
- Each block correctly points to the previous block

### Tamper Detection

If old block data is changed after mining, the hash no longer matches. The app
detects this and marks the blockchain as broken.

## How to Run the Project

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://127.0.0.1:5173
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## How to Use

1. Open the app in the browser.
2. Select a sender wallet and receiver wallet.
3. Enter the transaction amount and memo.
4. Click **Add to mempool**.
5. Select a reward wallet for the miner.
6. Click **Mine block**.
7. View the new block in the blockchain explorer.
8. Check updated wallet balances.
9. Click **Tamper** to test blockchain security.
10. Click reset to return to a clean blockchain.

## Folder Structure

```text
blockforge-ledger/
├── public/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Important Files

- `src/App.jsx`: Main blockchain logic and React components
- `src/App.css`: Dashboard styling
- `src/index.css`: Global CSS reset and base styles
- `package.json`: Project scripts and dependencies

## Future Improvements

- Store blockchain data in local storage
- Add login for different users
- Add a backend API
- Add charts for transaction history
- Add smart contract simulation
- Connect to a real testnet such as Ethereum Sepolia

## Author

**Aindra**

## Supervisor

**Vimal Kumar**

## Course

Blockchain Engineering (CSET-226)
