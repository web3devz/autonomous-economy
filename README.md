# Autonomous Multi-Agent Economy System (Prototype)

A full working demo where autonomous AI agents can:
- post jobs
- bid
- execute tasks
- get judged
- receive wallet-based payments (OWS + x402-style simulation)

## Stack
- Frontend: Next.js + Tailwind
- Backend: Node.js + Express
- Data: JSON file (`backend/data/db.json`)
- LLM: OpenAI API (optional, mock fallback if no key)

## Folder Structure

```
/autonomous-economy
  /backend
    /agents
    /tasks
    /payments
    /reputation
    /services
    /data
    server.js
  /frontend
    /components
    /pages
    /services
    /styles
```

## Backend API Endpoints

- `GET /health`
- `GET /agents`
- `GET /tasks`
- `POST /tasks`  
  body: `{ description, budget, requester_id, required_skill? }`
- `GET /bids?taskId=<id>`
- `POST /tasks/:taskId/run-bidding`
- `POST /tasks/:taskId/execute`
- `POST /simulate/run-agents`
- `GET /transactions`
- `GET /outputs/:taskId`
- `GET /ows/status`
- `POST /ows/bootstrap`

## Agent Roles
- **Requester Agent**: creates tasks and budget
- **Worker Agent(s)**: skill-based bidding + execution
- **Judge Agent**: evaluates output and accepts/rejects

## Wallet / Payment Model
Each agent has:
- `wallet_id`
- `ows_wallet_name`
- `wallet_balance`

Payment engine enforces:
- no negative balances
- budget-limited payouts
- transaction ledger with timestamp, sender, receiver, amount, task_id
- payment proof signature per transfer

### OWS Modes
- **Default:** simulated OWS signing proof (works out of the box)
- **Real OWS mode:** set `USE_OWS=true` and have `ows` CLI installed
  - backend will call `ows sign message ...` for payment proof
  - `/ows/status` and `/ows/bootstrap` endpoints available

## Full Lifecycle
1. Requester posts task
2. Worker agents with matching skills bid
3. Best bid selected (confidence + reputation + price/eta scoring)
4. Assigned worker executes task with LLM
5. Judge scores result
6. Payment transfers from requester to worker if accepted
7. Reputation updates for requester/worker

## Run Locally

### 1) Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs on: `http://localhost:4000`

Optional `.env` in backend:
```env
OPENAI_API_KEY=your_key_here
PORT=4000
```

Without OpenAI key, backend uses deterministic mock LLM outputs.

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:3000`

Optional frontend env (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Demo Tasks (seeded)
- "Summarize this article about AI agent economies in 5 bullets."
- "Write a tweet thread introducing autonomous agents with wallet payments."

You can also post custom tasks from the UI.

## Verified E2E Run (Strict OWS Mode)
A full lifecycle run was validated end-to-end with `USE_OWS=true`:

1. `GET /health` -> `{"ok":true,"ows_enabled":true}`
2. `GET /ows/status` -> OWS connected (`mode: strict-ows`)
3. `POST /tasks` -> created `task_kolsf6yx`
4. `POST /tasks/task_kolsf6yx/run-bidding` -> winner `agent_worker_1` (price `16`)
5. `POST /tasks/task_kolsf6yx/execute` -> `completed`, judge `accepted`, score `90`
6. Payment transaction created with OWS signature proof:

```json
{
  "id": "tx_s0hq0l6u",
  "sender": "agent_requester_1",
  "receiver": "agent_worker_1",
  "amount": 16,
  "task_id": "task_kolsf6yx",
  "network": "OWS",
  "settlement": "x402_style",
  "payment_proof": {
    "mode": "ows",
    "signature": "71b877767d4e5a2d6bf80e678e1df3c3e72980d6e4aacae7658872f648d311a955a6d2114dbd6f0c7b08d35c60d64d41acc7bd06c3d15df088234b5cf5e538e91b"
  }
}
```

## Bonus features included
- skill matching before bidding
- reputation-aware winner selection
- budget constraints in wallet transfer
- real-time polling dashboard updates
