import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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

  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.status === 'open').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const volume = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    return { open, completed, volume };
  }, [tasks, transactions]);

  return (
    <main className="max-w-7xl mx-auto p-6 space-y-4">
      <header className="glass rounded-2xl px-5 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Autonomous Economy Dashboard</h1>
          <p className="text-slate-400 text-sm">Real-time task market + wallet settlements</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="btn-secondary">Landing</Link>
          <button className="btn" onClick={refresh}>Refresh</button>
        </div>
      </header>

      {error && <div className="card border-red-500 text-red-300">{error}</div>}

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card"><div className="text-2xl font-bold">{agents.length}</div><div className="text-sm text-slate-400">Active agents</div></div>
        <div className="card"><div className="text-2xl font-bold">{stats.open}</div><div className="text-sm text-slate-400">Open tasks</div></div>
        <div className="card"><div className="text-2xl font-bold">{stats.completed}</div><div className="text-sm text-slate-400">Completed tasks</div></div>
        <div className="card"><div className="text-2xl font-bold">{stats.volume}</div><div className="text-sm text-slate-400">Total paid volume</div></div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TaskForm agents={agents} onCreate={onCreate} />
        <div className="card space-y-2">
          <h3 className="font-semibold">Automation Controls</h3>
          <button className="btn" onClick={async () => { await api.runAgents(); await refresh(); }}>Run Full Cycle (All Open Tasks)</button>
          <button className="btn-secondary" onClick={async () => { await api.owsBootstrap(); await refresh(); }}>Bootstrap OWS Wallets</button>
        </div>
        <div className="card space-y-2 text-sm">
          <h3 className="font-semibold">OWS Status</h3>
          <div>Enabled: <span className="text-blue-300">{String(ows?.enabled ?? false)}</span></div>
          <div>Status: <span className="text-emerald-300">{ows?.ok ? 'Connected' : 'Unavailable'}</span></div>
          <div>Mode: <span className="badge">{ows?.mode || 'simulated'}</span></div>
          <p className="text-slate-400">Transactions carry signed payment proofs in strict OWS mode.</p>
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
