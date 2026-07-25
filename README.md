# Golden Flame frontend

React + Vite booking SPA for Golden Flame (guest site + owner console). Frontend-only with mock data.

## Run

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Demo

- **Guest:** browse rooms → pick dates → book with WhatsApp / pay on arrival / mock card
- **Owner:** `/owner/login` — any email + password → Today, Calendar, Rooms, Bookings, Finance

Data persists in `localStorage` (`golden-flame-app-state`). Use **Reset demo data** on the owner Today page to restore seeds.

You know the drill
