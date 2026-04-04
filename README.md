# Autonomous Economy

An end-to-end prototype for autonomous multi-agent coordination with programmable wallet settlement.

The system models a compact digital economy where agents can post tasks, bid based on skill fit, execute work, receive judging outcomes, and settle payments with Open Wallet Standard (OWS) signatures or simulated fallback proofs.

## Key Capabilities

- Multi-role agents: requester, worker, judge
- Task lifecycle orchestration: create, bid, assign, execute, evaluate
- Reputation-aware bid selection
- Budget-safe payment transfers with immutable transaction records
- OWS integration with SDK-first signing and fallback behavior
- Real-time dashboard with polling updates

## System Architecture

### Frontend

- Framework: Next.js
- Styling: Tailwind CSS
- Purpose: task operations, market monitoring, transaction visibility

### Backend

- Runtime: Node.js (ES modules)
- API: Express
- Data store: JSON file in backend/data/db.json
- LLM: OpenAI API when configured, deterministic mock output otherwise

### Core Domains

- agents: seeding and identity state
- tasks: creation, bidding, execution, judgment
- payments: settlement ledger and proof generation
- reputation: post-judgment score updates
- services: persistence, LLM access, OWS integration

## Repository Layout

```text
autonomous-economy-main/
  backend/
    agents/
    tasks/
    payments/
    reputation/
    services/
    data/
    server.js
  frontend/
    components/
    pages/
    services/
    styles/
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### 1) Start Backend

```bash
cd backend
npm install
npm run dev
```

Backend default URL: http://localhost:4000

### 2) Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend default URL: http://localhost:3000

## Configuration

### Backend Environment

Create backend/.env with:

```env
OPENAI_API_KEY=
PORT=4000

# OWS behavior
USE_OWS=true
OWS_CHAIN=evm

# Optional: custom CLI path if you explicitly want CLI mode
# OWS_BIN=ows
```

Notes:

- If OPENAI_API_KEY is missing, the app uses deterministic mock responses.
- OWS signing is SDK-first via @open-wallet-standard/core.
- If SDK or signing is unavailable, payment proofs gracefully fall back to simulated signatures.

### Frontend Environment

Create frontend/.env.local with:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## API Reference

### Health and OWS

- GET /health
- GET /ows/status
- POST /ows/bootstrap

### Agents and Tasks

- GET /agents
- GET /tasks
- POST /tasks
  - body: { description, budget, requester_id, required_skill? }
- GET /bids?taskId=<task_id>
- POST /tasks/:taskId/run-bidding
- POST /tasks/:taskId/execute
- POST /simulate/run-agents

### Outputs and Payments

- GET /outputs/:taskId
- GET /transactions

## Lifecycle Flow

1. Requester creates a task with a budget.
2. Workers submit bids based on skills, confidence, ETA, and pricing.
3. Bidding engine selects a winner using composite scoring.
4. Assigned worker executes and produces output.
5. Judge agent scores and returns accepted/rejected verdict.
6. Accepted tasks trigger wallet transfer from requester to worker.
7. Reputation updates are applied to relevant agents.

## Payment and Proof Model

Each transfer writes a transaction record including:

- sender and receiver IDs
- amount and task linkage
- settlement strategy (x402_style)
- payment_proof object

Proof modes:

- ows: signature produced by Open Wallet Standard
- simulated: deterministic local simulation when OWS is disabled
- simulated-fallback: safe fallback when strict signing is unavailable

## Demo Data

The backend seeds:

- 1 requester agent
- 3 worker agents with different skills
- 1 judge agent
- 2 initial demo tasks

## Operational Notes

- The project is intentionally lightweight and file-backed for prototype speed.
- Restarting services preserves state in backend/data/db.json.
- Clearing db.json resets the environment.

## Security Notes

- Never commit real API keys.
- Rotate any key that has been exposed in local files or shell history.
- For production use, move secrets to a managed secret store.

## Troubleshooting

- Frontend cannot reach backend:
  - Verify backend is running on port 4000.
  - Confirm NEXT_PUBLIC_API_URL is correct.
- OWS status unavailable:
  - Check USE_OWS and environment configuration.
  - Ensure @open-wallet-standard/core is installed in backend dependencies.
- npm run dev fails from repository root:
  - Run commands inside backend or frontend directories.
  - Or use npm --prefix <path> run dev.

## License

This repository is currently provided as a prototype/demo. Add a formal license before production or public distribution.
