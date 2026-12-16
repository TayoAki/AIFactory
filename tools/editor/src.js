// Source for public/vendor/richtext.js. Build: npm install && npm run build (in this folder).
//
// TipTap in plain-text mode. It sits on top of an ordinary <textarea>, which stays in the page (hidden) as the
// value the rest of the app reads and writes. Every line of text is one paragraph, so what you type is exactly
// what is saved and sent: no bold, no headings, nothing to strip. What it adds over a textarea: recognized
// names are tinted inside the text itself, undo works across changes the app makes, and pasted text keeps its
// blank lines.
import { Editor, Extension } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import History from '@tiptap/extension-history';
import Placeholder from '@tiptap/extension-placeholder';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Slice } from '@tiptap/pm/model';

const toDoc = (text) => ({ type: 'doc', content: String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').map((l) => (l ? { type: 'paragraph', content: [{ type: 'text', text: l }] } : { type: 'paragraph' })) });
const toText = (doc) => { const out = []; doc.forEach((n) => out.push(n.textContent)); return out.join('\n'); };
// Offsets in the plain text <-> positions in the document. Each paragraph adds one opening and one closing step.
function posAt(doc, offset) {
  let left = Math.max(0, offset), pos = 0, found = null;
  doc.forEach((n, start) => { if (found != null) return; const len = n.content.size; if (left <= len) found = start + 1 + left; else { left -= len + 1; pos = start + n.nodeSize; } });
  return found != null ? found : Math.max(1, pos - 1);
}
function offsetAt(doc, pos) {
  let off = 0, done = false;
  doc.forEach((n, start) => { if (done) return; const from = start + 1, to = from + n.content.size; if (pos <= to) { off += Math.max(0, Math.min(pos, to) - from); done = true; } else off += n.content.size + 1; });
  return done ? off : Math.max(0, off - 1);
}

const tintKey = new PluginKey('tint');
// Tints ranges of the text (recognized names). spans() returns [{ start, end, cls }] in text offsets.
const Tint = Extension.create({
  name: 'tint',
  addOptions() { return { spans: null }; },
  addProseMirrorPlugins() {
    const spans = this.options.spans;
    const build = (doc) => {
      if (!spans) return DecorationSet.empty;
      let list = []; try { list = spans(toText(doc)) || []; } catch (e) { list = []; }
      return DecorationSet.create(doc, list.filter((s) => s.end > s.start).map((s) => Decoration.inline(posAt(doc, s.start), posAt(doc, s.end), { class: 'rt-mark' + (s.cls ? ' ' + s.cls : '') })));
    };
    return [new Plugin({ key: tintKey,
      state: { init: (_, st) => build(st.doc), apply: (tr, old) => (tr.docChanged || tr.getMeta(tintKey) ? build(tr.doc) : old) },
      props: { decorations(state) { return tintKey.getState(state); } } })];
  },
});

const mounted = new Map(); // textarea -> handle
const nativeValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');

function mount(ta, opts) {
  if (!ta) return null; if (mounted.has(ta)) return mounted.get(ta);
  opts = opts || {};
  const box = document.createElement('div'); box.className = 'rt ' + (ta.dataset.rich || '');
  const h = ta.style.height || ''; if (h && h !== 'auto') box.style.height = h; if (ta.rows && ta.dataset.rich === 'small') box.style.minHeight = (ta.rows * 1.5 + 1.2) + 'em';
  ta.after(box); ta.hidden = true; ta.style.display = 'none';
  let quiet = false; // true while the app itself changes the text, so no "input" is announced for it
  const editor = new Editor({
    element: box, content: toDoc(nativeValue.get.call(ta)), injectCSS: false,
    extensions: [Document, Paragraph, Text, History, Placeholder.configure({ placeholder: ta.placeholder || '' }), Tint.configure({ spans: opts.spans || null })],
    editorProps: {
      attributes: { class: 'rt-in', spellcheck: ta.spellcheck ? 'true' : 'false', role: 'textbox', 'aria-multiline': 'true', 'aria-label': ta.getAttribute('aria-label') || ta.placeholder || 'Text' },
      // Paste as plain text, one paragraph per line, so blank lines between sections survive.
      handlePaste(view, event) {
        const text = event.clipboardData && event.clipboardData.getData('text/plain'); if (text == null || text === '') return false;
        const frag = view.state.schema.nodeFromJSON(toDoc(text)).content, { from, to } = view.state.selection;
        const tr = frag.childCount === 1 ? view.state.tr.insertText(frag.firstChild.textContent, from, to) : view.state.tr.replaceSelection(new Slice(frag, 1, 1));
        view.dispatch(tr.scrollIntoView()); return true;
      },
    },
    onUpdate({ editor: ed }) {
      nativeValue.set.call(ta, toText(ed.state.doc));
      if (!quiet) ta.dispatchEvent(new Event('input', { bubbles: true }));
    },
  });
  const run = (fn) => { quiet = true; try { fn(); } finally { quiet = false; } };
  // The textarea keeps working as the app expects: reading and setting .value, the selection, focus.
  Object.defineProperty(ta, 'value', { configurable: true, get() { return nativeValue.get.call(ta); }, set(v) { v = String(v == null ? '' : v); if (v === nativeValue.get.call(ta)) return; nativeValue.set.call(ta, v); run(() => editor.commands.setContent(toDoc(v), false)); } });
  Object.defineProperty(ta, 'selectionStart', { configurable: true, get() { return offsetAt(editor.state.doc, editor.state.selection.from); } });
  Object.defineProperty(ta, 'selectionEnd', { configurable: true, get() { return offsetAt(editor.state.doc, editor.state.selection.to); } });
  ta.setRangeText = (text, start, end) => {
    const doc = editor.state.doc, from = posAt(doc, start == null ? ta.selectionStart : start), to = posAt(doc, end == null ? ta.selectionEnd : end);
    run(() => { const tr = editor.state.tr.insertText(String(text), from, to); editor.view.dispatch(tr.setSelection(TextSelection.create(tr.doc, from + String(text).length))); });
  };
  ta.focus = () => editor.commands.focus();
  const handle = { editor, box, refresh() { if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(tintKey, true)); },
    destroy() { mounted.delete(ta); editor.destroy(); box.remove(); for (const k of ['value', 'selectionStart', 'selectionEnd', 'setRangeText', 'focus']) delete ta[k]; } };
  mounted.set(ta, handle); return handle;
}
// Any <textarea data-rich> that appears is upgraded; editors whose textarea has gone are cleaned up.
function scan() { for (const [ta, h] of mounted) if (!ta.isConnected) h.destroy(); document.querySelectorAll('textarea[data-rich]').forEach((ta) => mount(ta)); }
if (typeof MutationObserver !== 'undefined') { new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); }

window.RichText = { mount, scan, get: (ta) => mounted.get(ta) || null };
