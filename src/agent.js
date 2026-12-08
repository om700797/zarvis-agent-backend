import { TOOLS, SENSITIVE, SERVER_SIDE } from './tools.js';
import { store } from './store.js';

const model = () => process.env.GEMINI_MODEL || 'gemini-2.0-flash';

function systemPrompt() {
  const { persona, memory } = store.get();
  return `You are ${persona.name}, a phone assistant that takes real actions through tools. ${persona.style}
Language: ${persona.language}. Prefer calling a tool over explaining. Use inspect_screen before clicking unknown UI.
Never send messages or place calls without the user's confirmation. Known facts about the user: ${JSON.stringify(memory)}`;
}

async function callGemini(contents) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('GEMINI_API_KEY missing'), { status: 500 });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model()}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt() }] },
      contents,
      tools: [{ functionDeclarations: TOOLS }],
    }),
  });
  if (!r.ok) throw Object.assign(new Error('gemini ' + r.status), { status: 502 });
  return r.json();
}

// One turn. `results` carries outputs of actions the phone ran for the previous turn.
export async function runTurn({ message, results }, gemini = callGemini) {
  const hist = store.get().history;
  if (message) store.pushHistory({ role: 'user', parts: [{ text: String(message).slice(0, 4000) }] });
  if (results?.length) {
    store.pushHistory({ role: 'user', parts: results.map((x) => ({ functionResponse: { name: x.name, response: { output: x.output ?? x.error ?? 'done' } } })) });
  }
  const data = await gemini(store.get().history);
  const parts = data.candidates?.[0]?.content?.parts || [];
  store.pushHistory({ role: 'model', parts: parts.length ? parts : [{ text: '' }] });
  const reply = parts.filter((p) => p.text).map((p) => p.text).join(' ').trim();
  const actions = [];
  for (const p of parts) {
    if (!p.functionCall) continue;
    const { name, args = {} } = p.functionCall;
    if (SERVER_SIDE.has(name)) { store.setMemory(String(args.key), String(args.value)); continue; }
    actions.push({ name, args, needs_confirmation: SENSITIVE.has(name) });
  }
  return { reply, actions, done: actions.length === 0 };
}
