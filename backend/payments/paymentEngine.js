import { withState } from '../services/db.js';
import { now, uid } from '../services/utils.js';
import { signPaymentProof } from '../services/ows.js';

export async function transferFunds({ from_agent_id, to_agent_id, amount, task_id, reason = 'task_payment' }) {
  const prepared = withState((s) => {
    const from = s.agents.find((a) => a.id === from_agent_id);
    const to = s.agents.find((a) => a.id === to_agent_id);
    if (!from || !to) throw new Error('Agent not found');
    if (amount <= 0) throw new Error('Invalid amount');
    if (from.wallet_balance < amount) throw new Error('Insufficient balance');

    from.wallet_balance -= amount;
    to.wallet_balance += amount;

    return {
      from,
      to,
      tx: {
        id: uid('tx'),
        timestamp: now(),
        sender: from_agent_id,
        receiver: to_agent_id,
        amount,
        task_id,
        reason,
        network: 'OWS_SIM',
        settlement: 'x402_style',
        payment_proof: null
      }
    };
  });

  const payload = JSON.stringify({
    tx_id: prepared.tx.id,
    sender: prepared.tx.sender,
    receiver: prepared.tx.receiver,
    amount: prepared.tx.amount,
    task_id: prepared.tx.task_id,
    ts: prepared.tx.timestamp
  });

  const proof = await signPaymentProof({
    walletName: prepared.from.ows_wallet_name || prepared.from.wallet_id,
    payload
  });

  return withState((s) => {
    const tx = {
      ...prepared.tx,
      payment_proof: proof,
      network: proof.mode === 'ows' ? 'OWS' : 'OWS_SIM'
    };
    s.transactions.push(tx);
    return tx;
  });
}

export function listTransactions() {
  return withState((s) => s.transactions);
}
