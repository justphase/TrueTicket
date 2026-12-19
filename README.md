# 🎟️ TrueTicket

### Blockchain-Based Event Ticketing Platform

**Real Tickets. Fair Prices. Verified Entry.**

TrueTicket is a blockchain-based event ticketing platform designed to address ticket duplication, unauthorized resale, excessive pricing and fraudulent event entries.

Built using React, Solidity and Hardhat, the platform uses Ethereum smart contracts to manage ticket ownership, enforce resale restrictions and verify event entry.

## 🚀 Interactive Demo

[Explore TrueTicket on Supademo](https://app.supademo.com/demo/cmxuggn3s08w1qmnp8g671kd2?utm_source=link)

## 📌 Problem Statement

Traditional event ticketing platforms face several challenges:

- Counterfeit and duplicate tickets
- Excessive ticket resale prices
- Lack of transparent ownership records
- Unauthorized ticket transfers
- Multiple entries using the same ticket

TrueTicket addresses these challenges through smart contract-based ticket management.

## ✨ Features

### Event Discovery
- Browse upcoming events
- Search and category filtering
- Real-time blockchain-based seat availability on refresh

### Ticket Booking
- Interactive seat selection
- Blockchain-based ticket purchasing
- Unique ticket identification
- Duplicate booking prevention
- Transaction confirmation

### Digital Ticket Wallet
- QR code generation
- Ticket ownership records
- Ticket status tracking
- Transaction confirmation hashes

### Resale Marketplace
- Peer-to-peer ticket resale
- Smart contract-enforced price restrictions
- Maximum 10% resale markup
- Blockchain-based ownership transfer
- Seller fund withdrawal

### Gate Verification
- QR code image verification
- Ticket ownership validation
- Admin-controlled entry approval
- Duplicate entry prevention

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Vite | Development and build tooling |
| Tailwind CSS | User interface styling |
| Solidity | Smart contract development |
| Hardhat | Local Ethereum blockchain |
| Ethers.js | Blockchain interaction |
| React Router | Application routing |
| Framer Motion | UI animations |
| Lucide React | Icons |
| QRCode React | QR code generation |
| jsQR | QR code decoding |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[React Application]
    B --> C[Ethers.js]
    C --> D[Hardhat Ethereum Network]
    D --> E[TrueTicket Smart Contract]
    E --> F[Ticket Ownership]
    E --> G[Resale Management]
    E --> H[Entry Verification]
    E --> I[Payment Settlement]
```

## 📜 Smart Contract Functions

| Function | Description |
|----------|-------------|
| createEvent() | Creates a new event |
| buyTicket() | Purchases an available seat |
| listForResale() | Lists a ticket for resale |
| cancelResale() | Cancels a resale listing |
| buyResaleTicket() | Purchases a listed ticket |
| verifyTicket() | Checks ticket validity |
| checkIn() | Approves entry and marks a ticket as used |
| withdraw() | Withdraws accumulated earnings |

## 🛡️ Anti-Scalping Mechanism

TrueTicket restricts resale prices to a maximum of 110% of the original ticket price through its Solidity smart contract.

| Original Price | Resale Price | Result |
|---------------|--------------|--------|
| 0.01 ETH | 0.009 ETH | Accepted |
| 0.01 ETH | 0.011 ETH | Accepted |
| 0.01 ETH | 0.020 ETH | Rejected |

The restriction is enforced directly by the smart contract for transactions conducted through the platform.

## 📂 Project Structure

```text
TrueTicket/
├── Blockchain/
│   ├── contracts/
│   │   └── TrueTicket.sol
│   ├── scripts/
│   │   └── deploy.js
│   ├── test/
│   ├── hardhat.config.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── blockchain/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/justphase/TrueTicket.git
cd TrueTicket
```

### 2. Install blockchain dependencies

```bash
cd Blockchain
npm install
```

### 3. Compile the smart contract

```bash
npx hardhat compile
```

### 4. Start the local blockchain

```bash
npx hardhat node --hostname 127.0.0.1
```

Keep this terminal running.

### 5. Deploy the smart contract

Open a new terminal in the project root.

```bash
cd Blockchain
npx hardhat run scripts/deploy.js --network localhost
```

The deployment script automatically generates the contract ABI and address configuration for the frontend.

### 6. Start the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## 👤 Demo Accounts

| Account | Role |
|---------|------|
| Buyer A | Ticket purchasing and resale |
| Buyer B | Secondary marketplace purchasing |
| Admin | Event management and entry approval |

The application uses local Hardhat accounts with virtual ETH for demonstration purposes.

## 🧪 Test Scenarios

- Successful ticket purchase
- Duplicate seat booking rejection
- Excessive resale price rejection
- Successful ticket ownership transfer
- QR code verification
- Rejection of previous owner's QR after resale
- Successful event check-in
- Duplicate entry rejection

## ⚠️ Current Limitations

- Runs on a local Hardhat Ethereum network.
- Uses simulated accounts and virtual ETH.
- Static QR codes cannot prevent first-use impersonation.
- Blockchain state resets when the local node restarts.
- Account switching is intended for local demonstrations only.

## 🔮 Future Enhancements

- MetaMask wallet integration
- Ethereum Sepolia testnet deployment
- Dynamic QR codes
- NFT-based ticket ownership
- Organizer dashboard
- Blockchain transaction explorer
- Mobile application

## 👨‍💻 Author

**Aaditya Mishra and Kartik Kuldeep**

B.Tech Computer Science and Engineering (AI/ML)

Anand International College of Engineering, Jaipur

[GitHub](https://github.com/justphase)
