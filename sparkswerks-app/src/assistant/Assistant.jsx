import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ImagePlus, Mic, RotateCcw, Send, Sparkles, Square, Undo2, X } from 'lucide-react';
import { uid } from '../lib/finance.js';
import { apply, prepare } from './actions.js';
import { ask, connect, failure, splitReply } from './claude.js';
import { GUIDE, SCREENS } from './manual.js';

const chip = 'text-left px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:border-blue-300 hover:bg-blue-50';
const small = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold border whitespace-nowrap';

// Things a new user might ask, by where they are.
const STARTERS = {
  hub: ['How do I get started?', 'How do I add my first client?', 'Where do I set my tax rate and company details?'],
  planner: ['How do I draw over a blueprint?', 'How do I mark a correction in red?', 'How do I set the blueprint’s scale?'],
  clients: ['How do I file a customer under a contractor?', 'Add a client: ', 'Where do I keep permits for a client?'],
  estimates: ['How do I turn an estimate into an invoice?', 'Start an estimate for ', 'How do I add my own items to the price list?'],
  invoices: ['How do I record a payment?', 'Start an invoice for ', 'How do I bill a contractor for their customer’s job?'],
  inspections: ['Kitchen: 6 white receptacles, 2 three-way switches, 4 six-inch recessed lights', 'How do I print the inspection report?', 'How do I start the next visit for a customer?'],
  worksheets: ['How do I turn a worksheet into an invoice?', 'Today for : replaced 3 outlets and a GFCI in the kitchen, 8:00 to 11:30'],
};
const starterKey = (view) => (STARTERS[view] ? view : ['items', 'bookkeeping'].includes(view) ? 'estimates' : ['contracts', 'inventory'].includes(view) ? 'inspections' : 'hub');

function Card({ entry, onAccept, onDismiss, onUndo }) {
  const { card, state, result } = entry;
  const settled = state === 'done';
  return (
    <div className={`rounded-lg border p-3 text-sm ${card.ok ? (settled ? 'border-green-300 bg-green-50' : state === 'dismissed' ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-blue-200 bg-white') : 'border-red-200 bg-red-50'}`} data-testid="helper-card" data-type={card.type || 'problem'} data-state={state}>
      <div className="font-bold text-slate-800">{card.title}</div>
      {card.sub && <div className="text-xs text-slate-500">{card.sub}</div>}
      {card.lines.length > 0 && <ul className="mt-1.5 space-y-0.5 text-slate-700">{card.lines.map((line, i) => <li key={i} className="flex gap-1.5"><span aria-hidden="true" className="text-slate-400">·</span><span className="min-w-0 break-words">{line}</span></li>)}</ul>}
      {card.warn && <p className="mt-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">{card.warn}</p>}
      {card.problem && <p className="mt-1 text-sm text-red-700">{card.problem}</p>}
      {card.ok && state === 'pending' && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button type="button" className={`${small} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`} onClick={onAccept} data-testid="helper-accept">{card.type === 'go_to' ? <ArrowRight size={13} /> : <Check size={13} />} {card.button}</button>
          <button type="button" className={`${small} border-slate-300 bg-white text-slate-600 hover:bg-slate-50`} onClick={onDismiss}>Dismiss</button>
        </div>
      )}
      {settled && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {result.message && <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800"><Check size={13} /> {result.message}</span>}
          {result.open && <button type="button" className={`${small} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`} onClick={result.open}>{result.openLabel}</button>}
          {result.undo && <button type="button" className={`${small} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`} onClick={onUndo} data-testid="helper-undo"><Undo2 size={13} /> Undo</button>}
        </div>
      )}
      {state === 'dismissed' && <div className="mt-1.5 text-xs text-slate-500">Dismissed. Nothing was entered.</div>}
      {state === 'undone' && <div className="mt-1.5 text-xs text-slate-500">Undone. <button type="button" className="underline font-bold" onClick={onAccept}>Enter it again</button></div>}
    </div>
  );
}

