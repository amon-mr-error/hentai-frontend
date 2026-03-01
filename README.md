# 🚀 Hentai - Marketplace & Escrow Platform

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0--MVP-blue?style=for-the-badge)
![Status](https://img.shields.io/badge/status-Active-success?style=for-the-badge)
![License](https://img.shields.io/badge/license-Proprietary-red?style=for-the-badge)

**A professional, full-featured marketplace platform with integrated escrow services, task management, and blockchain support.**

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Architecture](#-project-structure) • [Team](#-the-team)

</div>

---

## 🌟 Overview

**Hentai** is a modern solution designed for secure commerce. It bridges the gap between traditional marketplaces and decentralized finance by incorporating **escrow services** and **Algorand blockchain** integration. This platform ensures that transactions are transparent, secure, and milestone-based, providing peace of mind for both buyers and sellers.

> [!IMPORTANT]
> This project is currently in its **MVP (Minimum Viable Product)** phase. Core functionalities are implemented, but further enhancements and optimizations are ongoing.

---

## ✨ Key Features

### 🛒 Marketplace & Rentals
- **Advanced Listings**: Create and browse product or rental listings with rich metadata.
- **Filtering & Search**: High-performance filtering to find exactly what you need.
- **User Dashboard**: Comprehensive overview of your activity, listings, and bookings.

### 🛡️ Secure Transactions
- **Escrow System**: Funds are held securely until agreed-upon milestones are met.
- **Milestone Tracking**: Visual progress tracking for complex service deliveries.
- **Blockchain Integration**: Support for **Algorand** payments and wallet integration.

### 📋 Management Tools
- **Task Board (e-Rand)**: Integrated task management system for service fulfillment.
- **Real-time Notifications**: Instant alerts for messages, status changes, and platform updates.
- **Admin Panel**: Robust tools for managing users, listings, and system health.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: [React 18](https://react.dev) + [Vite 5](https://vitejs.dev)
- **State Management**: [Zustand](https://zustand-demo.vercel.app)
- **Data Fetching**: [React Query](https://tanstack.com/query)
- **Styling & Animations**: [Framer Motion](https://www.framer.com/motion) + Vanilla CSS
- **Visualization**: [Recharts](https://recharts.org)

### Backend (Architecture)
- **Runtime**: Node.js + Express
- **Database**: MongoDB (NoSQL)
- **Security**: JWT Authentication + Axios Interceptors
- **Blockchain**: Algorand SDK

---

## ⚡ Quick Start

### 1. Installation
```bash
# Clone the repository
git clone https://github.com/amon-mr-error/hentai-frontend.git
cd hentai-frontend

# Install dependencies
npm install
```

### 2. Configuration
Create a `.env` file in the root directory:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Development
```bash
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 🏗 Project Structure

```bash
src/
├── components/          # Reusable UI, Layout, and Feature components
├── pages/              # View components (Auth, Dashboard, Marketplace, etc.)
├── services/           # API integration (Axios, Endpoints)
├── store/             # Zustand state management
├── hooks/             # Custom utility hooks
├── utils/             # Helper functions and constants
└── assets/            # Static files, styles, and images
```

---

## 👤 The Team

We are a dedicated team focused on building the future of secure digital commerce.

| Developer | Role | Profile |
| :--- | :--- | :--- |
| **Shubhra Ghosh** | Software Developer & Founder | 
| **Devaki Nandan Karna** | Backend Developer | 

---

## 🚀 Deployment

The platform is optimized for modern cloud environments. Production builds are minified and tree-shaken for maximum performance.

```bash
# Production Build
npm run build

# Preview Locally
npm run preview
```

---

## 📄 License

This project is proprietary and all rights are reserved.  
© 2026 Hentai Platform Team.

---

<div align="center">
  <sub>Built with ❤️ by the Hentai Team</sub>
</div>
