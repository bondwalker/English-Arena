// Practise solo: one student against the Grammar Goblin, with no teacher and no timer.
// It uses the same rules and scoring as the class Boss Battle (lib/boss.js), on a small
// "room" that lives only on this device.
import { useState, useEffect } from "react";
import { BossCss, Stage, Rules, ChooseAvatar, PhoneBattleBar, BetPanel } from "./Boss.jsx";
import { StudyNext, Mistakes, adviceFor, wrongQuestions } from "./Study.jsx";
import { Confetti } from "./ui.jsx";
import { StudentAnswer } from "./StudentAnswer.jsx";
import { newBoss, scoreBossRound, reviveBoss, goblinLine, cardsLeft } from "../lib/boss.js";
import { play } from "../lib/bossSound.js";
import { pickAvatar } from "../lib/bossArt.js";
import { reviewPrompt, reviewAnswer } from "../lib/utils.js";
import { readAvatar, writeAvatar } from "../lib/storage.js";

const ME = "You";
const num = (n) => (n || 0).toLocaleString();
const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

export const newBattle = (questions, topic) => ({
  mode: "boss", topic, questions, qIndex: 0, currentQ: questions[0], answers: {}, stats: null,
  boss: newBoss(1, questions.length),
  players: { [ME]: { score: 0, streak: 0, avatar: readAvatar() || pickAvatar({}, String(Math.random())) } },
});
// What happened to each question, in order
export const battleResults = (room) => room.questions.map((q, i) => ({ q, correct: !(room.players[ME].wrong || []).includes(i) }));
export const battleStreak = (room) => room.players[ME].maxStreak || 0;

const Frame = ({ children }) => (
  <div className="bb" style={{ minHeight: "100vh", maxWidth: 560, margin: "0 auto", padding: "1rem" }}><BossCss />{children}</div>
);

export function SoloIntro({ room, setRoom, onStart, onBack }) {
  const [choosing, setChoosing] = useState(false);
  const pick = (avatar) => { writeAvatar(avatar); setRoom({ ...room, players: { [ME]: { ...room.players[ME], avatar } } }); };
  return (
    <Frame>
      <button className="btn btn-ghost btn-sm mb-3" onClick={onBack}>← Back</button>
      <div className="bb-phone">
        <Stage room={room} boss={room.boss} mood="idle" mute me={{ name: ME, mood: "idle" }} line={goblinLine("intro")} />
        <div className="bb-side">
          <h2>You’re going to fight a goblin!</h2>
          <Rules solo />
          <p>There is no timer, so take your time.</p>
          <button className="bb-big" style={{ alignSelf: "stretch" }} onClick={onStart}>Start the battle</button>
          <button className="bb-plain" onClick={() => setChoosing(v => !v)}>{choosing ? "Done" : "Change my avatar"}</button>
          {choosing && <ChooseAvatar room={room} name={ME} onPick={pick} />}
        </div>
      </div>
    </Frame>
  );
}

