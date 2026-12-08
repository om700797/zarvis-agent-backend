process.env.DATA_FILE = '/tmp/zarvis-test.json';
const { runTurn } = await import('./agent.js');
const fake = async () => ({ candidates: [{ content: { parts: [
  { text: 'Kholta hoon' },
  { functionCall: { name: 'open_app', args: { name: 'YouTube' } } },
  { functionCall: { name: 'remember', args: { key: 'city', value: 'Prayagraj' } } },
  { functionCall: { name: 'call_contact', args: { contact: 'Mom' } } }] } }] });
const r = await runTurn({ message: 'youtube kholo' }, fake);
const ok = r.actions.length === 2 && r.actions[1].needs_confirmation && !r.done;
console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(r));
process.exit(ok ? 0 : 1);
