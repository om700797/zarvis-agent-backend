import fs from 'node:fs';
import path from 'node:path';
const file = process.env.DATA_FILE || './data/store.json';
let db = { memory: {}, persona: { name: 'Zarvis', style: 'Short, friendly Hinglish replies.', language: 'hinglish' }, history: [] };
try { db = { ...db, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch {}
function save() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(db));
  fs.renameSync(file + '.tmp', file);
}
export const store = {
  get: () => db,
  setMemory(k, v) { db.memory[k] = v; save(); },
  delMemory(k) { delete db.memory[k]; save(); },
  setPersona(p) { db.persona = { ...db.persona, ...p }; save(); },
  pushHistory(m) { db.history.push(m); db.history = db.history.slice(-40); save(); },
  clearHistory() { db.history = []; save(); },
};
