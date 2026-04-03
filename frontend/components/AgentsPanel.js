export default function AgentsPanel({ agents }) {
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">Active Agents</h3>
      <div className="space-y-2">
        {agents.map((a) => (
          <div key={a.id} className="text-sm border border-slate-800 rounded-lg p-2">
            <div className="flex justify-between">
              <span>{a.name} ({a.role})</span>
              <span>Rep: {a.reputation_score}</span>
            </div>
            <div className="text-slate-400">Skills: {a.skills.join(', ')}</div>
            <div className="text-emerald-400">Wallet: {a.wallet_balance}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
