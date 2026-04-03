import { withState } from '../services/db.js';
import { runLLM } from '../services/llm.js';
import { now, uid } from '../services/utils.js';

export async function executeTask(taskId) {
  return withState((s) => {
    const task = s.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    if (!task.assigned_agent_id) throw new Error('No assigned agent');

    task.status = 'executing';
    return { task, agent: s.agents.find((a) => a.id === task.assigned_agent_id) };
  });
}

export async function finishExecution(taskId, agent, task) {
  const prompt = `You are agent ${agent.name} with skills ${agent.skills.join(', ')}. Complete this task:\n${task.description}`;
  const content = await runLLM(prompt);

  return withState((s) => {
    const liveTask = s.tasks.find((t) => t.id === taskId);
    const output = {
      id: uid('out'),
      task_id: taskId,
      agent_id: agent.id,
      content,
      created_at: now()
    };
    s.outputs.push(output);
    liveTask.output_id = output.id;
    liveTask.status = 'review';
    return output;
  });
}

export function getOutput(taskId) {
  return withState((s) => s.outputs.find((o) => o.task_id === taskId) || null);
}
