import { useState, useEffect, useRef } from "react";
import bossCss from "../styles/bossCss.js";
import { goblinImg, goblinHead, avatarImg, avatarOf, preloadGoblin, CROWN } from "../lib/bossArt.js";
import { play, soundOn, setSound } from "../lib/bossSound.js";
import { BETS, cardsLeft, betFor, hitFor, bossTable, goblinLine } from "../lib/boss.js";
import { reviewPrompt, reviewAnswer } from "../lib/utils.js";
import { StudyNext, adviceFor, adviceText, copyText, wrongQuestions } from "./Study.jsx";
import { Confetti } from "./ui.jsx";

const num = (n) => (n || 0).toLocaleString();
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const Pic = ({ src, className, alt = "" }) => <img src={src} className={className} alt={alt} draggable={false} />;
// A student's avatar. The winner wears the goblin's crown.
const Avatar = ({ room, name, mood = "idle", crown }) => (
  <i className={`bb-av${crown ? " crowned" : ""}`}><Pic src={avatarImg(avatarOf(room.players, name), mood)} />{crown && <Pic className="cr" src={CROWN} />}</i>
);
export const BossCss = () => <style>{bossCss}</style>;

const roundInfo = (room, idx = room.qIndex) => {
  const w = room.warmupCount || 0;
  return `Question ${idx - w + 1} of ${room.questions.length - w}`;
};
const isLow = (b) => b.hp > 0 && b.hp < b.max * 0.3;
// During questions: smiling, then angry when he is hurt (or back from a knockout), then worried
const moodOf = (b) => (isLow(b) ? "low" : b.back || b.hp < b.max * 0.65 ? "angry" : "idle");
// Up to five students stand on the stage. In a big class they take turns.
const onStage = (room, mood) => {
  const names = Object.keys(room.players || {}).sort();
  const from = names.length > 5 ? (room.qIndex * 5) % names.length : 0;
  return [...names, ...names].slice(from, from + Math.min(5, names.length)).map(name => ({ name, mood: mood(room.players[name]) }));
};

function HpBar({ boss }) {
  return <div className={`bb-bar${isLow(boss) ? " low" : ""}`}><i style={{ width: `${(100 * boss.hp) / boss.max}%` }} /></div>;
}

function Stage({ room, boss, mood, line, pack, me, pop, mute, children }) {
  useEffect(preloadGoblin, []);
  const [on, setOn] = useState(soundOn);
  return (
    <div className={`bb-stage${me?.crown ? " tall" : ""}`}>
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
      {children || <div className={`bb-gob ${mood}`}><Pic src={goblinImg(mood)} alt="The Grammar Goblin" /></div>}
      {line && <div className="bb-say">{line}</div>}
      {pack && <div className="bb-pack">{pack.map(p => <div key={p.name} className={p.mood}><Avatar room={room} name={p.name} mood={p.mood} /></div>)}</div>}
      {me && <div className={`bb-me ${me.mood}`}><Avatar room={room} name={me.name} mood={me.mood} crown={me.crown} /></div>}
      {pop && <div className="bb-pop" aria-hidden="true">{pop}</div>}
    </div>
  );
}

// ─── Teacher: goblin and health bar above each question ──────────────────────
export function BossStrip({ boss }) {
  return (
    <div className="bb"><BossCss />
      <div className="bb-strip"><Pic src={goblinHead(moodOf(boss))} />
        <div className="bb-strip-main"><div><b>{boss.back ? goblinLine("back") : "How sure are you of the answer? Make a bet, then answer!"}</b><b>{num(boss.hp)}</b></div><HpBar boss={boss} /></div>
      </div>
    </div>
  );
}

// ─── The rules, shown before the first question ──────────────────────────────
function Rules() {
  return (
    <ul className="bb-rules">
      <li><Pic src={goblinImg("hurt")} /><p>Every time you answer <b>correctly</b>, you <b>hit</b> the goblin.</p></li>
      <li><Pic src={goblinImg("laugh")} /><p>Every time you answer <b>incorrectly</b>, he gets <b>stronger</b>.</p></li>
      <li><div className="bb-mini">{BETS.map(c => <i key={c.v} className={`c${c.v}`}>{c.v}</i>)}</div><p>You can <b>bet</b> 100, 300 or 500 on each answer. A bigger bet is a bigger hit, but he also heals more if you’re wrong.</p></li>
      <li><i className="bb-av crowned"><Pic src={avatarImg("dragon", "happy")} /><Pic className="cr" src={CROWN} /></i><p>The student with the most <b>damage</b> wins the <b>crown</b>!</p></li>
    </ul>
  );
}

