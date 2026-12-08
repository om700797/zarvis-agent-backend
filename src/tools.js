// Action set the phone client can execute. The server only DECIDES and DISPATCHES;
// the client performs each action (accessibility service, intents) and reports back.
const str = (d) => ({ type: 'STRING', description: d });
export const TOOLS = [
  ['open_app', 'Open an installed app by name', { name: str('App name') }, ['name']],
  ['open_website', 'Open a URL in the browser', { url: str('https://...') }, ['url']],
  ['search_in_chrome', 'Web search in the browser', { query: str('query') }, ['query']],
  ['search_youtube', 'Search YouTube', { query: str('query') }, ['query']],
  ['search_and_play_youtube', 'Search YouTube and play first result', { query: str('query') }, ['query']],
  ['inspect_screen', 'Read the current screen elements (accessibility tree)', {}, []],
  ['click_ui_element', 'Tap a labeled on-screen element', { target_name: str('Visible label') }, ['target_name']],
  ['scroll_screen', 'Scroll the screen', { direction: str('up|down') }, ['direction']],
  ['type_text', 'Type into the focused field', { text: str('text') }, ['text']],
  ['set_volume', 'Set volume 0-100', { level: { type: 'NUMBER' } }, ['level']],
  ['set_brightness', 'Set brightness 0-100', { level: { type: 'NUMBER' } }, ['level']],
  ['set_flashlight', 'Flashlight on/off', { on: { type: 'BOOLEAN' } }, ['on']],
  ['media_playback_control', 'play_pause|next|previous', { action: str('action') }, ['action']],
  ['send_whatsapp_message', 'Prepare a WhatsApp message', { contact: str('contact'), text: str('text') }, ['contact', 'text']],
  ['call_contact', 'Call a contact', { contact: str('contact') }, ['contact']],
  ['remember', 'Store a fact about the user', { key: str('key'), value: str('value') }, ['key', 'value']],
].map(([name, description, properties, required]) => ({
  name, description,
  parameters: { type: 'OBJECT', properties, required },
}));

// Actions that touch money, messages or calls need explicit user confirmation on the device.
export const SENSITIVE = new Set(['send_whatsapp_message', 'call_contact']);
// Handled on the server, not dispatched to the phone.
export const SERVER_SIDE = new Set(['remember']);
