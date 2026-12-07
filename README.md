# ChatterBox

Real-time one-to-one chat built with React, Node/Express, MongoDB and Socket.IO.

## Features

- Sign up / log in with a secure session cookie
- Instant delivery, online presence, **live typing indicator**
- **Unread badges**, last-message previews, conversations sorted by recent activity
- **Read receipts** (sent / seen), date separators, "load earlier messages" paging
- Delete your own messages (removed for both people instantly)
- Emoji picker, multi-line messages (Shift+Enter), live search, sound on/off
- Light and dark theme (follows your system), fully responsive down to phones

## Setup

Requires Node 20.19+ and a MongoDB instance (local or Atlas).

```bash
cp .env.example .env          # then fill in MONGO_DB_URI and JWT_SECRET
npm install
npm install --prefix frontend
npm run dev                   # API on :5000, app on http://localhost:3000
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Production

```bash
npm run build                 # installs everything and builds the frontend
NODE_ENV=production npm start # serves the API and the built app from one origin
```

Serve it over HTTPS (Render, Railway, Fly, etc. do this for you). Session cookies are
`Secure` in production. Set `CLIENT_URL` only if the browser app is hosted on a
different origin than the server.

## Environment variables

| Variable       | Required | Notes                                                     |
| -------------- | -------- | --------------------------------------------------------- |
| `MONGO_DB_URI` | yes      | MongoDB connection string                                 |
| `JWT_SECRET`   | yes      | At least 32 characters. The server refuses to start otherwise |
| `PORT`         | no       | Default `5000`                                            |
| `NODE_ENV`     | no       | Set to `production` when deploying                        |
| `CLIENT_URL`   | no       | Allowed browser origin(s), comma-separated                |

## Security notes

- Passwords hashed with bcrypt (cost 12); session in an `httpOnly`, `SameSite=Strict` cookie
- WebSocket connections are authenticated from that cookie and the `Origin` is checked
- All inputs are type- and length-validated (blocks NoSQL-injection payloads)
- Helmet headers + CSP, rate limits on login, sign-up, sending and the API overall
- State-changing requests from foreign origins are rejected
- Message text is always rendered as text, never as HTML
