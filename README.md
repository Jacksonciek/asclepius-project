# Asclepius PMS Dashboard | Jacksonciek

Real-time infusion pump monitoring dashboards for hospital wards.

> **This branch (`static-demo`) is a static portfolio demo.** It runs 100% in the browser: no backend, no API keys and no sign-up.
> The original code, before any demo changes, is kept on the `before-demo` branch (the same as `master`).

**Live demo:** https://asclepius-pms-dashboard-jacksonciek.vercel.app

The usage flow and the guided tour are described in [FLOW_Asclepius_PMS_Dashboard.md](FLOW_Asclepius_PMS_Dashboard.md).

## Demo vs. original

| | Original | Static demo |
|---|---|---|
| Data source | Pumps → HL7 → .NET publisher → RabbitMQ → Node.js SSE server | In-browser simulator (`PMS_JL/Dashboard/src/api/deviceStream.js`) that emits the same JSON messages |
| ICU Monitor | Vite + React (`PMS_JL/Dashboard`) | Same code; only the `EventSource` was replaced |
| Smart Pump wall display | Next.js 15 app (`asclepius-dashboard`) | Same components, moved into the Vite app at `/dashboards/smart-pump` |
| Auth | None in use (Firebase code was present but not routed) | None, so no demo login is needed |
| Infra | Docker, docker-compose, RabbitMQ | Vercel static hosting (Netlify config also included) |

**What is simulated:** infusion progress (ORU^R01), alarms (ORU^R40), infusion start/stop (ORU^R42), fluctuating vital signs, syringe replacement, and pump alarms triggered from the Demo panel. All patients and physicians are **fictional**.

**Demo-only additions:** a guided tour that shows on every page load, an animated "Demo mode" badge, a Demo panel (switch dashboard / trigger and clear alarms / pause / restart tour / reset), and the copyright line.

## Run locally

```bash
cd PMS_JL/Dashboard
npm ci --legacy-peer-deps
npm run dev        # http://localhost:3000
npm run build && npx vite preview   # production build in dist/
```

Routes: `/dashboards/icumonitor` (default) and `/dashboards/smart-pump`.

## Deploy to Vercel (live)

`PMS_JL/Dashboard/vercel.json` sets install, build, the `dist` output and an SPA rewrite. Import the repo in Vercel with **Root Directory = `PMS_JL/Dashboard`** and the `static-demo` branch. Alternatively, run `npx vercel deploy --prod` from that folder.

## Deploy to Netlify (alternative)

`netlify.toml` at the repo root already sets everything up: base `PMS_JL/Dashboard`, build `npm ci && npm run build`, publish `dist`, plus an SPA redirect so deep links work.
Connect the repo in Netlify, choose the `static-demo` branch and deploy. Alternatively, from `PMS_JL/Dashboard`, run `npx netlify deploy --prod --dir dist` after a build.

## Editing demo data

All demo data is JSON under `PMS_JL/Dashboard/data/`:

- `icu-beds.json`: the 4 ICU beds (patient, physician, drug, dose, syringe `volume` in mL, `durationSec` for one infusion cycle, base vital signs, clinical risks).
- `smart-pump-patients.json`: patients on the wall display. Each item in `progress_bar` is one pump.

Rebuild after editing; the JSON is bundled at build time.

## Repository map (original system)

- `asclepius-dashboard/`: Next.js Smart Pump dashboard, Node.js RabbitMQ publisher/consumer simulation and docker-compose.
- `PMS_JL/Dashboard/`: Vite + React ICU Monitor (now also hosts the demo).
- `PMS_JL/ConsumerServer/`: Node.js RabbitMQ → HTTP/2 SSE server.
- `PMS_JL/PublisherSimulator/`: .NET HL7 B.Braun parser and RabbitMQ publisher.
- `PMS_JL/BBraun/`, `PMS_JL/IntegrationSchema/`: vendor HL7 specifications and architecture diagrams.

---
© 2026 Jackson Lawrence. All rights reserved. Licensed for viewing only. No use without written permission.
