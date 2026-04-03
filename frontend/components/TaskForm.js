import { useState } from 'react';

export default function TaskForm({ agents, onCreate }) {
  const requester = agents.find((a) => a.role === 'requester');
  const [description, setDescription] = useState('Summarize this article about AI-powered economies.');
  const [budget, setBudget] = useState(20);

  const submit = async (e) => {
    e.preventDefault();
    await onCreate({ description, budget: Number(budget), requester_id: requester?.id });
    setDescription('Write a tweet thread on autonomous wallet agents.');
    setBudget(18);
  };

  return (
    <form className="card space-y-2" onSubmit={submit}>
      <h3 className="font-semibold">Post Task</h3>
      <textarea className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      <input className="input" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} />
      <button className="btn" type="submit">Post Task</button>
    </form>
  );
}
