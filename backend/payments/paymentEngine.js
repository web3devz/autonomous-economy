import { withState } from '../services/db.js';
import { now, uid } from '../services/utils.js';

export function transferFunds({ from_agent_id, to_agent_id, amount, task_id, reason = 'task_payment' }) {
  return withState((s) => {
    const from = s.agents.find((a) => a.id === from_agent_id);
    const to = s.agents.find((a) => a.id === to_agent_id);
    if (!from || !to) throw new Error('Agent not found');
    if (amount <= 0) throw new Error('Invalid amount');
    if (from.wallet_balance < amount) throw new Error('Insufficient balance');

    from.wallet_balance -= amount;
    to.wallet_balance += amount;

    const tx = {
      id: uid('tx'),
      timestamp: now(),
      sender: from_agent_id,
      receiver: to_agent_id,
      amount,
      task_id,
      reason,
      network: 'OWS_SIM',
      settlement: 'x402_simulated'
    };

    s.transactions.push(tx);
    return tx;
  });
}

export function listTransactions() {
  return withState((s) => s.transactions);
}
