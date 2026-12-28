// Study tips for each student, and the class summary for the teacher.
// Used at the end of every mode: Solo, Teams and Boss Battle.
import { useState, useEffect, useRef } from "react";
import { studyAdvice, classSummary, skillOf } from "../lib/skills.js";
import { reviewPrompt, reviewAnswer } from "../lib/utils.js";

const css = `
  .st{font-family:'DM Sans',sans-serif;color:#14183d;text-align:left}
  .st h2,.st h3{font-family:'Fraunces',Georgia,serif;font-weight:900;line-height:1.1;margin:0}
  .st p{margin:0;font-size:16px;line-height:1.4}
  .st small{font-size:14px;color:#b0114f;margin-left:4px;white-space:nowrap}
  .st-card{background:#ffce47;border-radius:16px;padding:14px 16px;display:grid;gap:11px}
  .st-card h3{font-size:22px}
  .st-card div{background:#fff;border-radius:12px;padding:11px 13px;display:grid;gap:4px}
  .st-card div>b{font-size:18px;line-height:1.25}
  .st-mist{display:grid;gap:12px}
  .st-copy{font:700 16px/1.25 'DM Sans',sans-serif;min-height:48px;border:3px solid #14183d;border-radius:14px;background:#fff5df;color:#14183d;padding:10px 18px;cursor:pointer}
  .st-rev{list-style:none;padding:0;margin:0;display:grid;gap:10px}
  .st-rev li{background:#fff;border-radius:14px;padding:12px 14px;font-size:15px;line-height:1.45}
  .st-rev b{display:block;font-size:16px;margin:2px 0}
  .st-words{display:block;color:#5d5a5f}
  .st-class{background:#fff5df;border-radius:22px;padding:clamp(18px,3vw,36px);margin-top:18px;display:grid;gap:20px;scroll-margin-top:12px}
  .st-class h2{font-size:clamp(26px,3vw,38px)}
  .st-class h3{font-size:22px;margin-bottom:10px}
  .st-class p{font-size:17px}
  .st-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
  .st-top button{font:700 16px/1.2 'DM Sans',sans-serif;min-height:44px;border:3px solid #14183d;border-radius:14px;background:none;color:#14183d;padding:9px 18px;cursor:pointer}
  .st-row{background:#fff;border-radius:14px;padding:14px 18px;display:grid;gap:7px}
  .st-row+.st-row{margin-top:10px}
  .st-row>div:first-child{display:flex;justify-content:space-between;gap:6px 16px;flex-wrap:wrap;font-size:20px;font-weight:700}
  .st-row span{font-size:16px;font-weight:500}
  .st-bar{height:12px;border-radius:6px;background:#f3d3df;overflow:hidden}
  .st-bar i{display:block;height:100%;background:#ff3d8f}
`;

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  // older phones
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true;
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(box);
  box.select();
  box.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  box.remove();
  return ok;
}

const scored = (room) => (room?.questions || []).filter(q => !q._warmup);
export const wrongQuestions = (room, name) => (room?.players?.[name]?.wrong || []).map(i => room.questions?.[i]).filter(Boolean);

// What to study next, worked out from one student's own mistakes
export function adviceFor(room, name) {
  const p = room?.players?.[name];
  if (!p?.nAnswered) return null;
  const questions = scored(room);
  // a student who joined late, or missed a question, has not shown us everything
  return studyAdvice({ questions, wrong: wrongQuestions(room, name), topic: room.topic || "", sawAll: p.nAnswered === questions.length });
}

const itemsOf = (a) => (!a ? [] : a.focus.length ? a.focus : a.start ? [a.start] : []);

export const adviceText = (a) => {
  const items = itemsOf(a);
  return items.length ? `\nWhat to study next:\n${items.map(s => `- ${s.name}. ${s.tip} Example: ${s.eg}`).join("\n")}` : "";
};