// Question → bet → answer → what happened → next question
export function SoloBattle({ room, setRoom, onFinish, onExit, answerProps, resetAnswer }) {
  const [bet, setBet] = useState(null);
  const [hit, setHit] = useState(null); // { correct } after an answer
  const q = room.currentQ, me = room.players[ME], b = room.boss;
  const last = room.qIndex + 1 >= room.questions.length;

  const answer = (v) => {
    if (hit || !bet) return;
    const next = { ...room, ...scoreBossRound({ ...room, answers: { [ME]: { v, bet } } }) };
    setRoom(next);
    setHit({ correct: next.players[ME].correct });
    (next.players[ME].correct ? play.hit : play.miss)();
    window.scrollTo(0, 0);
  };
  const next = () => {
    window.scrollTo(0, 0);
    if (last) { onFinish(room); return; }
    resetAnswer();
    setBet(null);
    setHit(null);
    setRoom({ ...room, qIndex: room.qIndex + 1, currentQ: room.questions[room.qIndex + 1], boss: reviveBoss(b) });
  };

  if (hit) {
    const ko = !!b.round?.ko, heal = b.round?.heal || 0;
    const wrongOne = q.type === "spot_sentence" && q.fix;
    return (
      <Frame>
        {ko && <Confetti />}
        <div className="bb-phone">
          <Stage room={room} boss={b} mute mood={hit.correct ? (ko && last ? "beaten" : "hurt") : "laugh"} me={{ name: ME, mood: hit.correct ? "happy" : "panic" }}
            line={goblinLine(!hit.correct ? "laugh" : ko ? (last ? "beaten" : "ko") : "hurt", room.qIndex)} />
          <div className="bb-side">
            <h2>{ko ? "Knockout!" : hit.correct ? `You hit for ${num(me.lastHit)}!` : "Not quite!"}</h2>
            {!hit.correct && <p>The goblin healed by {num(heal)}.</p>}
            <ul className="bb-answer"><li>{reviewPrompt(q)}<b>{wrongOne ? `✓ ${q.fix}` : reviewAnswer(q)}</b>{q.type !== "hangman" && q.explanation}</li></ul>
            {ko && !last && <p>He will be back, so save some energy!</p>}
            {me.charged && !last && <span className="bb-tag">3 in a row! Your next hit is double.</span>}
            <button className="bb-big" style={{ alignSelf: "stretch" }} autoFocus onClick={next}>{last ? "See my results" : "Next question"}</button>
          </div>
        </div>
      </Frame>
    );
  }
  return (
    <div style={{ minHeight: "100vh", maxWidth: 560, margin: "0 auto", padding: "1rem", display: "flex", flexDirection: "column" }}>
      <button className="btn btn-ghost btn-sm mb-2" style={{ alignSelf: "flex-start" }} onClick={onExit}>✕ Stop</button>
      <PhoneBattleBar room={room} name={ME} />
      <StudentAnswer key={room.qIndex} q={q} myAnswer={null} onAnswer={answer} {...answerProps} room={room}
        locked={!bet}
        betPanel={<BetPanel room={room} player={me} bet={bet} answered={false} onBet={v => { if (cardsLeft(room, me, v) > 0) setBet(v); }} />} />
    </div>
  );
}

export function SoloBossEnd({ room, best, review, onAgain, onRetry, onNewTopic, onHome }) {
  const [open, setOpen] = useState(false);
  const me = room.players[ME], beaten = room.boss.ko > 0;
  const wrong = wrongQuestions(room, ME), advice = adviceFor(room, ME);
  useEffect(() => { if (beaten) play.win(); }, []);
  return (
    <Frame>
      {beaten && <Confetti />}
      <div className="bb-phone">
        <Stage room={room} boss={beaten ? { ...room.boss, hp: 0 } : room.boss} mute mood={beaten ? "beaten" : "laugh"} me={{ name: ME, mood: beaten ? "happy" : "panic", crown: beaten }} line={goblinLine(beaten ? "beaten" : "win")} />
        <div className="bb-side">
          <h2>{beaten ? "You win the crown!" : "The goblin escapes!"}</h2>
          <p>{beaten ? `You knocked him out ${times(room.boss.ko)}.` : `He had ${num(room.boss.hp)} health left. Try again!`} {me.nCorrect || 0} right out of {room.questions.length}, {num(me.score)} damage, best streak {me.maxStreak || 0}.</p>
          {best}
          <StudyNext advice={advice} />
          <button className="bb-big" style={{ alignSelf: "stretch" }} onClick={() => setOpen(o => !o)}>{open ? "Hide my mistakes" : "My mistakes"}</button>
          {open && <Mistakes room={room} wrong={wrong} advice={advice} none="No mistakes. The goblin is very embarrassed!" />}
          {wrong.length > 0 && <button className="bb-plain" onClick={onRetry}>Fight again with my mistakes ({wrong.length})</button>}
          <button className="bb-plain" onClick={onAgain}>New battle, same topic</button>
          <div className="bb-row" style={{ flexWrap: "nowrap" }}>
            <button className="bb-plain" style={{ flex: 1 }} onClick={onNewTopic}>New topic</button>
            <button className="bb-plain" style={{ flex: 1 }} onClick={onHome}>Home</button>
          </div>
        </div>
      </div>
      {review}
    </Frame>
  );
}
