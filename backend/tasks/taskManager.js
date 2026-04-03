import { withState } from '../services/db.js';
import { now, pickSkill, uid } from '../services/utils.js';

export function listTasks() {
  return withState((s) => s.tasks);
}

export function createTask(input) {
  return withState((s) => {
    const task = {
      id: uid('task'),
      description: input.description,
      required_skill: input.required_skill || pickSkill(input.description),
      budget: Number(input.budget ?? 20),
      requester_id: input.requester_id,
      assigned_agent_id: null,
      status: 'open',
      created_at: now(),
      winner_bid_id: null,
      output_id: null
    };
    s.tasks.push(task);
    return task;
  });
}

export function updateTask(taskId, patch) {
  return withState((s) => {
    const task = s.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    Object.assign(task, patch);
    return task;
  });
}
