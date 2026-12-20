# Maswali Arena
Real-time multiplayer trivia (Node, Express, Socket.IO, vanilla JS, no build step).

## Run
    npm install && npm start      # http://localhost:8080
    ADMIN_PASSWORD=secret npm start   # admin at /admin.html (default password: admin)
    node test.js                  # simulated 10-player game against a running server

## Questions
`data/questions.json` is the bank (`node seed.js` regenerates the starter set and overwrites it). Add/edit/delete in /admin.html, or POST a JSON array to `/api/admin/import` (also for AI-generated batches); duplicates are rejected.

## Deploy free (Render)
Push to GitHub, create a Web Service from the repo (or use render.yaml): build `npm install`, start `node server.js`, set `ADMIN_PASSWORD`. Needs a long-running server for WebSockets, so Vercel/Netlify serverless won't work. On free tiers the disk resets on redeploy, so admin edits and history can be lost; mount a disk and set `DATA_DIR`, or commit questions.json.

## Keeping questions fresh (AI)
Set `ANTHROPIC_API_KEY` (optional `AI_MODEL`, `AUTO_HOURS`, default 6). The server then asks Claude for new questions every few hours for the least-stocked categories, and when a game starts on a category that is running low. Results are validated, de-duplicated against the bank, tagged `src: "ai"` and saved. Admin has an "AI generate" button too. New starter questions shipped in `data/questions.json` are merged into the persistent volume on startup.
