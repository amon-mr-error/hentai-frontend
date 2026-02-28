# HENTAI Frontend

React + Vite frontend for the HENTAI campus marketplace.

## Setup

```bash
cd hentai-frontend
npm install
npm run dev
```

Visit: http://localhost:5173

## Requirements

Backend must be running on port 5000 (Vite proxies /api → localhost:5000)

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard |
| `/marketplace` | Browse listings |
| `/marketplace/new` | Create listing |
| `/marketplace/:id` | Listing detail + buy/rent |
| `/escrow` | My escrow transactions |
| `/escrow/:id` | Escrow detail + actions |
| `/tasks` | e-Rand task board |
| `/tasks/new` | Post a task |
| `/tasks/:id` | Task detail |
| `/rentals` | My rentals |
| `/rentals/:id` | Rental detail |
| `/algorand` | Wallet & blockchain |
| `/notifications` | Notifications |
| `/profile` | User profile |
| `/admin` | Admin panel (admin only) |
| `/login` | Login |
| `/register` | Register |
