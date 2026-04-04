import { withState } from '../services/db.js';
import { now, uid } from '../services/utils.js';

export function listAgents() {
  return withState((s) => s.agents);
}

export function createAgent(input) {
  return withState((s) => {
    const agent = {
      id: uid('agent'),
      wallet_id: uid('wallet'),
      ows_wallet_name: `agent-${uid('ows')}`,
      role: input.role || 'worker',
      name: input.name || 'Unnamed Agent',
      wallet_balance: input.wallet_balance ?? 100,
      reputation_score: input.reputation_score ?? 50,
      skills: input.skills || ['research'],
      memory: [],
      created_at: now()
    };
    s.agents.push(agent);
    return agent;
  });
}

export function updateAgent(agentId, patch) {
  return withState((s) => {
    const agent = s.agents.find((a) => a.id === agentId);
    if (!agent) return null;
    Object.assign(agent, patch);
    return agent;
  });
}

export function seedAgents() {
  return withState((s) => {
    if (s.agents.length) return s.agents;
    s.agents.push(
      {
        id: 'agent_requester_1',
        wallet_id: 'wallet_requester_1',
        ows_wallet_name: 'agent-requester-1',
        role: 'requester',
        name: 'Requester Prime',
        wallet_balance: 300,
        reputation_score: 60,
        skills: ['research'],
        memory: [],
        created_at: now()
      },
      {
        id: 'agent_worker_1',
        wallet_id: 'wallet_worker_1',
        ows_wallet_name: 'agent-worker-1',
        role: 'worker',
        name: 'Worker Scribe',
        wallet_balance: 100,
        reputation_score: 55,
        skills: ['summarization', 'content'],
        memory: [],
        created_at: now()
      },
      {
        id: 'agent_worker_2',
        wallet_id: 'wallet_worker_2',
        ows_wallet_name: 'agent-worker-2',
        role: 'worker',
        name: 'Worker Coder',
        wallet_balance: 100,
        reputation_score: 65,
        skills: ['code generation', 'research'],
        memory: [],
        created_at: now()
      },
      {
        id: 'agent_worker_3',
        wallet_id: 'wallet_worker_3',
        ows_wallet_name: 'agent-worker-3',
        role: 'worker',
        name: 'Worker Analyst',
        wallet_balance: 100,
        reputation_score: 50,
        skills: ['research', 'summarization'],
        memory: [],
        created_at: now()
      },
      {
        id: 'agent_judge_1',
        wallet_id: 'wallet_judge_1',
        ows_wallet_name: 'agent-judge-1',
        role: 'judge',
        name: 'Judge Delta',
        wallet_balance: 100,
        reputation_score: 70,
        skills: ['evaluation'],
        memory: [],
        created_at: now()
      }
    );
    return s.agents;
  });
}
