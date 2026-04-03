export const now = () => new Date().toISOString();
export const uid = (pfx) => `${pfx}_${Math.random().toString(36).slice(2, 10)}`;

export function pickSkill(taskDescription = '') {
  const text = taskDescription.toLowerCase();
  if (text.includes('summar')) return 'summarization';
  if (text.includes('tweet') || text.includes('thread') || text.includes('copy')) return 'content';
  if (text.includes('code') || text.includes('api') || text.includes('bug')) return 'code generation';
  return 'research';
}
