import { useState, useEffect, useRef } from "react";
import { SAIcon, SABlob, SAStreakMeter, SARollingNumber, SARoomChip } from "./ui.jsx";
import { StudentLeaderboard, StayHere } from "./Leaderboard.jsx";
import { PhoneIntro, MyAvatar, ChooseAvatar, MiniAvatar, PhoneBattleBar, BetPanel, PhoneBossRound, PhoneBossEnd, phoneHit } from "./Boss.jsx";
import { pickAvatar, preloadBlob } from "../lib/bossArt.js";
import { isBoss, hitFor, cardsLeft } from "../lib/boss.js";
import { StudentAnswer } from "./StudentAnswer.jsx";
import { TEAMS, checkAnswer, getTimeLimit, getTeamScores, ordinal, stressBreakdown, correctedSentence, rearrangeAnswer, storyInOrder, songTally, songSections, songTapKey } from "../lib/utils.js";
import { db, ref, set, listenRoom, fetchRoom } from "../lib/firebase.js";
import { read, write, readFont, writeFont } from "../lib/storage.js";
import { CloseUp, fullName, PictureStyle, PictureReview, StudySheetButton } from "./Picture.jsx";
import { isPicture, pictureLabel, speedBonus } from "../lib/pictures.js";
import { StressDots } from "./ui.jsx";

