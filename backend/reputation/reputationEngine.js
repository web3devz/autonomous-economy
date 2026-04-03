import { withState } from '../services/db.js';

export function updateReputation({ winner_agent_id, requester_agent_id, verdict }) {
  return withState((s) => {
    const winner = s.agents.find((a) => a.id === winner_agent_id);
    const requester = s.agents.find((a) => a.id === requester_agent_id);

    if (winner) {
      const delta = verdict === 'accepted' ? 8 : -6;
      winner.reputation_score = Math.max(0, Math.min(100, (winner.reputation_score || 50) + delta));
    }

    if (requester) {
      requester.reputation_score = Math.max(0, Math.min(100, (requester.reputation_score || 50) + 1));
    }

    return { winner, requester };
  });
}
