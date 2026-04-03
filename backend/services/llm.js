import dotenv from 'dotenv';
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function runLLM(prompt) {
  if (!OPENAI_API_KEY) {
    return `[MOCK OUTPUT]\n${prompt.slice(0, 240)}\n\nAutonomous agent produced a deterministic mock response.`;
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM error: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'No response';
}
