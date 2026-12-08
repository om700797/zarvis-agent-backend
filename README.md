# Zarvis Agent Backend

Clean-room backend for a phone voice assistant that takes real actions (open apps, search, tap, scroll, volume, media, WhatsApp drafts).

## What the original app does (analysis)
The Jarvis assistant APK has no backend of its own. It talks directly to Google's Gemini Live websocket from the phone with a user-supplied key. Its custom endpoint setting says remote protocol is not implemented. So this server is a new design: it moves the key and the reasoning to your server and keeps the phone as the executor.

## Protocol
All routes except `/health` need `Authorization: Bearer $AUTH_TOKEN`.

- `POST /v1/agent` body `{ "message": "...", "results": [{ "name", "output" | "error" }] }`
  returns `{ "reply", "actions": [{ "name", "args", "needs_confirmation" }], "done" }`.
  The phone runs each action, then posts `results` back, until `done` is true.
- `GET /v1/tools` tool list. `GET/PUT /v1/memory`, `DELETE /v1/memory/:key`. `GET/PUT /v1/persona`. `DELETE /v1/history`.
- Actions with `needs_confirmation: true` (WhatsApp send, calls) must be confirmed by the user on the device.

## Run
```
cp .env.example .env   # fill AUTH_TOKEN and GEMINI_API_KEY
export $(grep -v '^#' .env | xargs) && node src/server.js
npm test
```
Node 18+, no dependencies.

## Deploy on a VPS
1. Install Node 18+, clone this repo, create `.env`.
2. Run with pm2: `pm2 start src/server.js --name zarvis && pm2 save`.
3. Put nginx or Caddy in front with HTTPS (the phone must use https).
4. Point the client at `https://your-domain/v1/agent`.

Not included: voice (STT/TTS) and the accessibility client. Those run on the phone.
