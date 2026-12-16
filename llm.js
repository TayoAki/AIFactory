'use strict';
// One place for the app's AI writing: Refine, planning scenes, and the series setup questions.
// Uses OpenRouter when OPENROUTER_API_KEY is set, otherwise Anthropic when ANTHROPIC_API_KEY is set.
// With neither, the app falls back to its built-in rules.
const provider = () => (process.env.OPENROUTER_API_KEY ? 'openrouter' : process.env.ANTHROPIC_API_KEY ? 'anthropic' : null);
const available = () => !!provider();
const strip = (text) => String(text || '').trim().replace(/^```\w*\n?|\n?```$/g, '');

// messages: [{ role: 'user' | 'assistant', content: '...' }]. Returns the reply as plain text.
async function chat({ system, messages, maxTokens = 2000, what = 'AI' }) {
  const p = provider();
  if (!p) throw new Error('No AI key is set. Add OPENROUTER_API_KEY (or ANTHROPIC_API_KEY) to your settings and restart.');
  let r, data, text, refused;
  if (p === 'openrouter') {
    r = await fetch((process.env.OPENROUTER_API_BASE || 'https://openrouter.ai/api/v1').replace(/\/$/, '') + '/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENROUTER_API_KEY, 'content-type': 'application/json', 'X-Title': 'Scene Grid' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'anthropic/claude-sonnet-5.5', max_tokens: maxTokens, messages: [{ role: 'system', content: system }].concat(messages) }) });
    data = await r.json().catch(() => ({}));
    const c = (data.choices || [])[0] || {}, m = c.message || {};
    text = typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.filter((b) => b.type === 'text').map((b) => b.text).join('') : '');
    refused = !!m.refusal || c.finish_reason === 'content_filter';
  } else {
    r = await fetch((process.env.ANTHROPIC_API_BASE || 'https://api.anthropic.com').replace(/\/$/, '') + '/v1/messages', {
      method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': process.env.ANTHROPIC_VERSION || '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.AI_MODEL || process.env.REFINE_MODEL || 'claude-sonnet-5-5', max_tokens: maxTokens, system, messages }) });
    data = await r.json().catch(() => ({}));
    text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    refused = data.stop_reason === 'refusal';
  }
  if (!r.ok) throw new Error(`The ${what} request failed (${r.status}). ${(data.error && (data.error.message || data.error.code)) || ''}`.trim());
  if (refused) { const e = new Error(`The AI model declined this ${what} request.`); e.refused = true; throw e; }
  text = strip(text);
  if (!text) throw new Error('The AI model returned nothing.');
  return text;
}
// Reads the JSON object out of a reply that should be JSON only.
function json(text) { try { return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch (e) { return null; } }

module.exports = { chat, json, available, provider };
