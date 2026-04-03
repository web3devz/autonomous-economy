import { withState } from '../services/db.js';
import { now, uid } from '../services/utils.js';

export function runBidding(taskId) {
  return withState((s) => {
    const task = s.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');

    const workers = s.agents.filter((a) => a.role === 'worker' && a.skills.includes(task.required_skill));
    const bids = workers.map((w) => {
      const confidence = Math.min(95, Math.max(40, w.reputation_score + Math.floor(Math.random() * 20) - 10));
      const price = Math.max(5, Math.min(task.budget, Math.round(task.budget * (0.55 + Math.random() * 0.5))));
      const eta_hours = Math.max(1, Math.floor(Math.random() * 8) + 1);
      return {
        id: uid('bid'),
        task_id: task.id,
        agent_id: w.id,
        price,
        eta_hours,
        confidence,
        created_at: now()
      };
    });

    s.bids = s.bids.filter((b) => b.task_id !== task.id).concat(bids);
    return bids;
  });
}

export function listBids(taskId) {
  return withState((s) => (taskId ? s.bids.filter((b) => b.task_id === taskId) : s.bids));
}

export function selectBestBid(taskId) {
  return withState((s) => {
    const task = s.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    const bids = s.bids.filter((b) => b.task_id === taskId);
    if (!bids.length) throw new Error('No bids');

    const scored = bids.map((b) => {
      const agent = s.agents.find((a) => a.id === b.agent_id);
      const repBoost = (agent?.reputation_score || 50) / 10;
      const score = b.confidence + repBoost - b.price * 0.4 - b.eta_hours * 0.5;
      return { bid: b, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const winner = scored[0].bid;
    task.winner_bid_id = winner.id;
    task.assigned_agent_id = winner.agent_id;
    task.status = 'assigned';
    return winner;
  });
}