export function StudyNext({ advice, style }) {
  if (!advice) return null;
  const items = itemsOf(advice);
  return (
    <section className="st st-card" style={style}>
      <style>{css}</style>
      <h3>{items.length ? "What to study next" : "Great work!"}</h3>
      {advice.start && <p>Your mistakes were all different, so there is no big problem. You could start here:</p>}
      {items.map(s => (
        <div key={s.key}><b>{s.name}{s.n > 1 ? <small> {s.n} mistakes</small> : null}</b><p>{s.tip}</p><p><i>{s.eg}</i></p></div>
      ))}
      {advice.strong && <p><b>You were strong in:</b> {advice.strong.name}</p>}
    </section>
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

export function Mistakes({ room, wrong, advice, none = "No mistakes. Well done!" }) {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => setState(""), 4000);
    return () => clearTimeout(t);
  }, [state]);
  if (!wrong.length) return <p>{none}</p>;
  return (
    <div className="st st-mist">
      <style>{css}</style>
      <button className="st-copy" aria-live="polite" onClick={async () => setState(await copyText(mistakesText(room, wrong, advice)) ? "ok" : "no")}>
        {state === "ok" ? "Copied! Now paste it in your notes" : state === "no" ? "Sorry, your phone can’t copy this" : "Copy my mistakes"}
      </button>
      <ul className="st-rev">{wrong.map((q, i) => <li key={i}>{reviewPrompt(q)}{wordList(q) && <span className="st-words">{wordList(q)}</span>}{corrected(q) ? <><span className="st-words">✗ {reviewAnswer(q)}</span><b>✓ {corrected(q)}</b></> : <b>{reviewAnswer(q)}</b>}{why(q)}</li>)}</ul>
    </div>
  );
}

// ─── Teacher: what the whole class needs. Never shows names, because the screen is shared ───
export const hasSummary = (room) => Object.keys(room?.stats || {}).some(i => room.questions?.[i] && skillOf(room.questions[i], room.topic));
const rightAnswer = (q) => (q.type === "spot_sentence" && q.fix ? q.fix : reviewAnswer(q));

const summaryText = (s, room) => [
  `English Arena class summary: ${room.topic || ""}`,
  s.needs.length ? `\nThe class needs practice with:\n${s.needs.map(n => `- ${n.name}: ${n.w} of ${n.a} answers wrong. ${n.tip}`).join("\n")}` : "\nNo big problems in this game.",
  s.strong && `\nThe class was strong in: ${s.strong.name}`,
  s.hardest.length && `\nHardest questions:\n${s.hardest.map(h => `- ${reviewPrompt(h.q)}\n  Correct: ${rightAnswer(h.q)} (${h.w} of ${h.a} wrong)`).join("\n")}`,
].filter(Boolean).join("\n");

export function ClassSummary({ room }) {
  const [copied, setCopied] = useState("");
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: "start" }); }, []);
  const s = classSummary({ questions: room.questions || [], stats: room.stats || {}, topic: room.topic || "" });
  return (
    <section className="st st-class" ref={ref}>
      <style>{css}</style>
      <div className="st-top">
        <h2>{s.needs.length ? "What this class should practise" : "Great work, everyone!"}</h2>
        <button onClick={async () => setCopied(await copyText(summaryText(s, room)) ? "Copied!" : "Sorry, this can’t be copied")}>{copied || "Copy for my lesson plan"}</button>
      </div>
      {s.needs.length ? (
        <div>{s.needs.map(n => (
          <div key={n.key} className="st-row">
            <div>{n.name}<span>{n.w} of {n.a} answers were wrong</span></div>
            <div className="st-bar"><i style={{ width: `${(100 * n.w) / n.a}%` }} /></div>
            <p>{n.tip} <i>{n.eg}</i></p>
          </div>
        ))}</div>
      ) : <p>There were no big problems in this game.</p>}
      {s.strong && <p><b>The class was strong in:</b> {s.strong.name}</p>}
      {s.hardest.length > 0 && (
        <div>
          <h3>Hardest questions</h3>
          {s.hardest.map((h, i) => (
            <div key={i} className="st-row"><div>{reviewPrompt(h.q)}<span>{h.w} of {h.a} wrong</span></div><p><b>Correct:</b> {rightAnswer(h.q)}</p></div>
          ))}
        </div>
      )}
    </section>
  );
}
