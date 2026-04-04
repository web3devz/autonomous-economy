const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function json(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error((await res.json()).error || 'API error');
  return res.json();
}

export const api = {
  health: () => json('/health'),
  agents: () => json('/agents'),
  tasks: () => json('/tasks'),
  bids: (taskId) => json(taskId ? `/bids?taskId=${taskId}` : '/bids'),
  transactions: () => json('/transactions'),
  createTask: (body) => json('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  runBidding: (taskId) => json(`/tasks/${taskId}/run-bidding`, { method: 'POST' }),
  executeTask: (taskId) => json(`/tasks/${taskId}/execute`, { method: 'POST' }),
  runAgents: () => json('/simulate/run-agents', { method: 'POST' }),
  owsStatus: () => json('/ows/status'),
  owsBootstrap: () => json('/ows/bootstrap', { method: 'POST' })
};
