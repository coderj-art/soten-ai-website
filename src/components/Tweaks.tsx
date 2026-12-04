"use client";
// DEV-ONLY tweak panel for James: edit text, resize/nudge/space/hide any block, page-wide sliders.
// Loaded only under `next dev` (see TweaksLoader); Save writes tweaks/overrides.json via /api/tweaks.
import { useCallback, useEffect, useRef, useState } from "react";

type ElTweak = { text?: string; orig?: string; fs?: number; mt?: number; mb?: number; mw?: number; x?: number; y?: number; hide?: boolean };
type State = { vars: Record<string, string>; els: Record<string, ElTweak> };
const EMPTY: State = { vars: {}, els: {} };

const VARS: { key: string; label: string; min: number; max: number; step: number; unit: string; base: number }[] = [
  { key: "--h1x", label: "Hero headline size", min: 0.6, max: 1.4, step: 0.02, unit: "", base: 1 },
  { key: "--subx", label: "Hero sub-line size", min: 0.7, max: 1.4, step: 0.02, unit: "", base: 1 },
  { key: "--h2x", label: "Section heading size", min: 0.6, max: 1.4, step: 0.02, unit: "", base: 1 },
  { key: "--fs", label: "Body text size (px)", min: 14, max: 22, step: 0.5, unit: "px", base: 17 },
  { key: "--lh", label: "Line spacing", min: 1.2, max: 2, step: 0.05, unit: "", base: 1.6 },
  { key: "--measure", label: "Max line length (ch)", min: 30, max: 90, step: 1, unit: "ch", base: 62 },
  { key: "--secx", label: "Space between sections", min: 0.4, max: 1.6, step: 0.05, unit: "", base: 1 },
];

const TEXT_SEL = "main h1, main h2, main h3, main p, main li, main dt, main dd, main span, main a, .nav a, footer a, footer span";
const BLOCK_SEL = "main h1, main h2, main h3, main p, main li, main ol, main ul, main dl, main dl > div, main .acts, main .btn, main .swap, main .side, main .diag, main .yours, main .intro, main .cal, main .beat, main section";

function pathOf(el: Element): string {
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur !== document.body) {
    if (cur.id) { parts.unshift(`#${CSS.escape(cur.id)}`); break; }
    let i = 1, s = cur.previousElementSibling;
    while (s) { if (s.tagName === cur.tagName) i++; s = s.previousElementSibling; }
    parts.unshift(`${cur.tagName.toLowerCase()}:nth-of-type(${i})`);
    cur = cur.parentElement;
  }
  return parts.join(" > ");
}

/** Headings the motion script split into word spans go back to plain text before editing. */
function unsplit(el: HTMLElement) {
  if (el.dataset.split) { const sr = el.querySelector(".sr"); el.textContent = sr?.textContent ?? el.textContent; delete el.dataset.split; }
}

function applyEl(el: HTMLElement, t: ElTweak) {
  if (t.text !== undefined && el !== document.activeElement) { unsplit(el); if (el.textContent !== t.text) el.textContent = t.text; }
  el.style.fontSize = t.fs ? `${t.fs}px` : "";
  el.style.marginTop = t.mt !== undefined ? `${t.mt}px` : "";
  el.style.marginBottom = t.mb !== undefined ? `${t.mb}px` : "";
  el.style.maxWidth = t.mw ? `${t.mw}px` : "";
  el.style.translate = t.x || t.y ? `${t.x ?? 0}px ${t.y ?? 0}px` : "";
  el.style.display = t.hide ? "none" : "";
}

