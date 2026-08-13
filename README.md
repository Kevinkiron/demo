# MedLogix ERP — Demo

Fully automated ERP demo for MRI machine logistics: AI dispatch, live truck tracking, customer e-signature, installation team workflow, and PDF proof-of-delivery.

**Stack:** Next.js 14 · React 18 · Tailwind CSS · Framer Motion · Recharts · jsPDF

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel (2 minutes)

**Option A — CLI:**
```bash
npm i -g vercel
vercel
```

**Option B — GitHub:**
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → import the repo
3. Click Deploy (no configuration needed)

## Demo flow (show this to the client)

1. **Command Center** — live KPIs, delivery chart, active pipeline
2. Click **New Job** → pick MRI machine + hospital → **Create & Auto-Assign with AI**
3. Watch the **AI Dispatch Engine** score trucks & drivers, then Confirm & Dispatch
4. Open the job → **Advance** through Loading → In Transit (watch **Live Tracking** tab — truck moves on the map)
5. **Arrived — Capture e-Signature** → customer signs on screen
6. Download the **Proof-of-Delivery PDF** (includes the signature)
7. Truck & driver **auto-return to warehouse** (Fleet/Drivers tabs update live)
8. **Hand over to Installation Team** → Installation tab → tick the checklist → close job
