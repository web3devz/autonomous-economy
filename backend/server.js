import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { seedAgents, listAgents } from './agents/agentManager.js';
import { createTask, listTasks } from './tasks/taskManager.js';
import { listBids, runBidding, selectBestBid } from './tasks/biddingEngine.js';
import { executeTask, finishExecution, getOutput } from './tasks/executionEngine.js';
import { judgeTask } from './tasks/judgeEngine.js';
import { transferFunds, listTransactions } from './payments/paymentEngine.js';
import { updateReputation } from './reputation/reputationEngine.js';
import { withState } from './services/db.js';
import { checkOwsStatus, ensureOwsWallet, owsEnabled } from './services/ows.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

seedAgents();

withState((s) => {
  if (!s.tasks.length) {
    s.tasks.push(
      {
        id: 'task_demo_1',
        description: 'Summarize this article about AI agent economies in 5 bullets.',
        required_skill: 'summarization',
        budget: 25,
        requester_id: 'agent_requester_1',
        assigned_agent_id: null,
        status: 'open',
        created_at: new Date().toISOString(),
        winner_bid_id: null,
        output_id: null
      },
      {
        id: 'task_demo_2',
        description: 'Write a tweet thread introducing autonomous agents with wallet payments.',
        required_skill: 'content',
        budget: 18,
        requester_id: 'agent_requester_1',
        assigned_agent_id: null,
        status: 'open',
        created_at: new Date().toISOString(),
        winner_bid_id: null,
        output_id: null
      }
    );
  }
});

app.get('/health', (_, res) => res.json({ ok: true, ows_enabled: owsEnabled() }));
app.get('/ows/status', async (_, res) => res.json(await checkOwsStatus()));
app.post('/ows/bootstrap', async (_, res) => {
  try {
    const agents = listAgents();
    const results = [];
    for (const a of agents) {
      results.push(await ensureOwsWallet(a.ows_wallet_name || a.wallet_id));
    }
    res.json({ ok: true, results });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get('/agents', (_, res) => res.json(listAgents()));
app.get('/tasks', (_, res) => res.json(listTasks()));
app.get('/bids', (req, res) => res.json(listBids(req.query.taskId)));
app.get('/transactions', (_, res) => res.json(listTransactions()));

app.post('/tasks', (req, res) => {
  try {
    const task = createTask(req.body);
    res.status(201).json(task);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/tasks/:taskId/run-bidding', (req, res) => {
  try {
    const bids = runBidding(req.params.taskId);
    const winner = selectBestBid(req.params.taskId);
    res.json({ bids, winner });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/tasks/:taskId/execute', async (req, res) => {
  try {
    const { task, agent } = await executeTask(req.params.taskId);
    const output = await finishExecution(req.params.taskId, agent, task);
    const judge = judgeTask(req.params.taskId);

    let tx = null;
    if (judge.verdict === 'accepted') {
      const winnerBid = listBids(task.id).find((b) => b.id === task.winner_bid_id);
      tx = await transferFunds({
        from_agent_id: task.requester_id,
        to_agent_id: task.assigned_agent_id,
        amount: winnerBid?.price || 0,
        task_id: task.id
      });
    }

    updateReputation({
      winner_agent_id: task.assigned_agent_id,
      requester_agent_id: task.requester_id,
      verdict: judge.verdict
    });

    res.json({
      task: listTasks().find((t) => t.id === task.id),
      output,
      judge,
      transaction: tx
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/simulate/run-agents', async (_, res) => {
  try {
    const openTasks = listTasks().filter((t) => t.status === 'open');
    const results = [];
    for (const t of openTasks) {
      runBidding(t.id);
      selectBestBid(t.id);
      const { task, agent } = await executeTask(t.id);
      const output = await finishExecution(t.id, agent, task);
      const judge = judgeTask(t.id);
      let tx = null;
      if (judge.verdict === 'accepted') {
        const winnerBid = listBids(t.id).find((b) => b.id === task.winner_bid_id);
        tx = await transferFunds({
          from_agent_id: task.requester_id,
          to_agent_id: task.assigned_agent_id,
          amount: winnerBid?.price || 0,
          task_id: task.id
        });
      }
      updateReputation({ winner_agent_id: task.assigned_agent_id, requester_agent_id: task.requester_id, verdict: judge.verdict });
      results.push({ taskId: t.id, output: output.id, verdict: judge.verdict, tx: tx?.id || null });
    }
    res.json({ results });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/outputs/:taskId', (req, res) => {
  res.json(getOutput(req.params.taskId));
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
