# Freelance Desk WebSocket Server (Demo)

This is a tiny **stateless** WebSocket server used for the capstone “real‑time chat” requirement.

- The mobile app **persists chat messages in SQLite**.
- This server only **broadcasts** messages to connected clients in the same room.

## Run

From `FreelancerPortfolioShowcase/ws-server`:

```bash
npm install
npm start
```

Default port: `4001` (override with `PORT=4001`).

## Mobile connection notes

- **Android emulator** connects to your PC using `10.0.2.2`.
- **iOS simulator** can use `localhost`.
- **Physical device** should use your PC LAN IP (e.g. `192.168.1.10`).