export default function Tweaks() {
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState<"off" | "text" | "pick">("off");
  const [state, setState] = useState<State>(EMPTY);
  const [picked, setPicked] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [still, setStill] = useState(false);
  const history = useRef<State[]>([]);
  const touched = useRef<Set<string>>(new Set());

  const commit = useCallback((next: State) => {
    setState((prev) => { history.current.push(prev); if (history.current.length > 200) history.current.shift(); return next; });
  }, []);

  // load saved tweaks once
  useEffect(() => {
    setStill(localStorage.getItem("tweak-still") === "1");
    // wait until the page has hydrated, or React puts the original text back over the saved edits
    const load = () => setTimeout(() => {
      fetch("/api/tweaks").then((r) => r.json()).then((s: State) => setState({ vars: s.vars ?? {}, els: s.els ?? {} })).catch(() => {});
    }, 400);
    if (document.readyState === "complete") load(); else addEventListener("load", load, { once: true });
  }, []);

  // re-apply once more after load-time scripts (motion, scroll stage) settle
  const [, bump] = useState(0);
  useEffect(() => { const t = setTimeout(() => bump((n) => n + 1), 1800); return () => clearTimeout(t); }, []);

  // apply state to the page
  useEffect(() => {
    const root = document.documentElement;
    VARS.forEach((v) => root.style.removeProperty(v.key));
    Object.entries(state.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    touched.current.forEach((sel) => { if (!state.els[sel]) { const el = document.querySelector<HTMLElement>(sel); if (el) applyEl(el, {}); } });
    Object.entries(state.els).forEach(([sel, t]) => { const el = document.querySelector<HTMLElement>(sel); if (el) { touched.current.add(sel); applyEl(el, t); } });
  });

  // text editing mode
  useEffect(() => {
    if (mode !== "text") return;
    const els = [...document.querySelectorAll<HTMLElement>(TEXT_SEL)].filter((e) => !e.closest(".tw"));
    const leaves: HTMLElement[] = [];
    els.forEach((e) => { if (e.dataset.split) unsplit(e); if (e.children.length === 0 && e.textContent?.trim()) leaves.push(e); });
    const stop = (ev: Event) => { if ((ev.target as HTMLElement).closest("a")) ev.preventDefault(); };
    const done = (ev: Event) => {
      const el = ev.target as HTMLElement, sel = pathOf(el), text = el.textContent ?? "";
      setState((prev) => {
        const cur = prev.els[sel] ?? {};
        if (cur.text === text || (cur.text === undefined && el.dataset.twOrig === text)) return prev;
        history.current.push(prev);
        return { ...prev, els: { ...prev.els, [sel]: { ...cur, orig: cur.orig ?? el.dataset.twOrig, text } } };
      });
    };
    leaves.forEach((e) => { e.dataset.twOrig ??= e.textContent ?? ""; e.contentEditable = "plaintext-only"; e.classList.add("tw-edit"); e.addEventListener("blur", done); e.addEventListener("click", stop); });
    return () => leaves.forEach((e) => { e.removeAttribute("contenteditable"); e.classList.remove("tw-edit"); e.removeEventListener("blur", done); e.removeEventListener("click", stop); });
  }, [mode]);

  // pick-a-block mode
  useEffect(() => {
    if (mode !== "pick") return;
    let hover: HTMLElement | null = null;
    const over = (ev: MouseEvent) => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>(BLOCK_SEL);
      if (hover) hover.classList.remove("tw-hover");
      hover = el && !el.closest(".tw") ? el : null;
      hover?.classList.add("tw-hover");
    };
    const click = (ev: MouseEvent) => {
      if ((ev.target as HTMLElement).closest(".tw")) return;
      const el = (ev.target as HTMLElement).closest<HTMLElement>(BLOCK_SEL);
      if (!el) return;
      ev.preventDefault(); ev.stopPropagation();
      setPicked(pathOf(el));
    };
    document.addEventListener("mouseover", over);
    document.addEventListener("click", click, true);
    return () => { document.removeEventListener("mouseover", over); document.removeEventListener("click", click, true); hover?.classList.remove("tw-hover"); };
  }, [mode]);

  useEffect(() => {
    document.querySelectorAll(".tw-picked").forEach((e) => e.classList.remove("tw-picked"));
    if (picked) document.querySelector(picked)?.classList.add("tw-picked");
  }, [picked, state]);

  const setVar = (k: string, v: string) => commit({ ...state, vars: { ...state.vars, [k]: v } });
  const setEl = (patch: ElTweak) => {
    if (!picked) return;
    const cur = state.els[picked] ?? {};
    commit({ ...state, els: { ...state.els, [picked]: { ...cur, ...patch } } });
  };
  const undo = () => { const prev = history.current.pop(); if (prev) setState(prev); else setMsg("Nothing to undo"); };
  const reset = () => { commit(EMPTY); setPicked(null); setMsg("All tweaks cleared (Save to keep that)"); };
  const save = async () => {
    setMsg("Saving…");
    const r = await fetch("/api/tweaks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(state) }).catch(() => null);
    setMsg(r?.ok ? `Saved to tweaks/overrides.json at ${new Date().toLocaleTimeString()}` : "Save failed: is this localhost with pnpm dev?");
  };
  const toggleStill = () => { const n = !still; localStorage.setItem("tweak-still", n ? "1" : "0"); setStill(n); location.reload(); };

  const pickedEl = picked ? document.querySelector<HTMLElement>(picked) : null;
  const pt = (picked && state.els[picked]) || {};
  const baseFs = pickedEl ? parseFloat(getComputedStyle(pickedEl).fontSize) : 16;
  const changed = Object.keys(state.els).length + Object.keys(state.vars).length;

  const num = (label: string, value: number, min: number, max: number, step: number, on: (n: number) => void) => (
    <label className="tw-row"><span>{label} <b>{Math.round(value * 100) / 100}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => on(+e.target.value)} /></label>
  );

  return (
    <div className="tw" data-open={open}>
      <style>{CSS_TEXT}</style>
      <button className="tw-tab" onClick={() => setOpen(!open)}>{open ? "Hide tweaks" : "Tweaks"}{changed ? ` (${changed})` : ""}</button>
      {open && (
        <div className="tw-panel">
          <div className="tw-modes">
            <button aria-pressed={mode === "text"} onClick={() => setMode(mode === "text" ? "off" : "text")}>Edit text</button>
            <button aria-pressed={mode === "pick"} onClick={() => setMode(mode === "pick" ? "off" : "pick")}>Pick a block</button>
          </div>
          <p className="tw-hint">{mode === "text" ? "Click any text and type. Click away to keep it." : mode === "pick" ? "Click any block on the page to change it below." : "Choose a mode, or use the page sliders."}</p>

          {picked && pickedEl && (
            <fieldset><legend>Selected block <button className="tw-x" onClick={() => setPicked(null)}>×</button></legend>
              <code className="tw-path">{pickedEl.tagName.toLowerCase()}{pickedEl.className ? `.${String(pickedEl.className).split(" ").filter((c) => !c.startsWith("tw-"))[0] ?? ""}` : ""}: “{(pickedEl.textContent ?? "").trim().slice(0, 40)}”</code>
              {num("Text size (px)", pt.fs ?? Math.round(baseFs), 10, 120, 1, (n) => setEl({ fs: n }))}
              {num("Space above (px)", pt.mt ?? 0, -80, 200, 2, (n) => setEl({ mt: n }))}
              {num("Space below (px)", pt.mb ?? 0, -80, 200, 2, (n) => setEl({ mb: n }))}
              {num("Max width (px, 0 = default)", pt.mw ?? 0, 0, 1400, 10, (n) => setEl({ mw: n }))}
              {num("Move left / right (px)", pt.x ?? 0, -400, 400, 2, (n) => setEl({ x: n }))}
              {num("Move up / down (px)", pt.y ?? 0, -400, 400, 2, (n) => setEl({ y: n }))}
              <label className="tw-check"><input type="checkbox" checked={!!pt.hide} onChange={(e) => setEl({ hide: e.target.checked })} /> Hide this block</label>
              <button className="tw-small" onClick={() => { const { [picked]: _drop, ...rest } = state.els; void _drop; commit({ ...state, els: rest }); }}>Reset this block</button>
            </fieldset>
          )}

          <fieldset><legend>Whole page</legend>
            {VARS.map((v) => {
              const cur = state.vars[v.key] !== undefined ? parseFloat(state.vars[v.key]) : v.base;
              return <div key={v.key}>{num(v.label, cur, v.min, v.max, v.step, (n) => setVar(v.key, `${n}${v.unit}`))}</div>;
            })}
            <label className="tw-row"><span>Accent colour</span>
              <input type="color" value={state.vars["--hot"] ?? "#ff6b38"} onChange={(e) => setVar("--hot", e.target.value)} /></label>
            <label className="tw-check"><input type="checkbox" checked={still} onChange={toggleStill} /> Turn motion off (reloads)</label>
          </fieldset>

          <div className="tw-actions">
            <button onClick={undo}>Undo</button>
            <button onClick={reset}>Reset all</button>
            <button className="tw-save" onClick={save}>Save</button>
          </div>
          {msg && <p className="tw-msg" role="status">{msg}</p>}
        </div>
      )}
    </div>
  );
}