export function HostIntro({ room, onStart }) {
  const n = Object.keys(room.players || {}).length;
  return (
    <div className="bb bb-screen"><BossCss />
      <Stage room={room} boss={room.boss} mood="idle" mute pack={onStage(room, () => "idle")} line={goblinLine("intro")} />
      <div className="bb-side">
        <div className="bb-meta"><span>{plural(n, "student")} ready</span><span>Room {room.code}</span></div>
        <h1>You’re going to fight a goblin!</h1>
        <Rules />
        <p>Get three right in a row and your next hit is double.</p>
        <button className="bb-big" onClick={onStart}>Start the battle</button>
      </div>
    </div>
  );
}

export function PhoneIntro({ room, name }) {
  return (
    <div className="bb"><BossCss /><div className="bb-phone">
      <Stage room={room} boss={room.boss} mood="idle" me={{ name, mood: "idle" }} line={goblinLine("intro")} />
      <div className="bb-side">
        <h2>You’re going to fight a goblin!</h2>
        <Rules />
        <span className="bb-tag">Your teacher will start the battle.</span>
      </div>
    </div></div>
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
      <Stage room={room} boss={b} mood={mood} mute pack={onStage(room, p => (p.correct ? "happy" : "panic"))} pop={r.total ? `-${num(r.total)}` : r.heal ? `+${num(r.heal)}` : "Miss!"} line={goblinLine(kind, room.qIndex)} />
      <div className="bb-side">
        <div className="bb-meta"><span>{roundInfo(room, last ? room.qIndex : room.qIndex - 1)}</span>{b.ko > 0 && <span>{plural(b.ko, "knockout")}</span>}</div>
        <h1>{r.ko ? "Knockout!" : won ? "Direct hit!" : hits.length ? "He’s getting stronger!" : "He got away!"}</h1>
        <p>{hits.length ? `${plural(hits.length, "student")} hit the goblin for ${num(r.total)}.` : "Nobody hit the goblin this time."}{r.heal ? ` Wrong answers healed him by ${num(r.heal)}.` : ""}{r.ko && !last ? " He will be back, so save some energy." : ""}</p>
        {shown.length > 0 && <div className="bb-chips">{shown.map(h => <div key={h.name} className="bb-chip on"><Avatar room={room} name={h.name} mood="happy" /><span>{h.name} · {num(h.dmg)}</span></div>)}{hits.length > shown.length && <div className="bb-chip"><span>+ {hits.length - shown.length} more</span></div>}</div>}
        <button className="bb-big" onClick={onNext}>{last ? "Show the leaderboard" : "Next question"}</button>
      </div>
    </div>
  );
}

