export default function TasksPanel({ tasks, bidsByTask, onRunBids, onExecute }) {
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">Tasks</h3>
      <div className="space-y-3">
        {tasks.map((t) => (
          <div key={t.id} className="border border-slate-800 rounded-lg p-3 text-sm">
            <div className="font-medium">{t.description}</div>
            <div className="text-slate-400">Skill: {t.required_skill} • Budget: {t.budget} • Status: {t.status}</div>
            <div className="mt-2 flex gap-2">
              <button className="btn" onClick={() => onRunBids(t.id)}>Run Agents</button>
              <button className="btn" onClick={() => onExecute(t.id)}>Execute Task</button>
            </div>
            <div className="mt-2 text-xs text-slate-300">
              {(bidsByTask[t.id] || []).map((b) => (
                <div key={b.id}>Bid {b.agent_id}: {b.price} ({b.confidence}% conf, ETA {b.eta_hours}h)</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
