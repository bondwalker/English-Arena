import { useState, useEffect, useRef } from "react";
import bossCss from "../styles/bossCss.js";
import { goblinSvg, beastSvg } from "../lib/bossArt.js";
import { play, soundOn, setSound } from "../lib/bossSound.js";
import { BETS, cardsLeft, betFor, hitFor, bossTable, animalFor, goblinLine } from "../lib/boss.js";
import { reviewPrompt, reviewAnswer, GAME_MODES, typesForMode } from "../lib/utils.js";
import { Confetti } from "./ui.jsx";

const num = (n) => (n || 0).toLocaleString();
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const Art = ({ svg, className, tag: Tag = "div" }) => <Tag className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
const Animal = ({ name, mood = "idle", crown }) => <Art tag="i" svg={beastSvg(animalFor(name), mood, crown)} />;
export const BossCss = () => <style>{bossCss}</style>;

// "Next question: Find the Mistake" — what students see before they bet
const typeName = (q) => {
  const m = GAME_MODES.find(g => g.v !== "mixed" && typesForMode(g.v).includes(q?.type));
  return m ? m.label.replace(/^[^\w]+\s*/, "") : String(q?.type || "").replace(/_/g, " ");
};
const roundInfo = (room, idx = room.qIndex) => {
  const w = room.warmupCount || 0;
  return `Question ${idx - w + 1} of ${room.questions.length - w}`;
};
const isLow = (b) => b.hp > 0 && b.hp < b.max * 0.3;

function HpBar({ boss }) {
  return <div className={`bb-bar${isLow(boss) ? " low" : ""}`}><i style={{ width: `${(100 * boss.hp) / boss.max}%` }} /></div>;
}

