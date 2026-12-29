import { useState, useEffect } from "react";
import { SAIcon, SABlob, SAStreakMeter, SAConfetti } from "./ui.jsx";
import { SoloIntro, SoloBattle, SoloBossEnd, newBattle, battleResults, battleStreak } from "./SoloBoss.jsx";
import { StudyNext, adviceText } from "./Study.jsx";
import { ChooseAvatar } from "./Boss.jsx";
import { goblinHead, pickAvatar, preloadBlob } from "../lib/bossArt.js";
import { studyAdvice } from "../lib/skills.js";
import { StudentAnswer } from "./StudentAnswer.jsx";
import { QUESTION_BANK } from "../data/questions.js";
import { checkAnswer, reviewPrompt, reviewAnswer, rearrangeAnswer, storyInOrder, correctedSentence, typesForMode, stressBreakdown, ordinal, shuffle, themeFor, hasQuestionsFor } from "../lib/utils.js";
import { readFaves, writeFaves, readSoloBest, writeSoloBest, readAvatar, writeAvatar } from "../lib/storage.js";

export default function SoloView({ onBack }) {
  const [phase, setPhase]           = useState("setup");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [gameType, setGameType]     = useState("mixed");
  const [qCount, setQCount]         = useState(10);
  const [questions, setQuestions]   = useState([]);
  const [qIndex, setQIndex]         = useState(0);
  const [myAnswer, setMyAnswer]     = useState(null);
  const [results, setResults]       = useState([]);
  const [streak, setStreak]         = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  // One avatar, remembered on this device: a blob in the Quiz, its fantasy partner in Boss Battle
  const [avatar, setAvatar]         = useState(() => { const a = readAvatar() || pickAvatar({}, String(Math.random())); writeAvatar(a); return a; });
  const [choosing, setChoosing]     = useState(false);
  const me = { You: { avatar } };
  useEffect(() => preloadBlob(avatar), [avatar]);
  const [playBoss, setPlayBoss]     = useState(false);  // Quiz or Boss Battle
  const [battle, setBattle]         = useState(null);   // the Boss Battle being played, or null for a quiz
  const [faves, setFaves]           = useState(() => readFaves());
  const [topicFilter, setTopicFilter] = useState("all");
  const [soloBest, setSoloBest]     = useState(null); // {prevPct, prevStreak, best, newPct, newStreak, firstTime}

  // On finishing a solo run, compare against the stored per-topic best, then save the new best.
  useEffect(() => {
    if (phase !== "done" || !selectedTopic || !results.length) { setSoloBest(null); return; }
    const curPct = Math.round(100 * results.filter(r => r.correct).length / results.length);
    const all = readSoloBest();
    const prev = all[selectedTopic] || { pct: 0, streak: 0 };
    const best = { pct: Math.max(prev.pct || 0, curPct), streak: Math.max(prev.streak || 0, bestStreak) };
    setSoloBest({ prevPct: prev.pct || 0, prevStreak: prev.streak || 0, best, newPct: curPct > (prev.pct || 0), newStreak: bestStreak > (prev.streak || 0), firstTime: !all[selectedTopic] });
    writeSoloBest({ ...all, [selectedTopic]: best });
  }, [phase, selectedTopic]);

  const [rearranged, setRearranged]   = useState([]);
  const [usedIdx, setUsedIdx]         = useState([]);
  const [storyOrder, setStoryOrder]   = useState([]);
  const [matchState, setMatchState]   = useState({ sel:null, matched:{} });
  const [guessed, setGuessed]         = useState([]);

  const q = questions[qIndex] || null;
  const topicName = QUESTION_BANK[selectedTopic]?.label || (gameType === "stress_battle" ? QUESTION_BANK.stress_battle.label : "");

  const resetAnswer = () => {
    setMyAnswer(null);
    setRearranged([]); setUsedIdx([]); setStoryOrder([]); setMatchState({sel:null,matched:{}}); setGuessed([]);
  };

  useEffect(() => {
    if (phase !== "question" || !q) return;
    resetAnswer();
  }, [qIndex, phase]);

  const handleAnswer = (ans) => {
    if (myAnswer !== null) return;
    setMyAnswer(ans);
    setPhase("reveal");
  };

  const handleNext = () => {
    const correct = checkAnswer(myAnswer, q);
    const newStreak = correct ? streak + 1 : 0;
    setStreak(newStreak);
    setBestStreak(prev => Math.max(prev, newStreak));
    setResults(prev => [...prev, { correct, q }]);
    if (qIndex + 1 >= questions.length) {
      setPhase("done");
    } else {
      setQIndex(i => i + 1);
      setPhase("question");
    }
  };

  const loadQuestions = () => {
    const stress = gameType === "stress_battle";
    if (!selectedTopic && !stress) return;
    const bank = selectedTopic ? QUESTION_BANK[selectedTopic].questions : [];
    // Stress Battle draws from the full dedicated word bank — no topic needed
    const pool = stress
      ? QUESTION_BANK.stress_battle.questions
      : gameType === "mixed" ? bank : bank.filter(q => typesForMode(gameType).includes(q.type));
    if (!pool.length) return;
    const picked = shuffle(pool).slice(0, Math.min(qCount, pool.length));
    setQuestions(picked);
    setBattle(playBoss ? newBattle(picked, topicName) : null);
    resetAnswer();
    setQIndex(0);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setPhase(selectedTopic && QUESTION_BANK[selectedTopic]?.intro ? "intro" : playBoss ? "bossintro" : "question");
  };

  const retryMissed = () => {
    const missed = results.filter(r => !r.correct).map(r => r.q);
    if (!missed.length) return;
    const shuffled = shuffle(missed);
    setQuestions(shuffled);
    if (battle) setBattle(newBattle(shuffled, topicName));
    resetAnswer();
    setQIndex(0);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setPhase("question");
  };

  const toggleFave = (key) => {
    const next = faves.includes(key) ? faves.filter(k => k !== key) : [...faves, key];
    setFaves(next);
    writeFaves(next);
  };

  const restart = () => { setPhase("setup"); setAvatar(a => readAvatar() || a); setBattle(null); setQuestions([]); setQIndex(0); setResults([]); setStreak(0); setBestStreak(0); };

  const noStressBattle = new Set(["verb_tenses","present_perfect"]);
  const cleanLabel = (l) => l.replace(/^[^\w]+\s*/, "");
  const DOTS = ["var(--tomato)", "var(--cobalt)", "var(--leaf)", "var(--plum)", "var(--sun)", "var(--aqua)"];

  // ── SETUP ──────────────────────────────────────────────────────────────────
  if (phase === "setup") {
    const stressMode = gameType === "stress_battle";
    return (
      <>
      <div className="sa-ambient" aria-hidden="true">
        <div className="sa-ambient-blob" style={{width:340,height:340,left:"-6%",top:"6%",background:"var(--sun)"}}/>
        <div className="sa-ambient-blob" style={{width:300,height:300,right:"-5%",top:"0%",background:"var(--tomato)",animationDelay:"-6s"}}/>
        <div className="sa-ambient-blob" style={{width:380,height:380,right:"4%",bottom:"-10%",background:"var(--cobalt)",animationDelay:"-11s"}}/>
        <div className="sa-ambient-blob" style={{width:280,height:280,left:"8%",bottom:"-8%",background:"var(--aqua)",animationDelay:"-16s"}}/>
        <div className="sa-ambient-blob" style={{width:220,height:220,left:"42%",top:"34%",background:"var(--plum)",animationDelay:"-3s"}}/>
      </div>
      <div style={{position:"relative",zIndex:1,minHeight:"100vh",maxWidth:1040,margin:"0 auto",padding:"clamp(1.2rem,3vw,2rem)"}}>
        <button className="btn btn-ghost btn-sm mb-3" onClick={onBack}>← Back</button>
        <h2 style={{fontFamily:"'Fraunces',serif",fontWeight:900,fontStyle:"italic",fontSize:"clamp(1.7rem,5vw,2.6rem)",lineHeight:1.1,marginBottom:"0.5rem",color:"var(--sun)"}}>Practise on your own — no teacher needed!</h2>
        <p style={{color:"var(--ink-soft)",fontSize:"clamp(1rem,1.5vw,1.15rem)",marginBottom:"1.6rem"}}>Pick a topic, question type and number of questions.</p>

        <div className="solo-grid">
        <div>
        <button onClick={() => setGameType(stressMode ? "mixed" : "stress_battle")}
          style={{display:"flex",alignItems:"center",gap:"0.7rem",width:"100%",padding:"0.7rem 0.9rem",borderRadius:12,marginBottom:"0.8rem",border:`2px solid ${stressMode?"var(--cobalt)":"var(--line)"}`,background:stressMode?"rgba(91,139,255,0.12)":"var(--paper)",cursor:"pointer",textAlign:"left"}}>
          <span style={{fontSize:"1.2rem"}}>⚡</span>
          <span style={{flex:1}}>
            <span style={{display:"block",fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:"1rem",color:stressMode?"var(--cobalt)":"var(--ink)"}}>Stress Battle</span>
            <span style={{fontSize:"0.75rem",color:"var(--muted)"}}>Word-stress mode · dedicated word bank</span>
          </span>
          {stressMode && <span style={{color:"var(--cobalt)",fontWeight:800}}>✓</span>}
        </button>
        {stressMode ? (
          <div style={{padding:"1rem",borderRadius:12,border:"1px solid rgba(91,139,255,0.3)",background:"rgba(91,139,255,0.07)",fontSize:"0.88rem",color:"var(--cobalt)",lineHeight:1.5}}>Stress Battle uses its own word bank — no topic needed. Tap it again to choose a topic instead.</div>
        ) : (<>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"0.4rem"}}>
          <div style={{fontSize:"0.8rem",color:"var(--ink-soft)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>Or choose a topic</div>
          <div className="flex gap-1">
            <button className={`btn btn-sm ${topicFilter==="all"?"btn-teal":"btn-ghost"}`} style={{fontSize:"0.72rem",padding:"0.18rem 0.55rem"}} onClick={() => setTopicFilter("all")}>All</button>
            <button className={`btn btn-sm ${topicFilter==="saved"?"btn-gold":"btn-ghost"}`} style={{fontSize:"0.72rem",padding:"0.18rem 0.55rem"}} onClick={() => setTopicFilter("saved")}>★ Saved{faves.length>0?` (${faves.length})`:""}</button>
          </div>
        </div>
        {topicFilter==="saved" && faves.length===0 && (
          <p style={{fontSize:"0.78rem",color:"var(--muted)",marginBottom:"0.6rem"}}>No saved topics yet — tap ★ on any topic to save it.</p>
        )}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:"0.5rem",maxHeight:"min(58vh,520px)",overflowY:"auto",padding:"0.5rem",border:"1px solid var(--line)",borderRadius:10}}>
          {(() => {
            // Grammar-practice topics get their own labelled group, above the vocabulary themes.
            const GRAMMAR_KEYS = new Set(["verb_tenses", "present_perfect", "past_continuous"]);
            const entries = Object.entries(QUESTION_BANK).filter(([k, t]) => k !== "stress_battle" && !t.song && (topicFilter==="all" || faves.includes(k))).sort((a,b) => cleanLabel(a[1].label).localeCompare(cleanLabel(b[1].label)));
            const WRITING_KEYS = new Set(["emails", "reports", "paragraphs", "paraphrasing", "topic_sentences"]);
            const gram = entries.filter(([k]) => GRAMMAR_KEYS.has(k));
            const writing = entries.filter(([k]) => WRITING_KEYS.has(k));
            const rest = entries.filter(([k]) => !GRAMMAR_KEYS.has(k) && !WRITING_KEYS.has(k));
            const hdr = (t) => <div key={"hdr-"+t} style={{gridColumn:"1 / -1",fontSize:"0.72rem",color:"var(--muted)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,margin:"0.15rem 0 0"}}>{t}</div>;
            const item = ([key,{label}]) => {
              const sel = selectedTopic === key;
              const th = themeFor(key);
              return (
                <div key={key} style={{position:"relative",display:"flex"}}>
                  <button
                    className={"solo-topic"+(sel?" sel":"")}
                    style={{"--acc":th.accent}}
                    onClick={() => { setSelectedTopic(key); if (!hasQuestionsFor(QUESTION_BANK[key].questions, gameType)) setGameType("mixed"); }}>
                    <span className="solo-topic-ico">{th.emoji}</span>
                    <span style={{flex:1}}>{cleanLabel(label)}</span></button>
                  <button onClick={(e) => { e.stopPropagation(); toggleFave(key); }} title={faves.includes(key)?"Remove from saved":"Save topic"} style={{position:"absolute",right:"0.3rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"0.85rem",color:faves.includes(key)?"var(--sun)":"var(--muted)",padding:"0.1rem",lineHeight:1}}>{faves.includes(key)?"★":"☆"}</button>
                </div>
              );
            };
            return <>
              {gram.length > 0 && hdr("Grammar")}
              {gram.map(item)}
              {writing.length > 0 && hdr("Writing")}
              {writing.map(item)}
              {rest.length > 0 && hdr("Topics")}
              {rest.map(item)}
            </>;
          })()}
        </div>
        </>)}
        </div>
        <div>
        {!stressMode && <>
        <div style={{fontSize:"0.8rem",color:"var(--ink-soft)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,marginBottom:"0.4rem"}}>Question type</div>
        <div className="flex wrap gap-1" style={{marginBottom:"1.2rem"}}>
          {[["mixed","Mixed","var(--sun)"],["multiple_choice","Multiple Choice","var(--tomato)"],["true_false","True / False","var(--leaf)"],["error_spotter","Find the Mistake","var(--cobalt)"],["rearrange","Word Order","var(--plum)"],["story_builder","Story Builder","var(--aqua)"],["word_match","Word Match","var(--sun)"],["odd_one_out","Odd One Out","var(--tomato)"],["hangman","Hangman","var(--cobalt)"]].map(([v,l,acc]) => (
            (() => {
              // fade out question types the chosen topic has no questions for
              const off = !!selectedTopic && !hasQuestionsFor(QUESTION_BANK[selectedTopic].questions, v);
              return <button key={v} className={"qchip"+(gameType===v?" sel":"")} disabled={off} style={{"--acc":acc, opacity: off ? 0.3 : 1, cursor: off ? "not-allowed" : "pointer"}} onClick={() => setGameType(v)}><span className="qchip-dot"/>{l}</button>;
            })()
          ))}
        </div>
        </>}

        <div style={{fontSize:"0.8rem",color:"var(--ink-soft)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,marginBottom:"0.4rem"}}>Number of questions</div>
        <div className="flex gap-1 mb-1">
          {[5,8,10,12,15].map(n => (
            <button key={n} className={"qpill"+(qCount===n?" sel":"")} onClick={() => setQCount(n)}>{n}</button>
          ))}
        </div>
        {(selectedTopic || stressMode) && (() => {
          const bank = selectedTopic ? QUESTION_BANK[selectedTopic].questions : [];
          const available = stressMode
            ? QUESTION_BANK.stress_battle.questions.length
            : gameType === "mixed" ? bank.length : bank.filter(q => q.type === gameType).length;
          const actual = Math.min(qCount, available);
          return available < qCount
            ? <p style={{fontSize:"0.78rem",color:"var(--sun)",marginBottom:"1rem",marginTop:"0.3rem"}}>Only {available} question{available!==1?"s":""} available — you'll get {actual}.</p>
            : <p style={{fontSize:"0.75rem",color:"var(--muted)",marginBottom:"1rem",marginTop:"0.3rem"}}>{actual} questions ready</p>;
        })()}
        {!selectedTopic && !stressMode && <div style={{marginBottom:"1rem"}}/>}
        <div style={{fontSize:"0.8rem",color:"var(--ink-soft)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,marginBottom:"0.4rem"}}>How do you want to play?</div>
        <div className="flex gap-1" style={{marginBottom:"1.2rem"}}>
          {[[false,"Quiz","Answer and learn"],[true,"Boss Battle","Bet and beat the goblin"]].map(([v,l,d]) => (
            <button key={l} aria-pressed={playBoss===v} onClick={() => setPlayBoss(v)} style={{flex:1,padding:"0.75rem 0.6rem",borderRadius:12,cursor:"pointer",textAlign:"center",border:`2px solid ${playBoss===v?"#ff3d8f":"var(--line)"}`,background:playBoss===v?"rgba(255,61,143,0.16)":"var(--paper)",color:"var(--ink)"}}>
              <span style={{display:"block",fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:"1.05rem"}}>{v && <img src={goblinHead("idle")} alt="" style={{height:30,verticalAlign:"-8px",marginRight:6}}/>}{l}</span>
              <span style={{fontSize:"0.85rem",color:"var(--ink-soft)"}}>{d}</span>
            </button>
          ))}
        </div>
        {!playBoss && (
          <div style={{marginBottom:"1.2rem",display:"flex",flexDirection:"column",alignItems:"center",gap:"0.8rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.9rem"}}>
              <SABlob players={me} name="You" mood="excited" size={72} />
              <button className="btn btn-ghost btn-sm" aria-expanded={choosing} onClick={() => setChoosing(v => !v)}>{choosing ? "Done" : "Change my avatar"}</button>
            </div>
            {choosing && <ChooseAvatar room={{ players: me }} name="You" onPick={a => { writeAvatar(a); setAvatar(a); }} />}
          </div>
        )}
        <button className="btn btn-teal btn-full" disabled={!selectedTopic && !stressMode} onClick={loadQuestions}>{playBoss ? "Fight the goblin →" : "Start Practising →"}</button>
        </div>
        </div>
      </div>
      </>
    );
  }

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (phase === "intro") {
    const intro = QUESTION_BANK[selectedTopic]?.intro;
    return (
      <div style={{minHeight:"100vh",maxWidth:520,margin:"0 auto",padding:"1.5rem"}}>
        <button className="btn btn-ghost btn-sm mb-3" onClick={() => setPhase("setup")}>← Back</button>
        <h2 style={{fontFamily:"'Fraunces',serif",fontWeight:900,fontStyle:"italic",fontSize:"1.3rem",marginBottom:"0.2rem"}}>Before you start.</h2>
        <p style={{color:"var(--muted)",fontSize:"0.82rem",marginBottom:"1rem"}}>A quick grammar reminder for this topic.</p>
        {intro?.sections?.map((s, i) => (
          <div key={i} className="card mb-3">
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.74rem",color:"var(--sun)",marginBottom:"0.45rem",letterSpacing:"0.06em",textTransform:"uppercase"}}>{s.heading}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.87rem",color:"var(--aqua)",padding:"0.35rem 0.6rem",background:"rgba(66,218,195,0.08)",borderRadius:4,marginBottom:"0.6rem"}}>{s.form}</div>
            <div style={{marginBottom:"0.5rem"}}>
              {s.examples.map((ex, j) => (
                <p key={j} style={{fontSize:"0.85rem",marginBottom:"0.15rem",opacity:0.82,fontStyle:"italic"}}>"{ex}"</p>
              ))}
            </div>
            <p style={{fontSize:"0.79rem",opacity:0.55,lineHeight:1.55,marginTop:"0.3rem"}}>{s.use}</p>
          </div>
        ))}
        {intro?.tip && (
          <div className="card mb-4" style={{border:"1.5px solid rgba(255,206,71,0.35)",background:"rgba(255,206,71,0.06)"}}>
            <span style={{fontSize:"0.74rem",fontWeight:700,color:"var(--sun)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:"0.06em"}}>KEY DIFFERENCE</span>
            <p style={{fontSize:"0.83rem",marginTop:"0.3rem",lineHeight:1.55,color:"var(--ink-soft)"}}>{intro.tip}</p>
          </div>
        )}
        <button className="btn btn-teal btn-full" onClick={() => setPhase(battle ? "bossintro" : "question")}>{battle ? "Next: meet the goblin →" : "Start Practising →"}</button>
      </div>
    );
  }

  // ── BOSS BATTLE ────────────────────────────────────────────────────────────
  if (battle && phase === "bossintro") return <SoloIntro room={battle} setRoom={setBattle} onBack={restart} onStart={() => { window.scrollTo(0, 0); setPhase("question"); }} />;
  if (battle && phase === "question") return (
    <SoloBattle room={battle} setRoom={setBattle} onExit={restart} resetAnswer={resetAnswer}
      answerProps={{ rearranged, setRearranged, usedIdx, setUsedIdx, storyOrder, setStoryOrder, matchState, setMatchState, guessed, setGuessed }}
      onFinish={(room) => { setResults(battleResults(room)); setBestStreak(battleStreak(room)); setPhase("done"); }} />
  );
  if (battle && phase === "done") return (
    <SoloBossEnd room={battle} onAgain={() => { window.scrollTo(0, 0); loadQuestions(); }} onRetry={() => { window.scrollTo(0, 0); retryMissed(); }} onNewTopic={restart} onHome={onBack}
      best={soloBest && !soloBest.firstTime && (soloBest.newPct || soloBest.newStreak) ? <span className="bb-tag">New personal best on this topic!</span> : null} />
  );

  // ── DONE ───────────────────────────────────────────────────────────────────
  if (phase === "done") {
    const total   = results.length;
    const correct = results.filter(r => r.correct).length;
    const pct     = Math.round((correct / total) * 100);
    const gradeLabel = pct>=90?"Outstanding! 🌟":pct>=70?"Great job! 👏":pct>=50?"Nice work! 💪":"Keep going! 🚀";
    const gradeColor = pct>=70?"var(--leaf)":pct>=50?"var(--sun)":"var(--cobalt)";
    const cheer = pct>=90?"You've really mastered this one.":pct>=70?"You're getting stronger every round.":pct>=50?"Solid progress — keep it up!":"Every mistake is a step forward — try again and watch your score climb!";
    const topicLabel = QUESTION_BANK[selectedTopic]?.label || "Practice";
    const advice = studyAdvice({ questions: results.map(r => r.q), wrong: results.filter(r => !r.correct).map(r => r.q), topic: topicName });
    const summary = [`=== English Arena · Practice · ${topicLabel} · ${pct}% (${correct}/${total}) ===\n`]
      .concat(results.map((r, i) => [
        `Q${i+1}. ${reviewPrompt(r.q)}`,
        `Answer: ${reviewAnswer(r.q)}`,
        r.q.explanation ? `Note: ${r.q.explanation}` : null,
        `You got it: ${r.correct ? "✓ correct" : "✗ missed"}`,
        "",
      ].filter(Boolean).join("\n")), adviceText(advice)).join("\n");
    const downloadSummary = () => {
      try {
        const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `english-arena-${topicLabel.replace(/[^a-z0-9]+/gi, "-").toLowerCase().replace(/^-|-$/g, "")}.txt`;
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
      } catch {}
    };
    return (
      <div style={{minHeight:"100vh",maxWidth:520,margin:"0 auto",padding:"1.5rem"}}>
        <div className="card sa-anim-pop" style={{textAlign:"center",marginBottom:"1.2rem",border:"1.5px solid var(--line)",boxShadow:`4px 4px 0 ${gradeColor}`}}>
          <SABlob players={me} name="You" mood={pct>=70?"celebrating":pct>=50?"excited":"default"} size={120} />
          <div style={{fontFamily:"'Fraunces',serif",fontSize:"3rem",fontWeight:900,fontStyle:"italic",color:gradeColor,lineHeight:1,margin:"0.3rem 0"}}>{pct}%</div>
          <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontStyle:"italic",fontSize:"1.1rem",marginBottom:"0.2rem",color:"var(--ink)"}}>{gradeLabel}</div>
          <div style={{color:"var(--muted)",fontSize:"0.85rem"}}>{correct} / {total} correct · {QUESTION_BANK[selectedTopic]?.label}</div>
          <div style={{color:"var(--ink-soft)",fontSize:"0.92rem",lineHeight:1.5,marginTop:"0.7rem",maxWidth:"32ch",marginLeft:"auto",marginRight:"auto"}}>{cheer}</div>
          {bestStreak >= 2 && (
            <div style={{marginTop:"0.6rem",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
              <SAStreakMeter count={bestStreak} size="sm" />
              <span style={{fontSize:"0.8rem",color:"var(--sun)"}}>Best streak</span>
            </div>
          )}
        </div>

        {soloBest && (
          <div className="sa-anim-pop" style={{background:"var(--paper)",border:`1.5px solid ${(soloBest.newPct||soloBest.newStreak)?"var(--leaf)":"var(--line)"}`,borderRadius:16,padding:"0.9rem 1.1rem",marginBottom:"1.2rem",display:"flex",alignItems:"center",gap:"0.9rem"}}>
            <span style={{fontSize:"1.7rem",lineHeight:1}}>{(soloBest.newPct||soloBest.newStreak)?"🎉":"🏅"}</span>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:"1.02rem",color:"var(--ink)"}}>
                {soloBest.firstTime ? "First result saved!" : (soloBest.newPct||soloBest.newStreak) ? "New personal best!" : "Your best so far"}
              </div>
              <div style={{fontSize:"0.82rem",color:"var(--ink-soft)",marginTop:"0.15rem"}}>
                Best score <strong style={{color:"var(--leaf)"}}>{soloBest.best.pct}%</strong>
                {soloBest.best.streak>=2 && <> · Best streak <strong style={{color:"var(--sun)"}}>{soloBest.best.streak}</strong></>}
                {" · "}{QUESTION_BANK[selectedTopic]?.label}
              </div>
            </div>
          </div>
        )}

        <StudyNext style={{ marginBottom: "1.4rem" }}
          advice={advice} />

        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",marginBottom:"0.5rem",flexWrap:"wrap"}}>
          <div style={{fontSize:"0.8rem",color:"var(--ink-soft)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>Your questions & answers</div>
          <div className="flex gap-1">
            <button className="btn btn-sm btn-ghost" onClick={() => navigator.clipboard?.writeText(summary)}>📋 Copy</button>
            <button className="btn btn-sm btn-gold" style={{color:"var(--on-light)",borderColor:"var(--on-light)"}} onClick={downloadSummary}>⬇ Download</button>
          </div>
        </div>
        <div style={{marginBottom:"1.2rem"}}>
          {results.map((r, i) => (
            <div key={i} style={{display:"flex",gap:"0.6rem",alignItems:"flex-start",padding:"0.5rem 0",borderBottom:"1px solid var(--line)"}}>
              <div style={{width:20,height:20,borderRadius:"50%",background:r.correct?"rgba(122,220,90,0.2)":"rgba(255,92,66,0.2)",border:`1.5px solid ${r.correct?"var(--leaf)":"var(--tomato)"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:"0.1rem"}}>
                <SAIcon name={r.correct?"bolt":"skip"} size={10} color={r.correct?"var(--leaf)":"var(--tomato)"} />
              </div>
              <div>
                <div style={{fontSize:"0.83rem",color:"var(--ink-soft)",lineHeight:1.4}}>{reviewPrompt(r.q)}</div>
                <div style={{fontSize:"0.78rem",color:r.correct?"var(--aqua)":"var(--sun)",marginTop:"0.2rem"}}>✔ {reviewAnswer(r.q)}</div>
              </div>
            </div>
          ))}
        </div>

        {results.some(r => !r.correct) && (
          <button className="btn btn-full mb-2" style={{background:"rgba(255,92,66,0.1)",border:"1.5px solid var(--tomato)",color:"var(--tomato)"}} onClick={retryMissed}>
            Retry missed ({results.filter(r => !r.correct).length})
          </button>
        )}
        <div className="flex gap-2">
          <button className="btn btn-teal" style={{flex:1}} onClick={loadQuestions}>Try Again</button>
          <button className="btn btn-ghost" style={{flex:1}} onClick={restart}>New Topic</button>
        </div>
        <button className="btn btn-ghost btn-full mt-2" onClick={onBack}>← Home</button>
      </div>
    );
  }

  // ── QUESTION / REVEAL ──────────────────────────────────────────────────────
  if (!q) return null;
  const isCorrect = phase === "reveal" && checkAnswer(myAnswer, q);
  const pendingStreak = isCorrect ? streak + 1 : 0;
  const fakeRoom = { alone: true, qIndex, questions, phase: phase === "question" ? "question" : "reveal" };

  return (
    <div style={{minHeight:"100vh",maxWidth:860,margin:"0 auto",padding:"1.2rem 1.4rem",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",alignItems:"center",gap:"0.6rem",marginBottom:"1rem"}}>
        <button className="btn btn-ghost btn-sm" onClick={onBack} style={{padding:"0.3rem 0.7rem",fontSize:"0.75rem"}}>✕</button>
        <div style={{flex:1,height:5,background:"var(--line)",borderRadius:3}}>
          <div style={{height:"100%",borderRadius:3,background:"var(--aqua)",width:`${(qIndex/questions.length)*100}%`,transition:"width 0.4s"}}/>
        </div>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.72rem",color:"var(--muted)"}}>{qIndex+1}/{questions.length}</span>
        {phase === "question" && <SABlob players={me} name="You" mood="thinking" size={52} />}
      </div>

      <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"flex-start",paddingTop:"1.4rem",paddingBottom:"1.5rem"}}>
      {phase === "reveal" && (
        <div style={{position:"relative",overflow:"hidden"}}>
          <SAConfetti active={isCorrect} count={35} />
          <div className="sa-anim-pop" style={{padding:"1.8rem 1.5rem",marginBottom:"1.1rem",borderRadius:18,background:isCorrect?"rgba(122,220,90,0.12)":"rgba(255,92,66,0.12)",border:`2.5px solid ${isCorrect?"var(--leaf)":"var(--tomato)"}`,display:"flex",flexDirection:"column",alignItems:"center",gap:"0.9rem"}}>
            <SABlob players={me} name="You" mood={isCorrect?"celebrating":"disappointed"} size={104} />
            <div style={{fontFamily:"'Fraunces',serif",fontWeight:900,fontStyle:"italic",fontSize:"clamp(1.9rem,7vw,2.6rem)",lineHeight:1,color:isCorrect?"var(--leaf)":"var(--tomato)"}}>{isCorrect?"Correct!":"Not quite."}</div>
            {pendingStreak >= 2 && <SAStreakMeter count={pendingStreak} size="sm" />}
            {!isCorrect && q.type==="error_spotter" && <div style={{fontSize:"1.2rem",color:"var(--ink)",lineHeight:1.5,textAlign:"center"}}>✓ <strong style={{color:"var(--leaf)"}}>{correctedSentence(q)}</strong></div>}
            {q.type==="stress_battle" && <div style={{fontSize:"1.2rem",color:"var(--ink)",lineHeight:1.4,textAlign:"center"}}><strong style={{color:"var(--sun)",fontSize:"1.6rem"}}>{Array.isArray(q.parts) ? stressBreakdown(q.parts, q.stressed) : q.word}</strong><br/><span style={{color:"var(--muted)",fontSize:"0.95rem"}}>stress on {ordinal(q.stressed)} syllable</span></div>}
            {q.type==="hangman" && <div style={{fontSize:"1.2rem",color:"var(--ink)",textAlign:"center"}}>The word was <strong style={{color:"var(--sun)",fontSize:"1.5rem"}}>{q.word}</strong></div>}
            {q.type==="word_match" && Array.isArray(q.pairs) && <div style={{width:"100%",display:"flex",flexDirection:"column",gap:"0.4rem"}}>{q.pairs.slice(0,2).map((p,i)=>(<div key={i} style={{fontSize:"1rem",lineHeight:1.35,textAlign:"left"}}><strong style={{color:"var(--sun)"}}>{p.word}</strong> <span style={{color:"var(--ink-soft)"}}>— {p.meaning}</span></div>))}</div>}
            {!isCorrect && !["error_spotter","word_match","story_builder","stress_battle","hangman"].includes(q.type) && <div style={{fontSize:"1.2rem",color:"var(--ink)",lineHeight:1.4,textAlign:"center"}}>Answer: <strong style={{color:"var(--sun)",fontSize:"1.5rem"}}>{q.type==="rearrange" ? rearrangeAnswer(q) : q.answer}</strong></div>}
            {!isCorrect && q.type==="story_builder" && <div style={{fontSize:"1.1rem",color:"var(--ink)",textAlign:"left",lineHeight:1.45,maxWidth:640,margin:"0 auto"}}><div style={{textAlign:"center",marginBottom:"0.3rem"}}>Answer:</div>{storyInOrder(q).map((s,i) => <div key={i} style={{color:"var(--sun)",fontWeight:600}}>{s}</div>)}</div>}
            {q.explanation && q.type!=="hangman" && <div style={{fontSize:"1.05rem",color:"var(--ink-soft)",marginTop:"0.2rem",lineHeight:1.55,textAlign:"center",maxWidth:"36ch"}}>{q.explanation}</div>}
          </div>
        </div>
      )}

      <StudentAnswer q={q} myAnswer={myAnswer} onAnswer={handleAnswer}
        rearranged={rearranged} setRearranged={setRearranged}
        usedIdx={usedIdx} setUsedIdx={setUsedIdx}
        storyOrder={storyOrder} setStoryOrder={setStoryOrder}
        matchState={matchState} setMatchState={setMatchState}
        guessed={guessed} setGuessed={setGuessed}
        room={fakeRoom} />

      {phase === "reveal" && (
        <button className="btn btn-teal btn-full mt-3" onClick={handleNext}>
          {qIndex + 1 >= questions.length ? "See Results →" : "Next →"}
        </button>
      )}
      </div>
    </div>
  );
}