export default function StudentView({ onBack, initialCode = "" }) {
  const [step, setStep] = useState("join");
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [room, setRoom] = useState(null);
  const [myAnswer, setMyAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [bigText, setBigText] = useState(() => readFont());
  const [showReview, setShowReview] = useState(false);
  const [rearranged, setRearranged] = useState([]);
  const [usedIdx, setUsedIdx] = useState([]);
  const [storyOrder, setStoryOrder] = useState([]);
  const [matchState, setMatchState] = useState({ sel: null, matched: {} });
  const [guessed, setGuessed] = useState([]);
  const [joining, setJoining] = useState(false);
  const [bet, setBet] = useState(null); // Boss Battle: the energy card chosen for this question
  const sentRef = useRef(null); // the last answer sent, in case it needs sending again
  const lastQRef = useRef(-1);
  const lastPhaseRef = useRef("");

  const join = async () => {
    if (!name.trim()) { setError("Enter your nickname!"); return; }
    const trimCode = code.trim().toUpperCase();
    if (!trimCode) { setError("Enter the room code!"); return; }
    setJoining(true);
    setError("");
    try {
      let s = read();
      if (!s || s.code !== trimCode) s = await fetchRoom(trimCode);
      if (!s) { setError(db ? "Room not found — make sure your teacher has the game open." : "Room not found. Check the code."); return; }
      if (s.code !== trimCode) { setError("Wrong code — ask your teacher!"); return; }

      // Look at who is in the room right now, so two students don't get the same avatar
      const live = db ? (await fetchRoom(trimCode)) || s : s;
      const playerData = { score: 0, streak: 0, team: (s.players || {})[name.trim()]?.team || null, avatar: pickAvatar(live.players, name.trim()) };

      if (db) {
        // Write ONLY to the player's own path — do NOT overwrite the teacher's full room state
        await set(ref(db, `rooms/${trimCode}/players/${name.trim()}`), playerData);
      } else {
        write({ ...s, players: { ...(s.players || {}), [name.trim()]: playerData } });
      }

      setName(name.trim()); // answers are saved under this name, so it must match the player exactly
      setRoom({ ...s, players: { ...(s.players || {}), [name.trim()]: playerData } });
      setStep("waiting");
    } catch {
      setError("Something went wrong — try again.");
    } finally {
      setJoining(false);
    }
  };

  useEffect(() => {
    if (step === "join" || !room?.code) return;
    const handleUpdate = (s) => {
      if (!s) return;
      if (isBoss(s) && ["intro", "boss", "leaderboard"].includes(s.phase)) lastQRef.current = -1; // Boss Battle: a fresh question comes next
      if (s.phase === "question" && s.qIndex !== lastQRef.current) {
        lastQRef.current = s.qIndex;
        setMyAnswer(null); setBet(null); setShowResult(false);
        setRearranged([]); setUsedIdx([]);
        setStoryOrder([]); setMatchState({ sel: null, matched: {} }); setGuessed([]);
      }
      if (s.phase === "lobby") { // the teacher is choosing the next game, so forget the last one
        lastQRef.current = -1; sentRef.current = null;
        setMyAnswer(null); setBet(null); setShowResult(false); setShowReview(false);
        if (lastPhaseRef.current && lastPhaseRef.current !== "lobby") window.scrollTo(0, 0);
      }
      if (s.phase === "reveal" && lastPhaseRef.current !== "reveal") {
        setShowResult(true);
        setTimeout(() => setShowResult(false), 2800);
      }
      lastPhaseRef.current = s.phase;
      setRoom(s);
      if (["question", "reveal", "leaderboard", "end", "intro", "boss"].includes(s.phase)) setStep("playing");
      else if (s.phase === "lobby") setStep("waiting");
    };
    if (db) return listenRoom(room.code, handleUpdate);
    const id = setInterval(() => handleUpdate(read()), 600);
    return () => clearInterval(id);
  }, [step, room?.code]);

  const submitAnswer = (ans) => {
    // Song Words keeps sending the growing list of tapped words; everything else answers once
    if (myAnswer !== null && room?.currentQ?.type !== "song_words") return;
    const boss = isBoss(room) && !room?.currentQ?._warmup;
    if (boss && !bet) return;
    setMyAnswer(ans);
    const entry = { v: ans, ts: Date.now(), ...(isPicture(room?.currentQ) ? { left: room.timeLeft } : {}), ...(boss ? { bet } : {}) };
    if (boss || isPicture(room?.currentQ)) sentRef.current = { entry, qIndex: room.qIndex };
    if (db && room?.code) {
      set(ref(db, `rooms/${room.code}/answers/${name}`), entry).catch(() => {});
      return;
    }
    const s = read();
    if (s) write({ ...s, answers: { ...(s.answers || {}), [name]: entry } });
  };

  // Boss Battle and Picture Vocabulary: the teacher's screen saves the room every second, and once in a while that can wipe
  // an answer that arrives at the same moment. If ours has gone missing, send it again until it is saved.
  useEffect(() => {
    const sent = sentRef.current;
    if (!db || !(isBoss(room) || isPicture(room?.currentQ)) || room.phase !== "question" || myAnswer === null || !sent) return;
    if (sent.qIndex !== room.qIndex || room.answers?.[name]) return;
    let tries = 0;
    const t = setInterval(() => {
      if (++tries >= 8) clearInterval(t);
      set(ref(db, `rooms/${room.code}/answers/${name}`), sent.entry).catch(() => {});
    }, 1100 + Math.random() * 500);
    return () => clearInterval(t);
  }, [myAnswer, room?.phase, room?.qIndex, !!room?.answers?.[name]]);

  // Save only this student's avatar, never the whole room
  const chooseAvatar = (avatar) => {
    if (!room?.code) return;
    if (db) { set(ref(db, `rooms/${room.code}/players/${name}/avatar`), avatar).catch(() => {}); return; }
    const s = read();
    if (s?.players?.[name]) write({ ...s, players: { ...s.players, [name]: { ...s.players[name], avatar } } });
  };

  // Get this student's blob reactions ready before the first answer
  const myAvatar = room?.players?.[name]?.avatar;
  useEffect(() => { if (myAvatar && !isBoss(room)) preloadBlob(myAvatar); }, [myAvatar, room?.mode]);

  if (step === "join") return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1.5rem", maxWidth: 430, margin: "0 auto" }}>
      <button className="btn btn-sm btn-ghost mb-3" onClick={onBack} style={{ alignSelf: "flex-start", border: "none", opacity: 0.7 }}>← Back</button>
      <div className="sa-anim-pop" style={{ background: "var(--paper)", border: "1.5px solid var(--line)", borderRadius: 26, padding: "28px 26px", boxShadow: "6px 8px 0 var(--sun)", width: "100%" }}>
        <div style={{ fontSize: "2.3rem", lineHeight: 1, marginBottom: "0.6rem" }}>✋</div>
        <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "2.6rem", lineHeight: 1, margin: "0 0 0.5rem", letterSpacing: "-0.02em" }}>Jump in.</h2>
        <p style={{ color: "var(--ink-soft)", fontSize: "1rem", lineHeight: 1.5, marginBottom: "1.6rem" }}>Four-letter code, then your name.</p>

        <span className="label">Room Code</span>
        <div style={{ position: "relative", marginTop: "0.4rem", marginBottom: "1.3rem" }}>
          <input value={code} onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4))} maxLength={4} autoFocus autoCapitalize="characters"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, border: "none", cursor: "text", zIndex: 2, fontSize: 16 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.6rem", pointerEvents: "none" }}>
            {[0, 1, 2, 3].map(i => {
              const filled = !!code[i];
              const active = code.length === i;
              return (
                <div key={i} style={{ aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 14, border: `2.5px solid ${filled || active ? "var(--tomato)" : "var(--line)"}`, background: "var(--cream)", fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "2rem", color: "var(--ink)" }}>{code[i] || ""}</div>
              );
            })}
          </div>
        </div>

        <span className="label">Your Name</span>
        <input className="input" placeholder="e.g. Maria, Carlos, Ana…" value={name}
          onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && join()} style={{ border: "2px solid var(--line)", marginTop: "0.4rem" }} />
        {error && <p style={{ color: "var(--tomato)", marginTop: "0.6rem", fontSize: "0.85rem" }}>{error}</p>}
        <button className="btn btn-coral btn-full mt-3" onClick={join} disabled={joining} style={{ fontSize: "1.05rem", padding: "1rem", marginTop: "1.3rem" }}>
          {joining ? "Joining…" : "Let's go →"}
        </button>
      </div>
      <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: "1.4rem", textAlign: "center" }}>No app, no signup. Just your browser.</p>
    </div>
  );

  if (step === "waiting") {
    const myTeam = room?.players?.[name]?.team ? TEAMS.find(t => t.id === room.players[name].team) : null;
    const others = Object.entries(room?.players || {}).filter(([n, p]) => n !== name && p.team === myTeam?.id).length;
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem", gap: "1.1rem" }}>
        {isBoss(room) ? <MyAvatar room={room} name={name} /> : <SABlob players={room?.players} name={name} mood="celebrating" size={130} color={myTeam?.color} />}
        <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: "2.2rem", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.01em", margin: 0 }}>{room?.games > 0 ? `Ready for the next one, ${name}?` : `You're in, ${name}!`}</h2>
        <p style={{ color: "var(--ink-soft)", fontSize: "1rem", lineHeight: 1.5, maxWidth: 300 }}>{room?.games > 0 ? "Stay here. Your teacher is choosing the next game." : "Waiting for your teacher to start the game."}</p>
        <ChooseAvatar room={room} name={name} onPick={chooseAvatar} />
        {room?.code && (
          <div style={{ marginTop: "0.6rem", background: "var(--sun)", color: "var(--on-light)", fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "1.5rem", padding: "0.8rem 2.2rem", borderRadius: 16, letterSpacing: "0.04em" }}>Room · {room.code}</div>
        )}
        {myTeam && (
          <div style={{ marginTop: "0.5rem", display: "inline-flex", alignItems: "center", gap: "0.5rem", color: myTeam.color, fontWeight: 700, fontSize: "0.95rem" }}>
            <SAIcon name={myTeam.icon} size={18} color={myTeam.color} /> Team {myTeam.name}{others > 0 ? ` · ${others} other${others > 1 ? "s" : ""}` : ""}
          </div>
        )}
      </div>
    );
  }

  const q = room?.currentQ;
  const phase = room?.phase;
  const myData = room?.players?.[name] || {};
  const myScore = myData.score || 0;
  const myTeam = myData.team ? TEAMS.find(t => t.id === myData.team) : null;
  const wasCorrect = q && myAnswer !== null ? checkAnswer(myAnswer, q) : false;
  const boss = isBoss(room) && !q?._warmup; // warm-up questions are the same in every mode
  const teamScores = getTeamScores(room || {});
  const sorted = Object.entries(room?.players || {}).sort((a, b) => (b[1].score || 0) - (a[1].score || 0));
  const myPos = sorted.findIndex(([n]) => n === name);

  return (
    <div style={{ minHeight: "100vh", maxWidth: 460, margin: "0 auto", padding: "1.2rem", display: "flex", flexDirection: "column" }}>
      {/* Header — hidden on leaderboard/end (those stand alone) */}
      {!["leaderboard", "end", "intro", "boss"].includes(phase) && (
      <div className="flex justify-between items-center" style={{ gap: "0.6rem", marginBottom: "0.8rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
          {boss ? <MiniAvatar room={room} name={name} /> : <SABlob players={room?.players} name={name} mood={myAnswer === null ? "thinking" : "excited"} size={52} color={myTeam?.color} />}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: "1.15rem", lineHeight: 1.05, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
            {myTeam && <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: myTeam.color, fontWeight: 700 }}><SAIcon name={myTeam.icon} size={13} color={myTeam.color} />{myTeam.name}</div>}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexShrink: 0 }}>
          <button onClick={() => { const n = !bigText; setBigText(n); writeFont(n); }} title="Tap to change text size"
            style={{ background: "var(--cobalt)", border: "none", borderRadius: 12, color: "var(--on-light)", fontWeight: 900, padding: "0.45rem 0.75rem", cursor: "pointer", lineHeight: 1, display: "flex", alignItems: "center", gap: 3, boxShadow: "0 0 0 3px rgba(91,139,255,0.3)" }}>
            <span style={{ fontFamily: "'Fraunces',serif", fontSize: "0.85rem" }}>A</span>
            <span style={{ fontFamily: "'Fraunces',serif", fontSize: "1.25rem" }}>A</span>
            <span style={{ fontSize: "1rem", fontWeight: 900, marginLeft: 1 }}>{bigText ? "−" : "+"}</span>
          </button>
          <div style={{ background: "var(--sun)", color: "var(--on-light)", borderRadius: 12, padding: "0.4rem 0.9rem", textAlign: "right", lineHeight: 1 }}>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.55rem", letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.7, marginBottom: "0.15rem" }}>{boss ? "Damage" : "Score"}</div>
            <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "1.35rem" }}><SARollingNumber value={myScore} /></div>
          </div>
        </div>
      </div>
      )}

      {phase === "intro" ? (
        <PhoneIntro room={room} name={name} onPick={chooseAvatar} />
      ) : phase === "boss" ? (
        <PhoneBossRound room={room} name={name} />
      ) : phase === "end" && isBoss(room) ? (
        <><PhoneBossEnd room={room} name={name} />{room.bossShown && <div style={{ marginTop: "1.2rem" }}><StayHere /></div>}{isPicture(room.questions?.[0]) && <div style={{ marginTop: "1.4rem" }}>
          <StudySheetButton level={room.questions[0].level} missed={(myData.wrong || []).map(i => room.questions[i])} />
          <PictureReview questions={room.questions} missed={(myData.wrong || []).map(i => room.questions[i])} />
        </div>}</>
      ) : phase === "leaderboard" || phase === "end" ? (
        <StudentLeaderboard room={room} name={name} showReview={showReview} setShowReview={setShowReview} />
      ) : phase === "warmup_done" ? (
        <div style={{ position: "fixed", inset: 0, background: "var(--leaf)", color: "var(--on-light)", zIndex: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem", gap: "0.9rem" }}>
          <div className="sa-anim-pop"><SAIcon name="sparkle" size={54} color="var(--on-light)" /></div>
          <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontStyle: "italic", fontSize: "2.4rem", lineHeight: 1 }}>Get ready!</h2>
          <p style={{ color: "var(--on-light)", opacity: 0.8, fontSize: "1.05rem" }}>The main game is about to start.</p>
          <div className="dots mt-2"><span /><span /><span /></div>
        </div>
      ) : phase === "question" && q ? (
        <div style={{ zoom: bigText ? 1.3 : 1, flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          {boss ? <PhoneBattleBar room={room} /> : (() => {
            const total = getTimeLimit(q);
            const isSong = q.type === "song_words";
            const urgent = !isSong && room.timeLeft <= 5 && !room.paused;
            const typeLabel = isPicture(q) ? pictureLabel(q.type) : q.type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
            const mult = (myData.streak || 0) >= 1 ? (myData.streak || 0) >= 2 ? 2 : 1 : 0;
            return (
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", background: "var(--paper)", border: "1.5px solid var(--line)", borderRadius: 14, padding: "0.5rem", marginBottom: "1rem" }}>
                <div style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 12, background: urgent ? "var(--tomato)" : "var(--sun)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "1.5rem", color: "var(--on-light)" }}>{isSong ? "🎵" : room.paused ? "‖" : room.timeLeft}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: "1rem", lineHeight: 1.1 }}>Question {room.qIndex + 1} of {room.questions.length}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{typeLabel}</div>
                </div>
                {mult > 1 && (
                  <div style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, border: "1.5px solid var(--sun)", borderRadius: 999, padding: "0.35rem 0.7rem 0.35rem 0.5rem" }}>
                    <span style={{ width: 16, height: 16, borderRadius: "50%", background: "var(--tomato)", display: "inline-block" }} />
                    <span style={{ color: "var(--sun)", fontWeight: 800, fontSize: "0.9rem" }}>×{mult}</span>
                  </div>
                )}
              </div>
            );
          })()}
          <StudentAnswer q={q} myAnswer={myAnswer} onAnswer={submitAnswer}
            rearranged={rearranged} setRearranged={setRearranged}
            usedIdx={usedIdx} setUsedIdx={setUsedIdx}
            storyOrder={storyOrder} setStoryOrder={setStoryOrder}
            matchState={matchState} setMatchState={setMatchState}
            guessed={guessed} setGuessed={setGuessed}
            locked={boss && !bet}
            betPanel={boss ? <BetPanel room={room} player={myData} bet={bet} answered={myAnswer !== null} onBet={v => { if (myAnswer === null && cardsLeft(room, myData, v) > 0) setBet(v); }} /> : null}
            room={room} />
        </div>
      ) : null}

      {/* Reveal — full coral takeover */}
      {phase === "reveal" && (() => {
        const answered = myAnswer !== null;
        const streak = myData.streak || 0;
        const isSong = q?.type === "song_words";
        const tally = isSong ? songTally(q, myAnswer) : null;
        const win = isSong ? tally.points > 0 : answered && wasCorrect;
        const bg = win ? "var(--leaf)" : "var(--tomato)";
        const fg = win ? "var(--on-light)" : "var(--ink)";
        const accent = win ? "var(--leaf)" : "var(--tomato)";
        const headline = isSong ? (wasCorrect ? "Perfect!" : tally.points > 0 ? "Nice listening!" : "Keep listening!")
          : !answered ? "Time's up!" : wasCorrect ? "Correct!" : "Missed!";
        const gained = wasCorrect && isPicture(q) ? 1000 + (streak >= 1 ? 250 : 0) + speedBonus(q, room.answers?.[name]?.left) : 0;
        const sub = boss ? phoneHit(room, name, win, answered) : isSong ? `+${tally.points} points · ${tally.real} of ${tally.totalReal} real words, ${tally.fake} fake`
          : !answered ? "No answer this round." : gained ? `+${gained.toLocaleString()} points` : wasCorrect ? `+${(streak >= 2 ? 1250 : 1000).toLocaleString()} points${streak >= 2 ? " · on a streak!" : ""}` : "Streak ended.";
        const ansText = q ? (
          q.type === "word_match" ? "Match all pairs correctly"
            : q.type === "error_spotter" ? correctedSentence(q)
                : q.type === "stress_battle" ? `${q.word} — ${q.answer}`
                  : q.type === "hangman" ? q.word
                    : q.type === "rearrange" ? rearrangeAnswer(q)
                      : q.type === "song_words" ? songSections(q).map(s => `${s.verse}: ${(s.real || []).join(" · ")}`).join("  /  ")
                        : q.answer
        ) : "";
        return (
          <div style={{ position: "fixed", inset: 0, background: bg, zIndex: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "safe center", padding: "2rem 1.4rem", overflowY: "auto", textAlign: "center", gap: "0.5rem" }}>
            {boss ? <div className={win ? "sa-anim-pop" : "sa-anim-float"}><SAIcon name={win ? "sparkle" : "hourglass"} size={54} color={fg} /></div>
              : <div className="sa-anim-pop" style={{ background: "#fff5df", borderRadius: "50%", padding: 14, flexShrink: 0 }}><SABlob players={room?.players} name={name} mood={win ? "celebrating" : answered ? "disappointed" : "confused"} size={112} /></div>}
            <h1 className="sa-anim-pop" style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontStyle: "italic", fontSize: "3rem", color: fg, lineHeight: 1, margin: "0.4rem 0 0.2rem" }}>{headline}</h1>
            <p style={{ color: fg, opacity: 0.85, fontSize: "1.05rem", fontWeight: 600, marginBottom: "1.4rem" }}>{sub}</p>
            {q && (
              <div style={{ width: "100%", maxWidth: 340 }}>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.7rem", letterSpacing: "0.18em", color: "rgba(15,18,38,0.6)", marginBottom: "0.6rem" }}>CORRECT ANSWER</div>
                <div style={{ background: "var(--cream)", borderRadius: 16, padding: "1.3rem 1.2rem", boxShadow: "0 0 0 3px rgba(253,243,221,0.35)" }}>
                  {isPicture(q) ? (
                    <div><PictureStyle />
                      <div style={{ height: 150 }}><CloseUp q={q} alt={q.answer} /></div>
                      <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "1.7rem", color: "var(--sun)", lineHeight: 1.2, margin: "0.5rem 0 0.2rem" }}>{fullName(q)}</div>
                      <p style={{ fontSize: "1rem", lineHeight: 1.4 }}>{q.def}</p>
                    </div>
                  ) : isSong ? (
                    // each section: green = heard it, grey = missed it, red crossed out = tapped a fake
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", textAlign: "left", maxHeight: "42vh", overflowY: "auto" }}>
                      {songSections(q).map((sec, si) => {
                        const mine = new Set(Array.isArray(myAnswer) ? myAnswer : []);
                        const fakesTapped = (sec.fake || []).filter(w => mine.has(songTapKey(si, w)));
                        return (
                          <div key={si}>
                            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "0.35rem" }}>🎵 {sec.verse}</div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                              {(sec.real || []).map(w => mine.has(songTapKey(si, w))
                                ? <span key={"r" + w} style={{ padding: "0.2rem 0.6rem", borderRadius: 8, background: "var(--leaf)", color: "var(--on-light)", fontWeight: 800, fontSize: "0.9rem" }}>✓ {w}</span>
                                : <span key={"r" + w} style={{ padding: "0.2rem 0.6rem", borderRadius: 8, border: "1.5px solid var(--line)", color: "var(--muted)", fontWeight: 600, fontSize: "0.9rem" }}>{w}</span>)}
                              {fakesTapped.map(w => <span key={"f" + w} style={{ padding: "0.2rem 0.6rem", borderRadius: 8, border: "1.5px solid var(--tomato)", color: "var(--tomato)", textDecoration: "line-through", fontWeight: 700, fontSize: "0.9rem" }}>{w}</span>)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : q.type === "word_match" && Array.isArray(q.pairs) ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", textAlign: "left" }}>
                      {q.pairs.slice(0, 2).map((p, i) => (
                        <div key={i} style={{ fontSize: "0.95rem", lineHeight: 1.3 }}>
                          <span style={{ fontWeight: 800, color: accent }}>{p.word}</span>
                          <span style={{ color: "var(--ink-soft)" }}> — {p.meaning}</span>
                        </div>
                      ))}
                    </div>
                  ) : q.type === "story_builder" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", textAlign: "left", fontSize: "0.95rem", lineHeight: 1.35, color: "var(--ink)" }}>
                      {storyInOrder(q).map((s, i) => <div key={i}>{s}</div>)}
                    </div>
                  ) : q.type === "stress_battle" ? (() => {
                    const n = Array.isArray(q.syllables) ? q.syllables.length : (q.syllables || 2);
                    const st = q.stressed || 1;
                    return (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.8rem" }}>
                        <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: "1.7rem", letterSpacing: "0.04em", color: "var(--sun)" }}>{Array.isArray(q.parts) ? stressBreakdown(q.parts, st) : q.word}</div>
                        <StressDots syllables={n} stressAt={st} size="lg" />
                        <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--ink-soft)" }}>stress on {ordinal(st)} syllable</div>
                      </div>
                    );
                  })() : (
                    <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontStyle: "italic", fontSize: "1.5rem", color: accent, lineHeight: 1.25 }}>{ansText}</div>
                  )}
                </div>
                {q.explanation && q.type !== "hangman" && <p style={{ color: fg, opacity: 0.85, fontSize: "1.02rem", lineHeight: 1.5, marginTop: "1rem" }}>{q.explanation}</p>}
              </div>
            )}
            <div style={{ marginTop: "1.6rem", background: "var(--cream)", borderRadius: 16, padding: "0.9rem 2rem", minWidth: 200, boxShadow: "0 0 0 3px rgba(253,243,221,0.35)" }}>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", letterSpacing: "0.14em", color: accent, textTransform: "uppercase", marginBottom: "0.15rem" }}>{boss ? "Your damage" : "Your score"}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "2.4rem", color: accent, lineHeight: 1 }}>{(isSong ? myScore + tally.points : boss && win ? myScore + hitFor(room, name) : myScore + (boss ? 0 : gained)).toLocaleString()}</div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
