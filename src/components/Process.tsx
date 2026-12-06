"use client";

import { useEffect, useRef, useState } from "react";
import { ToolIcon, toolName, type Tool } from "./Tools";

/** Scripted examples. Nothing here is a real client's data. */
const businesses: { name: string; ask: string; answer: string; from: Tool[]; tiles: string[] }[] = [
  {
    name: "Ecom brand",
    ask: "Which orders are late this week?",
    answer: "Three orders are past their dispatch date. Two are waiting on stock. One has no courier booked.",
    from: ["excel", "gmail", "whatsapp"],
    tiles: ["Late orders", "Questions answered", "Orders chased"],
  },
  {
    name: "Recruitment company",
    ask: "Which candidates haven't heard back?",
    answer: "Four candidates are waiting on a reply. Two interviewed last week. The oldest message is from Monday.",
    from: ["outlook", "excel", "slack"],
    tiles: ["Time to reply", "Questions answered", "Candidates chased"],
  },
  {
    name: "Software company",
    ask: "Who's on call this weekend?",
    answer: "Priya is on call Saturday. Sam covers Sunday. The handover notes are in the shared drive.",
    from: ["slack", "drive", "gmail"],
    tiles: ["Time to hand over", "Questions answered", "Handovers chased"],
  },
  {
    name: "Trades business",
    ask: "Where are we on the Hughes job?",
    answer: "Quote accepted Tuesday. Materials ordered. Install booked for the 14th.",
    from: ["gmail", "excel", "whatsapp"],
    tiles: ["Time to quote", "Questions answered", "Jobs chased"],
  },
];

const TICK = 42; // ms per typed letter
const HOLD = 110; // ticks the answer stays up (about 4.6s)

const columns = ["Customer", "Job", "Quote", "Invoice", "Supplier"];
const rows = [[62, 80, 45, 55, 70], [78, 56, 60, 40, 52], [50, 72, 38, 62, 84], [70, 48, 55, 50, 60]];
const noise = [[200, 142], [252, 118], [112, 152], [312, 150]];
const wins = [[92, 96], [124, 70], [156, 106]];

export default function Process() {
  const [{ pick, typed }, setShow] = useState({ pick: 0, typed: businesses[0].ask.length });
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const ask = useRef<HTMLDivElement>(null);
  const business = businesses[pick];
  const answered = typed >= business.ask.length;

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 });
    watcher.observe(ask.current!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !seen) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("tweak-still") === "1") return;
    const timer = setInterval(() => setShow((now) => (
      now.typed >= businesses[now.pick].ask.length + HOLD
        ? { pick: (now.pick + 1) % businesses.length, typed: 0 }
        : { pick: now.pick, typed: now.typed + 1 }
    )), TICK);
    return () => clearInterval(timer);
  }, [auto, seen]);

  return (
    <ol className="climb">
      <li>
        <div className="frame" aria-hidden="true">
          <span className="step">1</span>
          <svg className="chart" viewBox="0 0 360 200">
            <path className="axis" d="M40 20V172H344" />
            <text x="344" y="190" textAnchor="end">Effort →</text>
            <text x="34" y="14">Value ↑</text>
            {noise.map(([x, y]) => <circle className="noise" key={x} cx={x} cy={y} r="5" />)}
            <text className="zone" x="70" y="46">Quick wins</text>
            {wins.map(([x, y], i) => (
              <g className="win" key={x}>
                <circle cx={x} cy={y} r="11" />
                <text x={x} y={y + 4} textAnchor="middle">{i + 1}</text>
              </g>
            ))}
            <g className="swing">
              <circle cx="292" cy="48" r="15" />
              <text className="zone" x="270" y="52" textAnchor="end">Big swing</text>
            </g>
          </svg>
        </div>
        <div className="caption">
          <h3>Learn how your business works</h3>
          <p>What you sell, who does what, how a job moves through the business.</p>
        </div>
      </li>

      <li>
        <div className="frame" aria-hidden="true">
          <span className="step">2</span>
          <div className="records">
            <div className="sources">
              <ToolIcon tool="slack" /><ToolIcon tool="whatsapp" /><ToolIcon tool="gmail" />
            </div>
            <div className="table">
              <div className="row head">{columns.map((column) => <span key={column}>{column}</span>)}</div>
              {rows.map((row, i) => (
                <div className="row" key={i}>{row.map((width, k) => <span key={k}><i style={{ width: `${width}%` }} /></span>)}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="caption">
          <h3>Get the records in order</h3>
          <p>We check what you already keep and what we can use. We tell you what&apos;s missing before anything depends on it.</p>
        </div>
      </li>

      <li>
        <div className={`frame${seen ? " live" : ""}`} ref={ask}>
          <span className="step" aria-hidden="true">3</span>
          <div className="asking">
            <div className="feeds" aria-hidden="true">
              {business.from.map((tool) => <span className="feed" key={tool}><ToolIcon tool={tool} /><b /></span>)}
            </div>
            <div className="askbox">
              <div className="pick" role="group" aria-label="Example business">
                {businesses.map(({ name }, i) => (
                  <button
                    type="button" key={name} aria-pressed={i === pick}
                    onClick={() => { setAuto(false); setShow({ pick: i, typed: businesses[i].ask.length }); }}
                  >{name}</button>
                ))}
              </div>
              <p className="question">
                {business.ask.slice(0, typed)}<i className={answered ? "" : "caret"} /><span aria-hidden="true">{business.ask.slice(typed)}</span>
              </p>
              <div className={`reply${answered ? " in" : ""}`}>
                <p>{business.answer}</p>
                <p className="cites">From {business.from.map((tool) => <span key={tool}><ToolIcon tool={tool} />{toolName(tool)}</span>)}</p>
              </div>
              <p className="note">A made-up example, to show how it works.</p>
            </div>
          </div>
        </div>
        <div className="caption">
          <h3>Give your team a place to ask</h3>
          <p>Built on that knowledge and those records.</p>
        </div>
      </li>

      <li>
        <div className="frame" aria-hidden="true">
          <span className="step">4</span>
          <div className="dash">
            <div className="tiles">
              {business.tiles.map((tile) => <p key={tile}><b />{tile}</p>)}
            </div>
            <svg className="trend" viewBox="0 0 300 80" preserveAspectRatio="none">
              <path className="floor" d="M0 79H300" />
              <path className="line" d="M0 66C40 62 56 50 92 52S150 30 186 32S250 12 300 8" />
            </svg>
          </div>
        </div>
        <div className="caption">
          <h3>Fix the first job</h3>
          <p>The one taking the most time. More can be built on the same base later.</p>
        </div>
      </li>
    </ol>
  );
}
