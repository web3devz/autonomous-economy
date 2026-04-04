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

## Bonus features included
- skill matching before bidding
- reputation-aware winner selection
- budget constraints in wallet transfer
- real-time polling dashboard updates
