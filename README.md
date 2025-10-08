# 🌊 Nexus Water Portal - XRPL DApp

<div align="center">

![Nexus Water Portal](https://img.shields.io/badge/Nexus-Water%20Portal-teal?style=for-the-badge&logo=xrp&logoColor=white)
![XRPL](https://img.shields.io/badge/XRPL-Blockchain-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=for-the-badge&logo=vite)

**A decentralized platform for verifying water usage, creating baselines, and minting Water-Trust-Rights ($WTR) tokens on the XRP Ledger**

[🚀 Live Demo](#) • [📖 Documentation](#features) • [🔧 Setup](#quick-start) • [🤝 Contributing](#contributing)

</div>

## ✨ Features

### 🔐 **XUMM Wallet Integration**
- **Live QR Code Generation**: Real XUMM SDK integration with API credentials
- **WebSocket Connectivity**: Real-time transaction status updates
- **Secure Authentication**: Decentralized wallet-based login system
- **Multi-Wallet Support**: Xaman (formerly XUMM) wallet compatibility

### 📊 **Water Usage Analytics**
- **CSV Upload System**: Support for utility bill data import
- **Green Button API**: Automated utility data integration
- **Baseline Calculation**: AI-powered water usage baseline computation
- **Data Verification**: Cryptographic proof system for tamper-proof records

### 🎯 **Tokenization Engine**
- **$WTR Token Minting**: Convert water baselines to transferable tokens
- **XRPL Integration**: Native XRP Ledger token creation
- **Smart Contract Logic**: Automated token distribution based on verified data
- **Audit Trail**: Complete transparency of all minting operations

### 👨‍💼 **Admin Management**
- **Secure Admin Access**: URL-based routing (/login, /admin)
- **User Management**: Complete user oversight and control
- **System Settings**: Configurable platform parameters
- **Analytics Dashboard**: Comprehensive usage statistics

### 🎨 **Modern UI/UX**
- **Animated Hero Section**: Beautiful CSS/React Spring background animations
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark Theme**: Professional dark mode interface
- **Smooth Transitions**: Framer Motion animations throughout

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** or **yarn**
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/lemaitrestudioLTD/Nexus-Portal-Dapp.git
   cd Nexus-Portal-Dapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.local.example .env.local
   
   # Add your API keys to .env.local
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development servers**
   ```bash
   # Terminal 1: Start the backend XUMM proxy server
   node server.js
   
   # Terminal 2: Start the frontend Vite development server
   npm run dev
   ```

5. **Access the application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:3002`

## 🏗️ Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Vite** for lightning-fast development
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Spring** for background effects

### Backend Integration
- **Express.js** proxy server for XUMM API
- **CORS** enabled for cross-origin requests
- **Real-time WebSocket** connections

### Blockchain Integration
- **XUMM SDK** for XRP Ledger interactions
- **Live QR Code Generation** for mobile wallet connections
- **Transaction Signing** via decentralized wallets

## 📁 Project Structure

```
Nexus-Portal-Dapp/
├── components/
│   ├── admin/           # Admin panel components
│   ├── dashboard/       # Main dashboard interfaces
│   ├── landing/         # Landing page with animations
│   ├── layout/          # Navigation and layout components
│   └── ui/              # Reusable UI components
├── utils/
│   ├── xummWallet.ts    # XUMM integration utilities
│   ├── cryptoUtils.ts   # Cryptographic functions
│   ├── csvParser.ts     # Data parsing utilities
│   └── baselineComputer.ts # Water usage calculations
├── server.js            # XUMM proxy server
├── App.tsx              # Main application component
└── vite.config.ts       # Vite configuration
```

## 🔧 Configuration

### XUMM Integration
The app uses live XUMM SDK credentials for real blockchain interactions:
- API Key: `178cc63a-99e8-4280-a528-e985a803dfa8`
- WebSocket endpoints for real-time updates
- QR code generation for mobile wallet connections

### Admin Access
- **Login URL**: `/login`
- **Admin Panel**: `/admin`
- **Credentials**: `support@nexuswater.xyz` / `Nexus2025*`

## 🎨 Animation System

The landing page features a sophisticated animation system:

- **Multi-layered Grid**: Moving background patterns
- **CSS Animations**: Hardware-accelerated transitions
- **React Spring**: Smooth component animations
- **Persistent Effects**: Continuous background motion

## 🔒 Security Features

- **Wallet-based Authentication**: No centralized user accounts
- **Cryptographic Verification**: Hash-based data integrity
- **CORS Protection**: Secure API endpoints
- **Environment Variables**: Sensitive data protection

## 📊 Data Flow

1. **User Authentication**: XUMM wallet connection via QR code
2. **Data Upload**: CSV files or Green Button API integration
3. **Verification**: Cryptographic proof generation
4. **Baseline Calculation**: AI-powered usage analysis
5. **Token Minting**: $WTR token creation on XRPL
6. **Distribution**: Tokens sent to user's wallet

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **XUMM Team** for the excellent XRPL wallet integration
- **XRP Ledger Foundation** for blockchain infrastructure
- **Framer Motion** for beautiful animations
- **Tailwind CSS** for rapid UI development

## 📞 Support

For support, email support@nexuswater.xyz or join our community discussions.

---

<div align="center">

**Built with ❤️ for the future of water management**

![XRPL](https://img.shields.io/badge/Powered%20by-XRP%20Ledger-000000?style=flat&logo=xrp)
![TypeScript](https://img.shields.io/badge/Built%20with-TypeScript-3178C6?style=flat&logo=typescript)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat&logo=react)

</div>
