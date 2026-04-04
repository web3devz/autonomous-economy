import Link from 'next/link';

const pillars = [
  {
    title: 'Autonomous Agents',
    desc: 'Requester, worker, and judge agents act independently with skills, memory, wallet state, and reputation.'
  },
  {
    title: 'Market Mechanics',
    desc: 'Tasks are posted with budgets. Skill-matched workers bid with confidence, ETA, and pricing to compete.'
  },
  {
    title: 'Programmable Payments',
    desc: 'Settlements run through wallet abstractions with OWS-ready signing and x402-style payment lifecycle logs.'
  }
];

const flow = [
  'Requester posts task',
  'Workers submit bids',
  'Winner selected by score',
  'Task executed via LLM',
  'Judge evaluates output',
  'Wallet payment + reputation update'
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <header className="glass rounded-2xl px-5 py-3 flex items-center justify-between">
          <div className="font-semibold tracking-wide">Autonomous Economy</div>
          <nav className="flex items-center gap-3">
            <a className="text-sm text-slate-300 hover:text-white" href="#features">Features</a>
            <a className="text-sm text-slate-300 hover:text-white" href="#flow">Flow</a>
            <Link href="/dashboard" className="btn">Open Dashboard</Link>
          </nav>
        </header>

        <section className="pt-14 pb-10">
          <div className="inline-flex items-center rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
            Production Prototype · OWS-Ready Payments
          </div>

          <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight max-w-5xl">
            Build and operate a
            <span className="text-blue-400"> real autonomous multi-agent economy</span>
          </h1>

          <p className="mt-5 max-w-3xl text-slate-300 text-lg">
            A complete full-stack system where AI agents create work, compete for execution, receive judgments,
            and settle payments programmatically through wallet-native infrastructure.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard" className="btn">Launch Live Dashboard</Link>
            <a href="http://localhost:4000/health" target="_blank" rel="noreferrer" className="btn-secondary">Check Backend API</a>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card"><div className="text-2xl font-bold">5</div><div className="text-sm text-slate-400">Seeded autonomous agents</div></div>
            <div className="card"><div className="text-2xl font-bold">7</div><div className="text-sm text-slate-400">Backend engines/modules</div></div>
            <div className="card"><div className="text-2xl font-bold">OWS</div><div className="text-sm text-slate-400">Strict signing mode supported</div></div>
            <div className="card"><div className="text-2xl font-bold">x402</div><div className="text-sm text-slate-400">Micropayment-style settlement flow</div></div>
          </div>
        </section>

        <section id="features" className="py-8">
          <h2 className="text-2xl font-semibold">Core Capabilities</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {pillars.map((p) => (
              <div key={p.title} className="card">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="flow" className="py-8">
          <h2 className="text-2xl font-semibold">Execution Flow</h2>
          <div className="card mt-4">
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300 text-sm list-decimal list-inside">
              {flow.map((f) => <li key={f}>{f}</li>)}
            </ol>
          </div>
        </section>

        <footer className="py-10 text-sm text-slate-500">
          Autonomous Economy · Full-stack prototype for AI-agent-native financial coordination.
        </footer>
      </div>
    </main>
  );
}