function Guide({ onGo, startOpen }) {
  return (
    <div className="space-y-1.5" data-testid="helper-guide">
      {GUIDE.map((topic) => (
        <details key={topic.id} className="rounded-lg border border-slate-200 bg-white" open={startOpen === topic.id}>
          <summary className="cursor-pointer px-3 py-2 text-sm font-bold text-slate-800">{topic.title}</summary>
          <div className="px-3 pb-3">
            <ol className="list-decimal ml-5 space-y-1 text-sm text-slate-700">{topic.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
            <button type="button" className={`${small} mt-2 border-slate-300 bg-white text-slate-700 hover:bg-slate-50`} onClick={() => onGo(topic.screen)}><ArrowRight size={13} /> Go to {SCREENS[topic.screen]}</button>
          </div>
        </details>
      ))}
    </div>
  );
}

// The helper: a guide for new users and a way to enter data by typing, speaking
// or photographing. `app` is a snapshot of the app plus the few functions that
// change it; see the bridge in SparkswerksBusinessSuite.tsx.
export default function Assistant({ open, onClose, app, view, showToast }) {
  const [link, setLink] = useState(undefined); // undefined: checking; null: Claude is not reachable here
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null); // { file, url }
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [hearing, setHearing] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const appRef = useRef(app); appRef.current = app;
  const stopRef = useRef(null);
  const endRef = useRef(null);
  const boxRef = useRef(null);
  const everOpened = useRef(false);

  // Look for Claude the first time the helper is opened, not at page load.
  useEffect(() => {
    if (!open || everOpened.current) return;
    everOpened.current = true;
    let live = true;
    connect().then((found) => { if (live) setLink(found || null); }, () => { if (live) setLink(null); });
    // If nothing answers, stop waiting and show the guide.
    const timer = setTimeout(() => { if (live) setLink((now) => (now === undefined ? null : now)); }, 15000);
    return () => { live = false; clearTimeout(timer); };
  }, [open]);

  useEffect(() => {
    const d = link && link.dictation;
    if (!d) return undefined;
    const offs = [
      d.onFinal(({ text }) => { setHearing(''); setInput((now) => (now ? now + text : text.trimStart())); }),
      d.onPartial(({ text }) => setHearing(text)),
      d.onState(({ state }) => { setListening(state !== 'idle'); if (state === 'idle') setHearing(''); }),
    ];
    return () => offs.forEach((off) => { try { off(); } catch (err) { /* already gone */ } });
  }, [link]);

  useEffect(() => { if (open && endRef.current) endRef.current.scrollIntoView({ block: 'end' }); }, [messages, open, hearing]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('[data-testid="photo-viewer"]')) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const patch = (id, change) => setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...(typeof change === 'function' ? change(m) : change) } : m)));
  const patchCard = (messageId, cardId, change) => patch(messageId, (m) => ({ cards: m.cards.map((c) => (c.id === cardId ? { ...c, ...change } : c)) }));

  // The conversation as Claude should see it, including what the user did with each proposal.
  const turnsFrom = (list) => {
    const turns = [];
    let note = '';
    list.forEach((m) => {
      if (m.role === 'user') { turns.push({ role: 'user', content: `${note}${m.text}` }); note = ''; return; }
      if (!m.raw) return;
      turns.push({ role: 'assistant', content: m.raw });
      const done = (m.cards || []).filter((c) => c.card.ok).map((c) => `${c.state === 'done' ? 'accepted' : c.state === 'pending' ? 'not yet answered' : c.state}: ${c.card.title}`);
      note = done.length ? `[App note, not from the user: of your proposals, ${done.join('; ')}.]\n` : '';
    });
    return turns;
  };

  const send = async (preset) => {
    const said = String(preset ?? input).trim();
    if (!link || busy || (!said && !image)) return;
    if (listening && link.dictation) link.dictation.stop().catch(() => {});
    const photo = image;
    const userText = said || 'Please read this photo and propose what to enter.';
    const mine = { id: uid('m'), role: 'user', text: userText, photo: photo ? photo.url : '' };
    const reply = { id: uid('m'), role: 'assistant', text: '', streaming: true, cards: [] };
    const history = [...messages, mine];
    setMessages([...history, reply]);
    setInput(''); setImage(null); setBusy(true);
    const ctl = new AbortController();
    stopRef.current = ctl;
    try {
      const result = await ask(link, { app: appRef.current, turns: turnsFrom(history), image: photo ? photo.file : null, signal: ctl.signal, onSay: (say) => patch(reply.id, { text: say }) });
      const cards = result.actions.map((raw) => prepare(raw, appRef.current)).filter(Boolean).map((card) => ({ id: uid('c'), card, state: 'pending', result: null }));
      patch(reply.id, { text: result.say || (cards.length ? 'Here is what I would enter. Check it first.' : 'I did not get an answer for that. Try asking in a different way.'), raw: result.raw, streaming: false, cards, note: result.truncated ? 'This answer was cut short.' : '' });
    } catch (err) {
      const f = failure(err);
      const kept = err && err.text ? splitReply(err.text).say : '';
      if (!kept && !f.say) setMessages((list) => list.filter((m) => m.id !== reply.id));
      else patch(reply.id, { text: kept, streaming: false, error: f.say, note: err && err.code === 'cancelled' ? 'Stopped.' : '' });
      if (f.hide) setLink(null);
    } finally {
      setBusy(false);
      stopRef.current = null;
    }
  };

  const accept = (messageId, entry) => {
    let result;
    try { result = apply(entry.card, appRef.current); } catch (err) { result = { message: 'That could not be entered', failed: true }; }
    if (result.failed) { showToast(result.message); return; }
    patchCard(messageId, entry.id, { state: 'done', result });
    if (result.message && !entry.card.quiet) showToast(result.message);
    if (entry.card.type === 'go_to' || entry.card.noUndo) closeOnPhone();
  };
  const undo = (messageId, entry) => {
    try { entry.result.undo(); } catch (err) { /* nothing to put back */ }
    patchCard(messageId, entry.id, { state: 'undone', result: null });
    showToast('Undone');
  };
  const closeOnPhone = () => { if (window.matchMedia && window.matchMedia('(max-width: 639px)').matches) onClose(); };
  const go = (screen) => { app.goTo(screen); closeOnPhone(); };

  const pickPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file || !link || !link.images) return;
    if (!String(file.type).startsWith('image/')) return showToast('Choose a picture');
    if (file.size > link.images.maxInputBytes) return showToast('That picture is too large to send');
    if (image) URL.revokeObjectURL(image.url);
    // The picture stays viewable in the conversation after it is sent, until the conversation is cleared.
    setImage({ file, url: URL.createObjectURL(file) });
    return undefined;
  };
  const toggleMic = () => {
    const d = link && link.dictation;
    if (!d) return;
    if (listening) { d.stop().catch(() => {}); return; }
    // Must be called straight from the tap.
    d.start().catch((err) => {
      if (err && err.code === 'not_granted') showToast('Dictation is switched off for this app. You can still type.');
      else if (err && err.code !== 'stopped' && err.code !== 'dismissed') showToast('Dictation is not available right now. You can still type.');
    });
  };
  const pickStarter = (text) => {
    if (/[:]\s*$|for\s*$/.test(text) || text.includes(' for : ')) { setInput(text); if (boxRef.current) boxRef.current.focus(); } else send(text);
  };

  if (!open) return null;
  const ready = !!link;
  const starters = STARTERS[starterKey(view)];
  return (
    <aside className="no-print fixed z-[70] inset-0 sm:inset-auto sm:top-16 sm:right-0 sm:bottom-0 sm:w-[26rem] bg-slate-50 sm:border-l border-slate-300 shadow-2xl flex flex-col animate-in fade-in" role="dialog" aria-label="Helper" style={{ colorScheme: 'light' }} data-testid="helper">
      <header className="shrink-0 bg-slate-900 text-white px-3 py-2.5 flex items-center gap-2">
        <span className="bg-yellow-500 text-slate-900 rounded p-1.5"><Sparkles size={16} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-sm leading-tight">Helper</div>
          <div className="text-[11px] text-slate-300 truncate" data-testid="helper-status">{link === undefined ? 'Connecting to Claude…' : ready ? 'Ask how to do something, or tell it what to enter' : 'Built-in guide'}</div>
        </div>
        {messages.length > 0 && <button type="button" onClick={() => { if (stopRef.current) stopRef.current.abort(); messages.forEach((m) => { if (m.photo) URL.revokeObjectURL(m.photo); }); setMessages([]); }} className="p-2 rounded-full hover:bg-slate-700" aria-label="Start a new conversation" title="Start a new conversation"><RotateCcw size={16} /></button>}
        <button type="button" onClick={() => setShowGuide((v) => !v)} aria-pressed={showGuide} className={`p-2 rounded-full hover:bg-slate-700 ${showGuide ? 'bg-slate-700' : ''}`} aria-label="Guide" title="Guide"><BookOpen size={16} /></button>
        <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-slate-700" aria-label="Close helper"><X size={18} /></button>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3" data-testid="helper-body">
        {link === null && (
          <p className="text-sm text-slate-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2" data-testid="helper-off">Claude answers when this app is open inside Claude and you allow it. Here you have the built-in guide.</p>
        )}
        {(showGuide || !ready) && <Guide onGo={go} />}
        {ready && !showGuide && messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">Ask how to do something in the app, or say what you want entered. You can type, speak or attach a photo of a nameplate, label or receipt. You check everything before it is saved.</p>
            <div className="grid gap-1.5" data-testid="helper-starters">{starters.map((s) => <button key={s} type="button" className={chip} onClick={() => pickStarter(s)}>{s}</button>)}</div>
          </div>
        )}
        {!showGuide && messages.map((m) => (
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end" data-testid="helper-user">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 text-white px-3 py-2 text-sm whitespace-pre-wrap break-words">
                {m.photo && <img src={m.photo} alt="Photo you sent" className="mb-1.5 max-h-40 rounded-lg" />}
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="space-y-2" data-testid="helper-reply">
              {(m.text || m.streaming) && <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-white border border-slate-200 text-slate-800 px-3 py-2 text-sm whitespace-pre-wrap break-words">{m.text || <span className="text-slate-500" role="status">Thinking…</span>}</div>}
              {m.error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{m.error}</p>}
              {m.note && <p className="text-xs text-slate-500">{m.note}</p>}
              {m.cards.map((entry) => <Card key={entry.id} entry={entry} onAccept={() => accept(m.id, entry)} onDismiss={() => patchCard(m.id, entry.id, { state: 'dismissed' })} onUndo={() => undo(m.id, entry)} />)}
            </div>
          )
        ))}
        <div ref={endRef} />
      </div>

      {ready && (
        <form className="shrink-0 border-t border-slate-200 bg-white p-2.5 space-y-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          {image && (
            <div className="flex items-center gap-2">
              <img src={image.url} alt="Photo to send" className="h-12 w-12 object-cover rounded border border-slate-300" />
              <span className="text-xs text-slate-600 flex-1 min-w-0 truncate">{image.file.name || 'Photo'}</span>
              <button type="button" onClick={() => { URL.revokeObjectURL(image.url); setImage(null); }} className="p-1.5 rounded hover:bg-slate-100 text-slate-500" aria-label="Remove photo"><X size={15} /></button>
            </div>
          )}
          {listening && <p className="text-xs text-blue-700" role="status">Listening… {hearing}</p>}
          <div className="flex items-end gap-1.5">
            <textarea
              ref={boxRef} id="helper-input" rows={2} value={input} onChange={(e) => setInput(e.target.value)} disabled={busy}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
              placeholder={app.inspection ? 'e.g. Kitchen: 6 receptacles, 2 three-ways' : 'Ask a question, or say what to enter'} aria-label="Message to the helper"
              className="flex-1 min-w-0 resize-none px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 disabled:bg-slate-100"
            />
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-1.5">
                {link.dictation && <button type="button" onClick={toggleMic} aria-pressed={listening} aria-label={listening ? 'Stop dictation' : 'Dictate'} title={listening ? 'Stop dictation' : 'Dictate'} className={`p-2 rounded-lg border ${listening ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`} data-testid="helper-mic"><Mic size={17} /></button>}
                {link.images && (
                  <label className="p-2 rounded-lg border bg-white border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/40" title="Attach a photo">
                    <ImagePlus size={17} aria-hidden="true" /><span className="sr-only">Attach a photo</span>
                    <input type="file" accept={link.images.mediaTypes.join(',')} className="sr-only" onChange={pickPhoto} disabled={busy} data-testid="helper-photo" />
                  </label>
                )}
              </div>
              {busy
                ? <button type="button" onClick={() => stopRef.current && stopRef.current.abort()} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold bg-slate-700 text-white hover:bg-slate-800" data-testid="helper-stop"><Square size={13} /> Stop</button>
                : <button type="submit" disabled={!input.trim() && !image} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" data-testid="helper-send"><Send size={14} /> Send</button>}
            </div>
          </div>
          <p className="text-[11px] leading-snug text-slate-500">Your message, any photo, and the names of your clients, rooms and price-list items go to Claude to answer. Uses your own Claude account.</p>
        </form>
      )}
    </aside>
  );
}
