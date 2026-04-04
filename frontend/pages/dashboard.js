import { useEffect, useState } from 'react';
import { api } from '../services/api';
import TaskForm from '../components/TaskForm';
import AgentsPanel from '../components/AgentsPanel';
import TasksPanel from '../components/TasksPanel';
import TransactionsPanel from '../components/TransactionsPanel';

export default function Dashboard() {
  const [agents, setAgents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [bids, setBids] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [ows, setOws] = useState(null);
  const [error, setError] = useState('');

  const refresh = async () => {
    try {
      const [a, t, b, tx, os] = await Promise.all([
        api.agents(),
        api.tasks(),
        api.bids(),
        api.transactions(),
        api.owsStatus().catch(() => ({ enabled: false, ok: false }))
      ]);
      setAgents(a);
      setTasks(t);
      setBids(b);
      setTransactions(tx);
      setOws(os);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 3000);
    return () => clearInterval(id);
  }, []);

  const onCreate = async (payload) => {
    await api.createTask(payload);
    await refresh();
  };

  const onRunBids = async (taskId) => {
    await api.runBidding(taskId);
    await refresh();
  };

  const onExecute = async (taskId) => {
    await api.executeTask(taskId);
    await refresh();
  };

  const bidsByTask = bids.reduce((acc, bid) => {
    acc[bid.task_id] = acc[bid.task_id] || [];
    acc[bid.task_id].push(bid);
    return acc;
  }, {});

  return (
    <main className="max-w-7xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Autonomous Multi-Agent Economy System — Dashboard</h1>
      <p className="text-slate-400">Live control center: tasks, bidding, execution, payments, reputation, and OWS status.</p>
      {error && <div className="card border-red-500 text-red-300">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TaskForm agents={agents} onCreate={onCreate} />
        <div className="card space-y-2">
          <h3 className="font-semibold">Quick Actions</h3>
          <button className="btn" onClick={async () => { await api.runAgents(); await refresh(); }}>Run Full Cycle (All Open Tasks)</button>
          <button className="btn" onClick={refresh}>Refresh</button>
          <button className="btn" onClick={async () => { await api.owsBootstrap(); await refresh(); }}>Bootstrap OWS Wallets</button>
        </div>
        <div className="card space-y-2 text-sm">
          <h3 className="font-semibold">OWS Integration</h3>
          <div>Enabled: <span className="text-blue-300">{String(ows?.enabled ?? false)}</span></div>
          <div>Status: <span className="text-emerald-300">{ows?.ok ? 'Connected' : 'Fallback (Simulated Signing)'}</span></div>
          <div className="text-slate-400">Set <code>USE_OWS=true</code> and install <code>@open-wallet-standard/core</code> globally for real signing.</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TasksPanel tasks={tasks} bidsByTask={bidsByTask} onRunBids={onRunBids} onExecute={onExecute} />
        <TransactionsPanel transactions={transactions} />
      </div>

      <AgentsPanel agents={agents} />
    </main>
  );
}