function Stage({ boss, mood, line, pack, pop, mute, crown = true, children }) {
  const [on, setOn] = useState(soundOn);
  return (
    <div className="bb-stage">
      <svg className="bb-set" viewBox="0 0 600 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs><linearGradient id="bbBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffce47" stopOpacity=".6" /><stop offset="1" stopColor="#ffce47" stopOpacity=".12" /></linearGradient></defs>
        <rect width="600" height="700" fill="#14183d" />
        <path d="M300-60 90 620H510Z" fill="url(#bbBeam)" />
        <path d="M0 0H92C104 200 78 420 40 590H0Z" fill="#ff3d8f" /><path d="M26 0H48C54 220 40 430 14 590H0V560C20 400 30 200 26 0ZM72 0H92C104 200 78 420 40 590H26C62 420 80 200 72 0Z" fill="#c81b66" />
        <path d="M600 0H508C496 200 522 420 560 590H600Z" fill="#ff3d8f" /><path d="M574 0H552C546 220 560 430 586 590H600V560C580 400 570 200 574 0ZM528 0H508C496 200 522 420 560 590H574C538 420 520 200 528 0Z" fill="#c81b66" />
        <path d="M0 560Q300 500 600 560V700H0Z" fill="#ff8a1f" /><path d="M0 588Q300 528 600 588V700H0Z" fill="#ffb347" />
        <ellipse cx="300" cy="575" rx="190" ry="24" fill="#d96a08" />
      </svg>
      <div className={`bb-hp${mute ? " mute" : ""}`}><b><span>The Grammar Goblin</span><span>{num(boss.hp)}</span></b><HpBar boss={boss} /></div>
      {mute && (
        <button className="bb-mute" aria-label={on ? "Turn sound off" : "Turn sound on"} onClick={(e) => { e.stopPropagation(); setSound(!on); setOn(!on); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor" />{on ? <path d="M16.5 9q2.5 3 0 6M19 6.500q5 5.500 0 11" /> : <path d="m17 9 5 6M22 9l-5 6" />}</svg>
        </button>
      )}
      {children || <Art className={`bb-gob ${mood}`} svg={goblinSvg(mood, crown)} />}
      {line && <div className="bb-say">{line}</div>}
      {pack && <div className={`bb-pack ${pack}`}>{["wolf", "shark", "tiger", "eagle"].map(k => <Art key={k} svg={beastSvg(k, pack)} />)}</div>}
      {pop && <div className="bb-pop" aria-hidden="true">{pop}</div>}
    </div>
  );
}

// ─── Teacher: small health bar above each question ───────────────────────────
export function BossStrip({ boss }) {
  return (
    <div className="bb"><BossCss />
      <div className="bb-strip"><Art svg={goblinSvg(isLow(boss) ? "low" : "idle")} /><b>Grammar Goblin</b><HpBar boss={boss} /><b>{num(boss.hp)}</b></div>
    </div>
  );
}

// ─── Teacher: everyone chooses a card ────────────────────────────────────────
export function HostBet({ room, onShow }) {
  const names = Object.keys(room.players || {});
  const bets = room.bets || {};
  const ready = names.filter(n => bets[n]).length;
  const b = room.boss;
  return (
    <div className="bb bb-screen"><BossCss />
      <Stage boss={b} mood={isLow(b) ? "low" : "idle"} mute pack="idle"
        line={goblinLine(b.back ? "back" : isLow(b) ? "low" : "bet", room.qIndex)} />
      <div className="bb-side">
        <div className="bb-meta"><span>{roundInfo(room)}</span><span>Room {room.code}</span></div>
        <h1>Next: {typeName(room.currentQ)}</h1>
        <p>How sure are you? Choose an energy card on your phone. A right answer hits the goblin this hard. A wrong answer heals him by half.</p>
        <div className="bb-cards">{BETS.map(c => <div key={c.v} className={`bb-card c${c.v}`}><b>{c.v}</b>{c.label}<br />{c.v === 100 ? "always there" : `${b.limits?.[c.v] || 0} each per game`}</div>)}</div>
        <p><strong>{ready} of {names.length} ready.</strong> Three right in a row makes your next hit double.</p>
        <div className="bb-chips">{names.map(n => <div key={n} className={`bb-chip${bets[n] ? " on" : ""}`}><Animal name={n} mood={bets[n] ? "happy" : "idle"} /><span>{n}</span></div>)}</div>
        <button className="bb-big" onClick={onShow}>Show the question</button>
      </div>
    </div>
  );
}

// ─── Teacher: what the class did to the goblin this round ────────────────────
export function HostBossRound({ room, onNext }) {
  const b = room.boss, r = b.round || {}, hits = r.hits || [];
  const won = (r.total || 0) > (r.heal || 0);
  useEffect(() => { (won ? play.hit : play.miss)(); }, []);
  const last = !!room.bossLast;
  const mood = won ? (r.ko ? (last ? "beaten" : "hurt") : "hurt") : "laugh";
  const kind = r.ko ? (last ? "beaten" : "ko") : won ? "hurt" : "laugh";
  const shown = hits.slice(0, 12);
  return (
    <div className="bb bb-screen"><BossCss />
      {r.ko && <Confetti />}
      <Stage boss={b} mood={mood} mute pack={won ? "happy" : "panic"} pop={r.total ? `-${num(r.total)}` : r.heal ? `+${num(r.heal)}` : "Miss!"} line={goblinLine(kind, room.qIndex)} />
      <div className="bb-side">
        <div className="bb-meta"><span>{roundInfo(room, last ? room.qIndex : room.qIndex - 1)}</span>{b.ko > 0 && <span>{plural(b.ko, "knockout")}</span>}</div>
        <h1>{r.ko ? "Knockout!" : won ? "Direct hit!" : hits.length ? "He’s getting stronger!" : "He got away!"}</h1>
        <p>{hits.length ? `${plural(hits.length, "student")} hit the goblin for ${num(r.total)}.` : "Nobody hit the goblin this time."}{r.heal ? ` Wrong answers healed him by ${num(r.heal)}.` : ""}{r.ko && !last ? " He will be back, so save some energy." : ""}</p>
        {shown.length > 0 && <div className="bb-chips">{shown.map(h => <div key={h.name} className="bb-chip on"><Animal name={h.name} mood="happy" /><span>{h.name} · {num(h.dmg)}</span></div>)}{hits.length > shown.length && <div className="bb-chip"><span>+ {hits.length - shown.length} more</span></div>}</div>}
        <button className="bb-big" onClick={onNext}>{last ? "Show the leaderboard" : "Next question"}</button>
      </div>
    </div>
  );
}

// ─── The full table (teacher's screen and phones) ────────────────────────────
function Table({ rows, from = 0, me, two }) {
  return (
    <ol className={`bb-table${two ? " two" : ""}`} style={two ? { gridTemplateRows: `repeat(${Math.ceil(rows.length / 2)}, auto)` } : undefined}>
      {rows.map((r, i) => i < from ? (
        <li key={i} className="hide"><span className="rk">?</span><span /><span className="nm"><b /></span><span /></li>
      ) : (
        <li key={r.name} className={`${r.rank === 1 ? "first" : ""}${r.name === me ? " me" : ""}`}>
          <span className="rk">{r.rank}</span><Animal name={r.name} mood="happy" crown={r.rank === 1} />
          <span className="nm"><b>{r.name}{r.name === me ? " (you)" : ""}</b><small>{r.right} right · streak {r.streak}</small></span>
          <span className="sc">{num(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}

const joinNames = (a) => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;

// ─── Teacher: names appear from last place to first ──────────────────────────
export function HostBossEnd({ room, onDone, onPlayAgain, onReview, reviewOpen }) {
  const rows = bossTable(room.players);
  const [left, setLeft] = useState(() => (room.bossShown ? 0 : rows.length)); // places still hidden
  const beaten = room.boss.ko > 0;
  const done = left === 0;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (left === 0) { play.win(); doneRef.current(); return; }
    if (left === 3) play.drum();
    // everyone quickly, then slow down for the top three
    const t = setTimeout(() => { setLeft(l => l - 1); play.tick(); }, left > 3 ? 650 : left === 3 ? 1800 : 2200);
    return () => clearTimeout(t);
  }, [left]);

  const champs = rows.filter(r => r.rank === 1).map(r => r.name);
  return (
    <div className="bb bb-screen"><BossCss />
      {done && rows.length > 0 && <Confetti />}
      <Stage boss={room.boss} mute mood={beaten ? "beaten" : "laugh"} crown={!done} line={done ? null : goblinLine(beaten ? "beaten" : "win")}>
        {done && champs.length > 0 ? <div className="bb-crown"><Animal name={champs[0]} mood="happy" crown /><b>{champs[0]}{champs.length > 1 ? ` + ${champs.length - 1}` : ""}</b></div> : null}
      </Stage>
      <div className="bb-side" style={{ justifyContent: "flex-start" }}>
        <h1>{!done ? "The final scores…" : !champs.length ? "Game over" : champs.length > 1 ? "It’s a tie!" : `${champs[0]} wins the crown!`}</h1>
        <p>{done && champs.length > 1 ? `${joinNames(champs)} share the crown. ` : ""}{beaten ? `The class knocked the goblin out ${room.boss.ko === 1 ? "once" : room.boss.ko === 2 ? "twice" : `${room.boss.ko} times`}.` : `The goblin escaped with ${num(room.boss.hp)} health left.`}</p>
        <Table rows={rows} from={left} two={rows.length > 8} />
        <div className="bb-row">
          {!done && <button className="bb-plain" onClick={() => setLeft(0)}>Show everyone now</button>}
          {done && <><button className="bb-big" onClick={onPlayAgain}>Play again</button><button className="bb-plain" onClick={onReview}>{reviewOpen ? "Hide questions" : "Review questions"}</button></>}
        </div>
      </div>
    </div>
  );
}

// ─── Phone: choose a card ────────────────────────────────────────────────────
export function PhoneBet({ room, name, onBet }) {
  const p = room.players?.[name] || {};
  const mine = Number(room.bets?.[name]) || 0;
  return (
    <div className="bb"><BossCss />
      <div className="bb-phone"><div className="bb-side">
        <div className="bb-meta"><span>{roundInfo(room)}</span><span>Damage: {num(p.score)}</span></div>
        <h2>Next: {typeName(room.currentQ)}</h2>
        {p.charged && <span className="bb-tag">3 in a row! Your next hit is double.</span>}
        <p>{mine ? `You chose ${mine}. Waiting for the others…` : "How sure are you? Choose one card."}</p>
        <div className="bb-cards">{BETS.map(c => {
          const n = cardsLeft(room, p, c.v);
          return <button key={c.v} disabled={!!mine || n === 0} onClick={() => onBet(c.v)} className={`bb-card c${c.v}${mine && mine !== c.v ? " dim" : !mine && n === 0 ? " none" : ""}`}><b>{c.v}</b>{c.label}<br />{n === Infinity ? "always there" : `${n} left`}</button>;
        })}</div>
        <p>Right answer: you hit the goblin. Wrong answer: he heals by half your card.</p>
      </div></div>
    </div>
  );
}

// Text for the phone's answer screen
export const phoneHit = (room, name, win, answered) =>
  win ? `You hit the goblin for ${num(hitFor(room, name))}!` : answered ? `The goblin healed by ${num(betFor(room, name) / 2)}.` : "No answer, so no hit this time.";

// ─── Phone: after each round ─────────────────────────────────────────────────
export function PhoneBossRound({ room, name }) {
  const p = room.players?.[name] || {};
  const b = room.boss, ko = !!b.round?.ko;
  const row = bossTable(room.players).find(r => r.name === name);
  return (
    <div className="bb"><BossCss />
      <div className="bb-phone">
        <Stage boss={b} mood={p.lastHit || ko ? "hurt" : "laugh"} line={goblinLine(p.lastHit || ko ? "hurt" : "laugh", room.qIndex)} pop={p.lastHit ? `-${num(p.lastHit)}` : null} />
        <div className="bb-side">
          <h2>{ko ? "Knockout!" : p.lastHit ? `You hit for ${num(p.lastHit)}!` : "He got away!"}</h2>
          {p.charged && <span className="bb-tag">3 in a row! Your next hit is double.</span>}
          <p>Your damage: <strong>{num(p.score)}</strong>{row ? <> · You are number <strong>{row.rank}</strong> of {Object.keys(room.players).length}</> : null}</p>
          <p>Look at the big screen.</p>
        </div>
      </div>
    </div>
  );
}

// ─── Phone: end of the game ──────────────────────────────────────────────────
export function PhoneBossEnd({ room, name }) {
  const [open, setOpen] = useState(false);
  const rows = bossTable(room.players);
  const me = rows.find(r => r.name === name);
  if (!room.bossShown) return (
    <div className="bb"><BossCss /><div className="bb-phone">
      <Stage boss={room.boss} mood={room.boss.ko ? "beaten" : "laugh"} line={goblinLine(room.boss.ko ? "beaten" : "win")} />
      <div className="bb-side"><h2>Who wins the crown?</h2><p>Look at the big screen for the final scores.</p></div>
    </div></div>
  );
  const wrong = (room.players?.[name]?.wrong || []).map(i => room.questions[i]).filter(Boolean);
  return (
    <div className="bb"><BossCss />
      {me?.rank === 1 && <Confetti />}
      <div className="bb-phone"><div className="bb-side">
        <h2>{!me ? "Final scores" : me.rank === 1 ? "You win the crown!" : `You are number ${me.rank}!`}</h2>
        {me && <p><strong>{num(me.score)}</strong> damage · {me.right} right · best streak {me.streak}</p>}
        <button className="bb-big" style={{ alignSelf: "stretch" }} onClick={() => setOpen(o => !o)}>{open ? "Back to the leaderboard" : "My mistakes"}</button>
        {!open ? <Table rows={rows} me={name} /> : wrong.length ? (
          <ul className="bb-rev">{wrong.map((q, i) => <li key={i}>{reviewPrompt(q)}<b>{reviewAnswer(q)}</b>{q.explanation}</li>)}</ul>
        ) : <p>No mistakes. The goblin is very embarrassed!</p>}
      </div></div>
    </div>
  );
}