// ─── The full table (teacher's screen and phones) ────────────────────────────
function Table({ room, rows, from = 0, me, two }) {
  return (
    <ol className={`bb-table${two ? " two" : ""}`} style={two ? { gridTemplateRows: `repeat(${Math.ceil(rows.length / 2)}, auto)` } : undefined}>
      {rows.map((r, i) => i < from ? (
        <li key={i} className="hide"><span className="rk">?</span><span /><span className="nm"><b /></span><span /></li>
      ) : (
        <li key={r.name} className={`${r.rank === 1 ? "first" : ""}${r.name === me ? " me" : ""}`}>
          <span className="rk">{r.rank}</span><Avatar room={room} name={r.name} mood={r.rank === 1 ? "happy" : "idle"} crown={r.rank === 1} />
          <span className="nm"><b>{r.name}{r.name === me ? " (you)" : ""}</b><small>{r.right} right · streak {r.streak}</small></span>
          <span className="sc">{num(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}

// At the end, a goblin who was knocked out shows an empty health bar
const finalBoss = (b) => (b.ko > 0 ? { ...b, hp: 0 } : b);

const joinNames = (a) => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;

// ─── Teacher: names appear from last place to first ──────────────────────────
export function HostBossEnd({ room, onDone, onPlayAgain, onReview, reviewOpen, onSummary, summaryOpen }) {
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
      <Stage room={room} boss={finalBoss(room.boss)} mute mood={beaten ? "beaten" : "laugh"} line={done ? null : goblinLine(beaten ? "beaten" : "win")}>
        {done && champs.length > 0 ? <div className="bb-crown"><Avatar room={room} name={champs[0]} mood="happy" crown /><b>{champs[0]}{champs.length > 1 ? ` + ${champs.length - 1}` : ""}</b></div> : null}
      </Stage>
      <div className="bb-side" style={{ justifyContent: "flex-start" }}>
        <h1>{!done ? "The final scores…" : !champs.length ? "Game over" : champs.length > 1 ? "It’s a tie!" : `${champs[0]} wins the crown!`}</h1>
        <p>{done && champs.length > 1 ? `${joinNames(champs)} share the crown. ` : ""}{beaten ? `The class knocked the goblin out ${room.boss.ko === 1 ? "once" : room.boss.ko === 2 ? "twice" : `${room.boss.ko} times`}.` : `The goblin escaped with ${num(room.boss.hp)} health left.`}</p>
        <Table room={room} rows={rows} from={left} two={rows.length > 8} />
        <div className="bb-row">
          {!done && <button className="bb-plain" onClick={() => setLeft(0)}>Show everyone now</button>}
          {done && <><button className="bb-big" onClick={onPlayAgain}>Play again</button><button className="bb-plain" onClick={onReview}>{reviewOpen ? "Hide questions" : "Review questions"}</button>{onSummary && <button className="bb-plain" onClick={onSummary}>{summaryOpen ? "Hide class summary" : "Class summary"}</button>}</>}
        </div>
      </div>
    </div>
  );
}

// ─── Phone: goblin, health and timer, always at the top of a question ────────
export function PhoneBattleBar({ room }) {
  const b = room.boss, urgent = room.timeLeft <= 5 && !room.paused;
  return (
    <div className="bb bb-sticky"><BossCss />
      <div className={`bb-time${urgent ? " urgent" : ""}`}>{room.paused ? "‖" : room.timeLeft}</div>
      <div className="bb-strip-main"><div><b>{roundInfo(room)}</b><b>{num(b.hp)}</b></div><HpBar boss={b} /></div>
      <div className="bb-peek"><Pic src={goblinHead(moodOf(b))} alt="The Grammar Goblin" /></div>
    </div>
  );
}

// ─── Phone: bet on the answer, with the question on the screen ───────────────
export function BetPanel({ room, player, bet, answered, onBet }) {
  return (
    <div className="bb bb-bet">
      <p><b>How sure are you of the answer? Make a bet!</b></p>
      {player.charged && <span className="bb-tag">3 in a row! Your next hit is double.</span>}
      <div className="bb-cards">{BETS.map(c => {
        const n = cardsLeft(room, player, c.v);
        return <button key={c.v} aria-pressed={bet === c.v} disabled={answered || n === 0} onClick={() => onBet(c.v)}
          className={`bb-card c${c.v}${n === 0 ? " none" : bet === c.v ? " on" : bet ? " dim" : ""}`}><b>{c.v}</b>{c.label}<br />{n === Infinity ? "no limit" : `${n} left`}</button>;
      })}</div>
      <p className="bb-hint">{answered ? "" : bet ? `You bet ${bet}. Now answer!` : "Right answer: you hit the goblin. Wrong answer: he heals by half your bet."}</p>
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
        <Stage room={room} boss={b} me={{ name, mood: p.lastHit || ko ? "happy" : "panic" }} mood={p.lastHit || ko ? "hurt" : "laugh"} line={goblinLine(p.lastHit || ko ? "hurt" : "laugh", room.qIndex)} />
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

// ─── Phone: my mistakes, with a button to copy them all ──────────────────────
// "Which word does not belong?" makes no sense later without the words themselves
const wordList = (q) => (q.type === "odd_one_out" && q.options ? q.options.join(", ") : "");

// "Which sentence has a mistake?" is answered by a wrong sentence, so show the correct one too
const corrected = (q) => (q.type === "spot_sentence" ? q.fix || "" : "");
// Hangman explanations only repeat the word, so leave them out
const why = (q) => (q.type === "hangman" ? "" : q.explanation || "");

export const mistakesText = (room, wrong, advice) => [
  "My English Arena mistakes",
  [room.topic, new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(" – "),
  adviceText(advice),
  ...wrong.map((q, i) => [
    `\n${i + 1}. ${reviewPrompt(q)}`,
    wordList(q) && `Words: ${wordList(q)}`,
    `${corrected(q) ? "Wrong sentence" : "Answer"}: ${reviewAnswer(q)}`,
    corrected(q) && `Correct sentence: ${corrected(q)}`,
    why(q) && `Why: ${why(q)}`,
  ].filter(Boolean).join("\n")),
].filter(Boolean).join("\n");

function Mistakes({ room, wrong, advice }) {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => setState(""), 4000);
    return () => clearTimeout(t);
  }, [state]);
  if (!wrong.length) return <p>No mistakes. The goblin is very embarrassed!</p>;
  return (
    <>
      <button className="bb-plain" aria-live="polite" onClick={async () => setState(await copyText(mistakesText(room, wrong, advice)) ? "ok" : "no")}>
        {state === "ok" ? "Copied! Now paste it in your notes" : state === "no" ? "Sorry, your phone can’t copy this" : "Copy my mistakes"}
      </button>
      <ul className="bb-rev">{wrong.map((q, i) => <li key={i}>{reviewPrompt(q)}{wordList(q) && <span className="bb-words">{wordList(q)}</span>}{corrected(q) ? <><span className="bb-words">✗ {reviewAnswer(q)}</span><b>✓ {corrected(q)}</b></> : <b>{reviewAnswer(q)}</b>}{why(q)}</li>)}</ul>
    </>
  );
}

// ─── Phone: end of the game ──────────────────────────────────────────────────
export function PhoneBossEnd({ room, name }) {
  const [open, setOpen] = useState(false);
  const rows = bossTable(room.players);
  const me = rows.find(r => r.name === name);
  if (!room.bossShown) return (
    <div className="bb"><BossCss /><div className="bb-phone">
      <Stage room={room} boss={finalBoss(room.boss)} me={{ name, mood: "idle" }} mood={room.boss.ko ? "beaten" : "laugh"} line={goblinLine(room.boss.ko ? "beaten" : "win")} />
      <div className="bb-side"><h2>Who wins the crown?</h2><p>Look at the big screen for the final scores.</p></div>
    </div></div>
  );
  const beaten = room.boss.ko > 0;
  const wrong = wrongQuestions(room, name);
  const advice = adviceFor(room, name);
  return (
    <div className="bb"><BossCss />
      {me?.rank === 1 && <Confetti />}
      <div className="bb-phone">
        <Stage room={room} boss={finalBoss(room.boss)} me={me && { name, mood: beaten || me.rank === 1 ? "happy" : "panic", crown: me.rank === 1 }} mood={beaten ? "beaten" : "laugh"} line={goblinLine(beaten ? "beaten" : "win")} />
        <div className="bb-side">
        <h2>{!me ? "Final scores" : me.rank === 1 ? "You win the crown!" : `You are number ${me.rank}!`}</h2>
        {me && <p><strong>{num(me.score)}</strong> damage · {me.right} right · best streak {me.streak}</p>}
        <p>{beaten ? "Your class beat the goblin!" : "The goblin escaped this time."}</p>
        <StudyNext advice={advice} />
        <button className="bb-big" style={{ alignSelf: "stretch" }} onClick={() => setOpen(o => !o)}>{open ? "Back to the leaderboard" : "My mistakes"}</button>
        {!open ? <Table room={room} rows={rows} me={name} /> : <Mistakes room={room} wrong={wrong} advice={advice} />}
      </div></div>
    </div>
  );
}

// Small avatar for the top of the phone's question screen
export const MiniAvatar = ({ room, name }) => <img src={avatarImg(avatarOf(room.players, name))} alt="" width={46} height={46} style={{ objectFit: "contain", flexShrink: 0 }} />;

// ─── Phone: your avatar while you wait for the game ──────────────────────────
export function MyAvatar({ room, name }) {
  return <div className="bb"><BossCss /><div className="bb-wait"><Avatar room={room} name={name} mood="happy" /></div></div>;
}
