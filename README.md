# Freelancer Portfolio Showcase

Expo React Native app for a freelancer marketplace demo. Data is split between:
- Remote read-only API (freelancers, projects, services, testimonials)
- Local SQLite (auth, requests, contracts, invoices, messages)
- WebSocket server (real-time chat broadcast; messages persist locally in SQLite)

## Requirements

- Node.js + npm
- Expo CLI (via `npx expo`)

## Setup

1) Install dependencies

```bash
npm install
```

2) Start the local API (JSON Server)

```bash
npx json-server --watch api/db.json --port 4000
```

3) Start the WebSocket server (real-time chat)

In a new terminal:

```bash
cd ws-server
npm install
npm start
```

Default WebSocket port: `4001`.

4) Start the app

```bash
npx expo start
```

## API base URL

Update `src/constants/api.ts` if you run on a physical device.

- Android emulator: `http://10.0.2.2:4000`
- iOS simulator + web: `http://localhost:4000`
- Physical device: use your computer LAN IP (example: `http://192.168.1.25:4000`)

## WebSocket base URL

Update `src/constants/ws.ts` if you run on a physical device.

- Android emulator: `ws://10.0.2.2:4001`
- iOS simulator + web: `ws://localhost:4001`
- Physical device: use your computer LAN IP (example: `ws://192.168.1.25:4001`)

## Project structure

Pages live in `src/pages/<PageName>` and typically include:
- `index.tsx` (UI)
- `logic.tsx` (data + handlers)
- `styles.ts` (styles)

Navigation lives in `src/navigation`. Database helpers are in `src/database`.

## Notes

- TanStack Query is used for API fetching and caching.
- SQLite is used for authenticated flows and transactional data.

