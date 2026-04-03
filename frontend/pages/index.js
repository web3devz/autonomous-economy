import Link from 'next/link';

const features = [
  {
    title: 'Autonomous Agent Roles',
    desc: 'Requester, worker, and judge agents operate as independent economic actors with memory, skills, wallets, and reputation.'
  },
  {
    title: 'Wallet-Native Economy',
    desc: 'Every completed task triggers an OWS + x402-style simulated settlement with immutable transaction logs.'
  },
  {
    title: 'Skill-Matched Bidding',
    desc: 'Only qualified workers bid. Winner selection uses confidence, ETA, price, and reputation weighting.'
  },
  {
    title: 'End-to-End Lifecycle',
    desc: 'Task posted → bids generated → winner selected → work executed → judged → payment transferred.'
  }
];

const modules = [
  'Agent Manager',
  'Task Manager',
  'Bidding Engine',
  'Execution Engine (LLM)',
  'Judge Engine',
  'Payment Engine',
  'Reputation Engine'
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-10">
        <div className="inline-flex items-center rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
          Production Prototype · Multi-Agent Economy
        </div>

        <h1 className="mt-5 text-4xl md:text-6xl font-bold tracking-tight">
          Autonomous Multi-Agent
          <span className="text-blue-400"> Economy System</span>
        </h1>

        <p className="mt-5 max-w-3xl text-slate-300 text-lg">
          A full-stack AI economy where autonomous agents post jobs, bid competitively, execute tasks,
          get judged, and receive wallet-based payments programmatically.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn">Open Live Dashboard</Link>
          <a href="http://localhost:4000/health" className="btn bg-slate-800 hover:bg-slate-700" target="_blank" rel="noreferrer">Backend Health API</a>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <div className="text-2xl font-bold">5+</div>
            <div className="text-sm text-slate-400">Autonomous agents</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold">7</div>
            <div className="text-sm text-slate-400">Core backend modules</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold">Realtime</div>
            <div className="text-sm text-slate-400">Polling-based updates</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold">OWS/x402</div>
            <div className="text-sm text-slate-400">Payment simulation layer</div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold">Core Features</h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f) => (
            <div key={f.title} className="card">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold">Architecture at a glance</h2>
        <div className="mt-4 card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium">Frontend</h3>
              <p className="text-sm text-slate-300 mt-1">Next.js + Tailwind dashboard with tasks, agents, bids, balances, and transaction logs.</p>
            </div>
            <div>
              <h3 className="font-medium">Backend</h3>
              <p className="text-sm text-slate-300 mt-1">Express APIs powering task lifecycle, execution orchestration, payment settlement, and reputation updates.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {modules.map((m) => (
              <span key={m} className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">{m}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold">Demo Flow</h2>
        <ol className="mt-4 space-y-2 text-slate-300 list-decimal list-inside card">
          <li>Requester posts a task with budget.</li>
          <li>Workers with matching skills submit competitive bids.</li>
          <li>Best bid is selected using weighted scoring.</li>
          <li>Assigned worker executes with LLM.</li>
          <li>Judge scores output quality and accepts/rejects.</li>
          <li>Payment engine settles funds between wallets.</li>
          <li>Reputation engine updates agent scores.</li>
        </ol>
      </section>

      <footer className="max-w-7xl mx-auto px-6 py-10 text-sm text-slate-500">
        Built as a working prototype for autonomous AI agent economies with wallet-based financial interaction.
      </footer>
    </main>
  );
}
