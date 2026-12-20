// AI question generation via the Anthropic Messages API. Needs ANTHROPIC_API_KEY.
const MODEL = process.env.AI_MODEL || 'claude-sonnet-4-5';
const enabled = () => !!process.env.ANTHROPIC_API_KEY;
function buildPrompt({ cat, sub, diff, n, existing }) {
  return `You write trivia questions for "Maswali Arena", a Kenyan-friendly multiplayer quiz game.
Write ${n} NEW multiple-choice questions.
Category: ${cat}${sub ? `\nSubcategory: ${sub}` : ''}
Difficulty: ${diff === 'any' ? 'a mix of easy, medium and hard' : diff}

Rules:
- Only facts you are highly confident are true and not time-sensitive. No opinion questions.
- Exactly one correct answer; 3 plausible but clearly wrong distractors. All 4 answers distinct and short.
- "fact" is one fun sentence that adds information beyond the answer.
- Do NOT repeat or rephrase any of these existing questions:
${existing.map(q => '- ' + q).join('\n') || '(none)'}

Reply with ONLY a JSON array, no prose, no code fences. Each item:
{"cat":"${cat}","sub":"${sub || '<a fitting subcategory>'}","diff":"easy|medium|hard","q":"...","a":"correct answer","w":["wrong1","wrong2","wrong3"],"fact":"..."}`;
}
function parseQuestions(text) {
  const m = String(text).match(/\[[\s\S]*\]/); if (!m) return [];
  try { const a = JSON.parse(m[0]); return Array.isArray(a) ? a : []; } catch { return []; }
}
async function generate(opts) {
  if (!enabled()) throw new Error('ANTHROPIC_API_KEY is not set');
  const r = await fetch((process.env.ANTHROPIC_URL || 'https://api.anthropic.com') + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, temperature: 1, messages: [{ role: 'user', content: buildPrompt(opts) }] })
  });
  if (!r.ok) throw new Error('Anthropic API ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return parseQuestions((j.content || []).map(c => c.text || '').join(''));
}
module.exports = { enabled, generate, parseQuestions, buildPrompt };