const CSS_TEXT = `
.tw{position:fixed;right:12px;bottom:12px;z-index:9999;font:500 13px/1.4 system-ui,sans-serif;color:#0a1030}
.tw-tab{display:block;margin-left:auto;background:#0a1030;color:#fff;border:0;border-radius:999px;padding:10px 16px;font:600 13px system-ui;cursor:pointer;box-shadow:0 8px 24px -10px rgba(0,0,0,.5)}
.tw-panel{margin-top:8px;width:320px;max-height:78vh;overflow:auto;background:#fff;border-radius:12px;padding:12px;box-shadow:0 20px 50px -20px rgba(10,16,48,.6);border:1px solid #d6e3ee}
.tw-panel button{font:600 12px system-ui;border:1px solid #c5d3e0;background:#f3f8fc;color:#0a1030;border-radius:8px;padding:7px 10px;cursor:pointer}
.tw-panel button[aria-pressed=true]{background:#0a1030;color:#fff;border-color:#0a1030}
.tw-modes,.tw-actions{display:flex;gap:6px}.tw-modes button,.tw-actions button{flex:1}
.tw-save{background:#ff6b38!important;border-color:#ff6b38!important}
.tw-hint{margin:8px 0;color:#3b4763;font-size:12px}
.tw fieldset{border:1px solid #e1eaf2;border-radius:10px;padding:8px 10px;margin:0 0 10px}
.tw legend{font-weight:700;padding:0 4px;display:flex;gap:6px;align-items:center}
.tw-x{padding:0 6px!important}
.tw-row{display:grid;gap:2px;margin:6px 0}.tw-row span{display:flex;justify-content:space-between}.tw-row input[type=range]{width:100%;accent-color:#0a1030}
.tw-check{display:flex;gap:6px;align-items:center;margin:6px 0}
.tw-path{display:block;font-size:11px;color:#3b4763;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tw-small{margin-top:4px}
.tw-msg{margin:8px 0 0;font-size:12px;color:#1c6b3a}
.tw-edit{outline:1px dashed rgba(255,107,56,.8);outline-offset:2px;cursor:text}
.tw-edit:focus{outline:2px solid #ff6b38;background:rgba(255,255,255,.15)}
.tw-hover{outline:2px dashed #2b6fd6!important;outline-offset:2px;cursor:pointer}
.tw-picked{outline:3px solid #2b6fd6!important;outline-offset:3px}
`;
