export default function TransactionsPanel({ transactions }) {
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">Transaction Logs (OWS + x402 style)</h3>
      <div className="space-y-2 text-sm">
        {transactions.slice().reverse().map((tx) => (
          <div key={tx.id} className="border border-slate-800 rounded-lg p-2">
            <div>{tx.timestamp}</div>
            <div>{tx.sender} → {tx.receiver}</div>
            <div className="text-emerald-400">Amount: {tx.amount} | Task: {tx.task_id}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
