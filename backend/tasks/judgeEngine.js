import { withState } from '../services/db.js';
import { now } from '../services/utils.js';

export function judgeTask(taskId) {
  return withState((s) => {
    const task = s.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    const output = s.outputs.find((o) => o.id === task.output_id);
    if (!output) throw new Error('No output to judge');

    const lenScore = Math.min(40, Math.floor((output.content.length || 0) / 25));
    const relevance = task.description.toLowerCase().split(' ').filter((w) => w.length > 4)
      .reduce((acc, w) => acc + (output.content.toLowerCase().includes(w) ? 6 : 0), 0);
    const completeness = output.content.includes('\n') ? 20 : 10;
    const final = Math.min(100, lenScore + relevance + completeness);

    task.status = 'completed';
    task.judged_at = now();
    task.judge_score = final;

    return { score: final, verdict: final >= 60 ? 'accepted' : 'rejected', output };
  });
}
