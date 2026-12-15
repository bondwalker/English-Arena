import { useState, useEffect } from "react";
import { StressDots, WoodenTile, Waveform, RedInkUnderline, MatchConnector } from "./ui.jsx";
import { readFont, writeFont } from "../lib/storage.js";
import { OPT_COLORS, ordinal, shuffle, spotOptions, storyCardCount, songTiles, songSections, songTapKey, NO_MISTAKE } from "../lib/utils.js";

const OPT_LETTERS = ["A", "B", "C", "D"];

export function StudentAnswer({ q, myAnswer, onAnswer, rearranged, setRearranged, usedIdx, setUsedIdx, storyOrder, setStoryOrder, matchState, setMatchState, guessed, setGuessed, room }) {
  const answered = myAnswer !== null;
  const [bigText, setBigText] = useState(() => readFont());
  const toggleFont = () => { const n = !bigText; setBigText(n); writeFont(n); };

  const pairsKey = q.type === "word_match" ? (q.pairs || []).slice(0, 2).map(p => p.word).join("|") : "";
  const [shuffledMeanings, setShuffledMeanings] = useState([]);
  useEffect(() => {
    if (q.type === "word_match" && q.pairs) setShuffledMeanings(shuffle(q.pairs.slice(0, 2)));
  }, [pairsKey]);

  const [shuffledWords, setShuffledWords] = useState([]);
  useEffect(() => {
    if (q.type === "rearrange") {
      // Build the word bank from the answer itself so it never contains extra/distractor words
      const bank = (q.answer || "").replace(/[.?!]+$/, "").split(/\s+/).filter(Boolean);
      setShuffledWords(shuffle(bank));
    }
  }, [q.answer]);

  // Shuffled options for odd_one_out (word tiles) and spot_sentence (sentence picker).
  // Keyed on the options themselves so it always refreshes between questions.
  const [shuffledOptions, setShuffledOptions] = useState([]);
  useEffect(() => {
    // spot_sentence shows only 2 options (via spotOptions); odd_one_out keeps all.
    if (q.type === "spot_sentence" && q.options) setShuffledOptions(shuffle(spotOptions(q)));
    else if (q.type === "odd_one_out" && q.options) setShuffledOptions(shuffle(q.options));
  }, [(q.options || []).join("|")]);

  // Hangman: resolve win/loss locally, then submit once. 6 wrong letters = out.
  const HANGMAN_LIVES = 6;
  useEffect(() => {
    if (q.type !== "hangman" || myAnswer !== null) return;
    const upper = String(q.word || "").toUpperCase();
    const letters = upper.replace(/[^A-Z]/g, "");
    if (!letters) return;
    const g = guessed || [];
    const solved = [...new Set(letters.split(""))].every(L => g.includes(L));
    const wrong = g.filter(L => !upper.includes(L)).length;
    if (solved) onAnswer(q.word);
    else if (wrong >= HANGMAN_LIVES) onAnswer("");
  }, [guessed, q, myAnswer]);

  // Type the Answer: the text box starts empty for every new question.
  const [typed, setTyped] = useState("");
  useEffect(() => { setTyped(""); }, [q.question]);
  const submitTyped = () => { if (!answered && typed.trim()) onAnswer(typed.trim()); };

  const submitRearranged = () => { if (rearranged.length) onAnswer(rearranged.join(" ")); };
  const storyCount = q.type === "story_builder" ? storyCardCount(q) : 0;

  // Song Words: one page for the whole song. Each section's tiles are mixed up once;
  // every tap adds "<section>:<word>" to the list, which is re-sent to the teacher.
  const songKey = q.type === "song_words" ? songSections(q).map(sec => sec.verse + ":" + (sec.real || []).join("|")).join("¦") : "";
  const [songGrids, setSongGrids] = useState([]);
  useEffect(() => { if (q.type === "song_words") setSongGrids(songSections(q).map(sec => shuffle(songTiles(sec)))); }, [songKey]);
  const tapped = Array.isArray(myAnswer) ? myAnswer : [];
  const tapSong = (key) => { if (!tapped.includes(key)) onAnswer([...tapped, key]); };
  const submitStory = () => { if (storyOrder.length === storyCount) onAnswer(storyOrder.join(",")); };

  const handleMatch = (type, val) => {
    if (answered) return;
    if (type === "word") {
      setMatchState(prev => ({ ...prev, sel: prev.sel === val ? null : val }));
    } else {
      const { sel, matched } = matchState;
      if (!sel) return;
      const isCorrect = q.pairs?.find(p => p.word === sel)?.meaning === val;
      const nm = { ...matched, [sel]: { meaning: val, correct: isCorrect } };
      setMatchState({ sel: null, matched: nm });
      if (Object.keys(nm).length === 2) {
        onAnswer(Object.values(nm).every(m => m.correct) ? "match_all_correct" : "match_wrong");
      }
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", ...(answered ? {} : { flex: 1, minHeight: 0 }) }}>
      <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: "clamp(1.6rem,5vw,2.2rem)", lineHeight: 1.25, marginBottom: "1.2rem", color: "var(--ink)" }}>{q.type === "hangman" ? q.hint : q.question}</h2>

      {q.type === "multiple_choice" && q.options && (
        <div className="opt-grid" style={{ flex: 1, gridAutoRows: "1fr" }}>
          {q.options.map((opt, i) => (
            <button key={i} disabled={answered}
              className={`opt-btn opt-${i}`}
              style={{ opacity: answered && myAnswer !== opt ? 0.28 : 1, outline: answered && myAnswer === opt ? `3px solid ${OPT_COLORS[i]}` : "none", transition: "opacity 0.18s", animation: answered && myAnswer === opt ? "lockIn 0.38s ease" : "none", display: "flex", alignItems: "center", gap: "0.5rem" }}
              onClick={() => onAnswer(opt)}>
              <span style={{ width: 34, height: 34, borderRadius: 9, background: OPT_COLORS[i], color: "var(--on-light)", fontSize: "1rem", fontFamily: "'Fraunces',serif", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{OPT_LETTERS[i]}</span>
              <span style={{ textAlign: "left", fontSize: "clamp(1.2rem,4.4vw,1.45rem)", fontWeight: 700, lineHeight: 1.3 }}>{opt}</span>
            </button>
          ))}
        </div>
      )}

      {q.type === "odd_one_out" && (
        <div className="opt-grid" style={{ flex: 1, gridAutoRows: "1fr" }}>
          {shuffledOptions.map((opt, i) => (
            <button key={i} disabled={answered}
              className={`opt-btn opt-${i}`}
              style={{ opacity: answered && myAnswer !== opt ? 0.28 : 1, outline: answered && myAnswer === opt ? `3px solid ${OPT_COLORS[i]}` : "none", transition: "opacity 0.18s", animation: answered && myAnswer === opt ? "lockIn 0.38s ease" : "none", justifyContent: "center", textAlign: "center", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: "clamp(1.35rem,2.2vw,1.9rem)" }}
              onClick={() => onAnswer(opt)}>
              {opt}
            </button>
          ))}
        </div>
      )}

      {q.type === "spot_sentence" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginTop: "0.9rem", flex: 1 }}>
          {shuffledOptions.map((opt, i) => (
            <button key={i} disabled={answered}
              className={`opt-btn opt-${i}`}
              style={{ flex: 1, width: "100%", alignItems: "center", gap: "0.8rem", opacity: answered && myAnswer !== opt ? 0.28 : 1, outline: answered && myAnswer === opt ? `3px solid ${OPT_COLORS[i]}` : "none", transition: "opacity 0.18s", animation: answered && myAnswer === opt ? "lockIn 0.38s ease" : "none" }}
              onClick={() => onAnswer(opt)}>
              <span style={{ width: 40, height: 40, borderRadius: 11, background: OPT_COLORS[i], color: "var(--on-light)", fontSize: "1.2rem", fontFamily: "'Fraunces',serif", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{OPT_LETTERS[i]}</span>
              <span style={{ textAlign: "left", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: "clamp(1.2rem,1.7vw,1.5rem)", lineHeight: 1.4 }}>{opt}</span>
            </button>
          ))}
        </div>
      )}

      {q.type === "true_false" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", marginTop: "0.5rem", flex: 1 }}>
          {[{ v: "True", c: "var(--leaf)", icon: "✓" }, { v: "False", c: "var(--tomato)", icon: "✕" }].map(({ v, c, icon }) => (
            <button key={v} disabled={answered}
              style={{ flex: 1, minHeight: "clamp(5rem,14vh,11rem)", width: "100%", padding: "clamp(1.6rem,4vw,2.4rem) 1.4rem", border: `2.5px solid ${c}`, background: myAnswer === v ? `${c}22` : "var(--paper)", color: c, borderRadius: 18, cursor: answered ? "default" : "pointer", opacity: answered && myAnswer !== v ? 0.28 : 1, transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: "clamp(1.7rem,4vw,2.4rem)", boxShadow: myAnswer === v ? `4px 4px 0 ${c}33` : "none", outline: myAnswer === v ? `3px solid ${c}` : "none" }}
              onClick={() => onAnswer(v)}>
              <span style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 900, lineHeight: 1 }}>{icon}</span>
              {v}
            </button>
          ))}
        </div>
      )}

      {q.type === "error_spotter" && q.sentence && (
        <div>
          <p style={{ fontSize: "0.92rem", color: "var(--muted)", marginBottom: "0.7rem", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.04em" }}>Tap the word with the error:</p>
          <div style={{ background: "var(--paper)", borderRadius: 14, padding: "20px 16px 24px 18px", position: "relative", overflow: "hidden", backgroundImage: `repeating-linear-gradient(180deg, transparent 0 34px, var(--line) 34px 35px)`, backgroundPosition: "0 14px", border: "1.5px solid var(--line)" }}>
            <div style={{ position: "absolute", left: 18, top: 0, bottom: 0, width: 1.5, background: "rgba(255,92,66,0.5)" }} />
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: "clamp(1.2rem,2.4vw,1.55rem)", lineHeight: 1.9, paddingLeft: 12, display: "flex", flexWrap: "wrap", gap: "4px 10px", alignItems: "baseline" }}>
              {q.sentence.split(" ").map((word, i) => {
                const clean = word.replace(/[.,!?;:]/g, "");
                const sel = myAnswer === clean;
                return (
                  <span key={i} className="sa-pressable" onClick={() => !answered && onAnswer(clean)}
                    style={{ position: "relative", cursor: answered ? "default" : "pointer", paddingBottom: 4, color: sel ? "var(--tomato)" : "var(--ink)", fontStyle: sel ? "italic" : "normal", fontWeight: sel ? 700 : 600 }}>
                    {word}
                    {sel && <RedInkUnderline />}
                  </span>
                );
              })}
            </div>
          </div>
          {q.allowNoMistake && (
            <button disabled={answered} className="sa-pressable" onClick={() => onAnswer(NO_MISTAKE)}
              style={{ marginTop: "0.8rem", width: "100%", padding: "0.8rem 1rem", borderRadius: 12, cursor: answered ? "default" : "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: "1.15rem",
                border: "2.5px solid var(--leaf)", background: myAnswer === NO_MISTAKE ? "var(--leaf)" : "var(--paper)", color: myAnswer === NO_MISTAKE ? "#fff" : "var(--leaf)", opacity: answered && myAnswer !== NO_MISTAKE ? 0.35 : 1 }}>
              ✓ No mistake
            </button>
          )}
          {myAnswer && myAnswer !== NO_MISTAKE && <p style={{ marginTop: "0.5rem", fontSize: "0.82rem", color: "var(--tomato)" }}>Selected: <strong>{myAnswer}</strong></p>}
        </div>
      )}

      {q.type === "type_answer" && (
        <div>
          <form onSubmit={e => { e.preventDefault(); submitTyped(); }} style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            <input type="text" value={answered ? String(myAnswer) : typed} disabled={answered} onChange={e => setTyped(e.target.value)}
              placeholder="Type your answer…" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={60}
              style={{ width: "100%", padding: "0.9rem 1rem", borderRadius: 12, border: "2px solid var(--line)", background: "var(--paper)", color: "var(--ink)", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: "1.3rem" }} />
            {!answered && <button type="submit" className="btn btn-teal btn-full" disabled={!typed.trim()}>Submit →</button>}
          </form>
        </div>
      )}

      {q.type === "fill_idiom" && (
        <div>
          {q.hint && <p style={{ fontSize: "1rem", color: "var(--ink-soft)", fontStyle: "italic", marginBottom: "0.7rem", borderLeft: "3px solid var(--cobalt)", paddingLeft: "0.6rem", lineHeight: 1.4 }}>{q.hint}</p>}
          <div className="opt-grid">
            {(q.options || []).map((opt, i) => (
              <button key={i} disabled={answered}
                className={`opt-btn opt-${i}`}
                style={{ opacity: answered && myAnswer !== opt ? 0.28 : 1, outline: answered && myAnswer === opt ? `3px solid ${OPT_COLORS[i]}` : "none", animation: answered && myAnswer === opt ? "lockIn 0.38s ease" : "none", display: "flex", alignItems: "center", gap: "0.5rem" }}
                onClick={() => onAnswer(opt)}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: OPT_COLORS[i], color: "var(--on-light)", fontSize: "1rem", fontFamily: "'Fraunces',serif", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{OPT_LETTERS[i]}</span>
                <span style={{ textAlign: "left", fontSize: "clamp(1.2rem,4.4vw,1.45rem)", fontWeight: 700 }}>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {q.type === "hangman" && (() => {
        const upper = String(q.word || "").toUpperCase();
        const chars = upper.split("");
        const has = L => (guessed || []).includes(L);
        const wrong = (guessed || []).filter(L => !upper.includes(L));
        const livesLeft = Math.max(0, HANGMAN_LIVES - wrong.length);
        const solved = chars.every(c => !/[A-Z]/.test(c) || has(c));
        const done = answered || solved || wrong.length >= HANGMAN_LIVES;
        const guess = L => { if (done || has(L)) return; setGuessed(g => [...(g || []), L]); };
        return (
          <div>
            {/* remaining lives */}
            <div style={{ display: "flex", justifyContent: "center", gap: "0.3rem", marginBottom: "0.9rem", fontSize: "1.3rem" }}>
              {Array.from({ length: HANGMAN_LIVES }).map((_, i) => (
                <span key={i} style={{ opacity: i < livesLeft ? 1 : 0.22, filter: i < livesLeft ? "none" : "grayscale(1)" }}>{i < livesLeft ? "❤️" : "🖤"}</span>
              ))}
            </div>
            {/* word slots */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.4rem", marginBottom: "1.1rem" }}>
              {chars.map((c, i) => {
                const isLetter = /[A-Z]/.test(c);
                const show = !isLetter || has(c) || answered;
                return (
                  <div key={i} style={{
                    minWidth: isLetter ? "2.1rem" : "0.9rem", height: "2.8rem",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    borderBottom: isLetter ? "4px solid var(--line)" : "none",
                    fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: "1.8rem",
                    color: show && isLetter ? (answered && !has(c) ? "var(--tomato)" : "var(--ink)") : "transparent",
                  }}>{isLetter ? (show ? c : "") : c}</div>
                );
              })}
            </div>
            {/* keyboard */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "center" }}>
              {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, r) => (
                <div key={r} style={{ display: "flex", gap: "0.35rem", justifyContent: "center" }}>
                  {row.split("").map(L => {
                    const used = has(L);
                    const right = used && upper.includes(L);
                    return (
                      <button key={L} disabled={done || used} onClick={() => guess(L)}
                        className="sa-pressable"
                        style={{
                          width: "min(9vw,2.3rem)", height: "2.8rem", borderRadius: 8, fontWeight: 800,
                          fontFamily: "'JetBrains Mono',monospace", fontSize: "1rem", cursor: done || used ? "default" : "pointer",
                          border: `2px solid ${used ? (right ? "var(--leaf)" : "var(--tomato)") : "var(--line)"}`,
                          background: used ? (right ? "var(--leaf)" : "var(--tomato)") : "var(--paper)",
                          color: used ? "#fff" : "var(--ink)", opacity: used && !right ? 0.5 : 1,
                        }}>{L}</button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {q.type === "rearrange" && (
        <div>
          <div style={{ fontSize: "0.76rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>YOUR SENTENCE</div>
          <div style={{ background: "var(--cream)", border: "1.5px dashed var(--line)", borderRadius: 14, padding: "14px 12px", minHeight: 84, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            {rearranged.length === 0 && <span style={{ fontSize: "0.9rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace" }}>Tap words below…</span>}
            {rearranged.map((w, i) => (
              <WoodenTile key={i} word={w} size="md" placed
                onClick={() => { if (answered) return; setRearranged(p => p.filter((_, pi) => pi !== i)); setUsedIdx(p => p.filter((_, pi) => pi !== i)); }} />
            ))}
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em", marginTop: "0.9rem", marginBottom: "0.4rem" }}>WORD BANK</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {shuffledWords.map((w, i) => (
              <WoodenTile key={i} word={w} size="lg" block
                onClick={() => { if (answered || usedIdx.includes(i)) return; setRearranged(p => [...p, w]); setUsedIdx(p => [...p, i]); }}
                {...(usedIdx.includes(i) ? { placed: true } : {})} />
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <button className="btn btn-sm btn-ghost" disabled={answered} onClick={() => { setRearranged([]); setUsedIdx([]); }}>Clear</button>
            <button className="btn btn-teal" disabled={answered || !rearranged.length} onClick={submitRearranged}>
              {answered ? "Submitted" : "Submit →"}
            </button>
          </div>
        </div>
      )}

      {q.type === "story_builder" && q.sentences && (
        <div>
          {storyOrder.length > 0 && (
            <>
              <div style={{ fontSize: "0.76rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>YOUR ORDER (tap to remove)</div>
              <div style={{ marginBottom: "0.6rem" }}>
                {storyOrder.map((idx, pos) => (
                  <div key={pos} className="story-card placed" onClick={() => { if (!answered) setStoryOrder(p => p.filter((_, pi) => pi !== pos)); }}>
                    <span className="story-num">{pos + 1}</span>{q.sentences[idx]}
                  </div>
                ))}
              </div>
            </>
          )}
          <div style={{ fontSize: "0.76rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>TAP IN ORDER</div>
          {q.sentences.slice(0, storyCount).map((s, i) => (
            // long stories (Emails): placed cards move up to "your order", so they aren't shown twice
            q.fullStory && storyOrder.includes(i) ? null :
            <div key={i} className={`story-card ${storyOrder.includes(i) ? "placed" : ""}`}
              onClick={() => {
                if (answered) return;
                if (storyOrder.includes(i)) { setStoryOrder(p => p.filter(x => x !== i)); return; }
                setStoryOrder(p => [...p, i]);
              }}>
              <span className="story-num">{storyOrder.includes(i) ? storyOrder.indexOf(i) + 1 : "·"}</span>{s}
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <button className="btn btn-sm btn-ghost" disabled={answered} onClick={() => setStoryOrder([])}>Clear</button>
            <button className="btn btn-teal" disabled={answered || storyOrder.length !== storyCount} onClick={submitStory}>
              {answered ? "Submitted" : "Submit Order →"}
            </button>
          </div>
        </div>
      )}

      {q.type === "word_match" && q.pairs && (
        <div>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.04em", marginBottom: "0.6rem" }}>Tap a word, then its meaning.</p>
          <div style={{ position: "relative", minHeight: 200 }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }}>
              {Object.entries(matchState.matched).map(([w, m]) => {
                const pairs2 = q.pairs.slice(0, 2);
                const li = pairs2.findIndex(p => p.word === w);
                const ri = shuffledMeanings.findIndex(p => p.meaning === m.meaning);
                if (li < 0 || ri < 0) return null;
                const fromY = 30 + li * 45;
                const toY = 30 + ri * 45;
                return <MatchConnector key={w} from={{ x: 34, y: fromY }} to={{ x: 66, y: toY }} color={m.correct ? "var(--leaf)" : "var(--tomato)"} />;
              })}
            </svg>
            <div style={{ position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.3rem", fontFamily: "'JetBrains Mono',monospace" }}>Words</div>
                {q.pairs.slice(0, 2).map((p, i) => {
                  const m = matchState.matched[p.word];
                  const sel = matchState.sel === p.word;
                  return (
                    <div key={i} className={`match-word ${sel ? "selected" : ""} ${m ? (m.correct ? "matched-correct" : "matched-wrong") : ""}`}
                      style={{ minHeight: 80, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontSize: "clamp(1.15rem,4.8vw,1.55rem)", fontWeight: 800, lineHeight: 1.15, cursor: m || answered ? "default" : "pointer" }}
                      onClick={() => !m && !answered && handleMatch("word", p.word)}>
                      <span style={{ width: 12, height: 12, borderRadius: "50%", background: OPT_COLORS[i], flexShrink: 0, boxShadow: `0 0 0 3px ${OPT_COLORS[i]}33` }} />
                      {p.word}
                    </div>
                  );
                })}
              </div>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.3rem", fontFamily: "'JetBrains Mono',monospace" }}>Meanings</div>
                {shuffledMeanings.map((p, i) => {
                  const isMatched = Object.values(matchState.matched).some(m => m.meaning === p.meaning);
                  const entry = Object.entries(matchState.matched).find(([, m]) => m.meaning === p.meaning);
                  return (
                    <div key={p.meaning} className={`match-word ${isMatched ? (entry?.[1]?.correct ? "matched-correct" : "matched-wrong") : ""}`}
                      style={{ minHeight: 80, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(1rem,3.9vw,1.28rem)", fontWeight: 600, lineHeight: 1.25, cursor: isMatched || answered ? "default" : "pointer", textAlign: "center" }}
                      onClick={() => !isMatched && !answered && handleMatch("meaning", p.meaning)}>
                      {p.meaning}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {q.type === "song_words" && (
        <div>
          <div style={{ position: "sticky", top: 0, zIndex: 2, background: "var(--cream)", padding: "0.4rem 0", marginBottom: "0.4rem", fontSize: "0.85rem", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace" }}>
            Tapped: {tapped.length} · real words +100, fake words −50 · scroll down as the song plays
          </div>
          {songSections(q).map((sec, si) => (
            <div key={si} style={{ marginBottom: "1.2rem" }}>
              <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: "1.15rem", margin: "0.2rem 0 0.5rem" }}>🎵 {sec.verse}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: "0.5rem" }}>
                {(songGrids[si] || []).map(w => {
                  const key = songTapKey(si, w);
                  const on = tapped.includes(key);
                  return (
                    <button key={key} className="sa-pressable" disabled={on} onClick={() => tapSong(key)}
                      style={{ padding: "0.85rem 0.5rem", borderRadius: 14, border: `2px solid ${on ? "var(--sun)" : "var(--line)"}`, background: on ? "rgba(255,206,71,0.18)" : "var(--paper)", color: "var(--ink)", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: "1.1rem", cursor: on ? "default" : "pointer" }}>
                      {on ? "✓ " : ""}{w}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {q.type === "stress_battle" && (
        <div>
          <div style={{ textAlign: "center", fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(2.2rem,10vw,3.5rem)", fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--sun)", marginBottom: "1.4rem" }}>{q.word}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {["A", "B"].map(label => {
              const n = Array.isArray(q.syllables) ? q.syllables.length : (q.syllables || 2);
              const s = q.stressed || 1;
              const wrongStress = s === n ? s - 1 : s + 1;
              const stressAt = label === q.answer ? s : wrongStress;
              const sel = myAnswer === label;
              return (
                <button key={label} disabled={answered}
                  style={{ width: "100%", padding: "1.3rem 1.2rem", border: `2px solid ${sel ? "var(--sun)" : "var(--line)"}`, background: sel ? "rgba(255,206,71,0.12)" : "var(--paper)", borderRadius: 16, cursor: answered ? "default" : "pointer", opacity: answered && !sel ? 0.28 : 1, transition: "all 0.15s", display: "flex", alignItems: "center", gap: "1.2rem" }}
                  onClick={() => onAnswer(label)}>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.85rem", fontWeight: 700, color: sel ? "var(--sun)" : "var(--muted)", opacity: 0.6, flexShrink: 0 }}>{label}</span>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem", flex: 1 }}>
                    <StressDots syllables={n} stressAt={stressAt} size="lg" />
                    <span style={{ fontSize: "1.15rem", fontWeight: 700, color: sel ? "var(--sun)" : "var(--ink-soft)" }}>stress on {ordinal(stressAt)} syllable</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {answered && q.type !== "song_words" && <p style={{ textAlign: "center", color: "var(--muted)", marginTop: "1rem", fontSize: "0.82rem", fontFamily: "'JetBrains Mono',monospace" }}>Submitted — waiting for others…</p>}
    </div>
  );
}
