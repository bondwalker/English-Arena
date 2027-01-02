// Picture Vocabulary screens: the photo, the close-ups, the phone answers,
// the "Match the photo" game for solo practice, and the review at the end.
import { Fragment, useState, useEffect, useRef, useId } from "react";
import { PICTURE_LEVELS } from "../data/pictures.js";
import { pictureWord, wordHint } from "../lib/pictures.js";
import { makeStudySheet } from "../lib/studySheet.js";
import { OPT_COLORS, OPT_ICONS, shuffle } from "../lib/utils.js";

const css = `
  .pv-scene{display:block;width:100%;height:auto;border-radius:18px}
  .pv-dark{fill:#0f1226;opacity:.66;animation:pvDark .6s ease-out}
  .pv-ring{fill:none;stroke:#ffce47;stroke-width:9}
  @keyframes pvDark{from{opacity:0}}
  .pv-close{display:block;width:100%;height:100%}
  .pv-frame{background:#fff5df;border-radius:16px;padding:8px;min-width:0;min-height:0}
  .pv-hint{display:flex;flex-wrap:wrap;gap:.2em .8em;font:800 clamp(1.5rem,3.2vw,2.6rem)/1.2 'JetBrains Mono',monospace;letter-spacing:.14em;color:var(--sun)}
  .pv-hostopts{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:1rem}
  .pv-hostopts div{display:flex;align-items:center;gap:.8rem;border:2.5px solid var(--c);border-radius:14px;background:var(--paper);padding:.45rem .8rem .45rem .45rem;font-weight:700;font-size:clamp(1.15rem,1.9vw,1.6rem)}
  .pv-letter{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--c);color:var(--on-light);font:900 1.15rem/1 'Fraunces',serif}
  .pv-choose{display:grid;grid-template-columns:2fr 3fr;gap:.7rem}
  .pv-choose .pv-frame{height:min(50svh,22rem)}
  .pv-choose .pv-opts{display:grid;gap:.6rem}
  .pv-choose.wide{grid-template-columns:1fr}.pv-choose.wide .pv-frame{height:min(25svh,15rem)}.pv-choose.wide .pv-opts{grid-template-columns:1fr 1fr;grid-auto-rows:minmax(min(11svh,5.5rem),auto)}
  .pv-opt{display:flex;align-items:center;gap:.6rem;min-width:0;border:2.5px solid var(--c);border-radius:14px;background:var(--paper);color:var(--ink);padding:.5rem .6rem;font:700 1.15rem/1.2 'DM Sans',sans-serif;text-align:left;cursor:pointer}
  .pv-find{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
  .pv-find button{position:relative;height:min(25svh,13rem);border:4px solid var(--c);border-radius:18px;background:#fff5df;padding:8px;cursor:pointer}
  .pv-find .pv-letter{position:absolute;left:6px;top:6px;width:32px;height:32px}
  .pv-opt:disabled,.pv-find button:disabled{cursor:default;opacity:.28}
  .pv-opt.mine,.pv-find button.mine{opacity:1;outline:3px solid var(--c);outline-offset:2px;animation:lockIn .38s ease}
  .pv-type{display:grid;gap:.9rem}
  .pv-type .pv-frame{height:min(30svh,17rem)}
  .pv-type input{font-size:1.3rem;font-weight:700}
  .pv-send{border:0;border-radius:14px;background:#ffce47;color:#14183d;font:800 1.1rem/1 'DM Sans',sans-serif;min-height:54px;cursor:pointer}
  .pv-send:disabled{opacity:.4;cursor:default}
  .pv-sent{font-weight:700;color:var(--sun);font-size:1.15rem}

  .pv-match{max-width:1120px;margin:0 auto;padding:.8rem 1rem 1.2rem;display:grid;gap:.75rem}
  .pv-top{white-space:nowrap;display:flex;align-items:center;justify-content:space-between;gap:1rem;font-weight:700}
  .pv-scroll{overflow-x:auto;border-radius:18px;-webkit-overflow-scrolling:touch}
  .pv-view{min-width:0;display:grid;gap:.5rem}
  .pv-view.left .pv-scroll{--l:34px}.pv-view.right .pv-scroll{--r:34px}
  .pv-view.left .pv-scroll,.pv-view.right .pv-scroll{-webkit-mask-image:linear-gradient(90deg,transparent,#000 var(--l,0px),#000 calc(100% - var(--r,0px)),transparent);mask-image:linear-gradient(90deg,transparent,#000 var(--l,0px),#000 calc(100% - var(--r,0px)),transparent)}
  .pv-slide{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.5rem;font-weight:700;font-size:.95rem}
  .pv-slide button{justify-self:start;min-height:44px;min-width:64px;border:0;border-radius:999px;background:#ffce47;color:#14183d;font:800 1rem/1 'DM Sans',sans-serif;padding:0 1rem;white-space:nowrap;cursor:pointer}
  .pv-slide button:last-child{justify-self:end}
  .pv-slide button:disabled{visibility:hidden}
  .pv-slide button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  .pv-photo{position:relative;isolation:isolate;container-type:inline-size;width:max(100%,max(290px,46svh)*var(--ratio));aspect-ratio:var(--ratio)}
  .pv-photo img{position:absolute;inset:0;width:100%;height:100%;border-radius:18px}
  .pv-stick{position:sticky;top:0;z-index:5;background:var(--cream);display:grid;gap:.75rem;padding:.3rem 0;min-width:0}
  .pv-spot{position:absolute;transform:translate(-50%,-50%);border:4px solid transparent;border-radius:16px;background:none;padding:0;cursor:pointer}
  .pv-mark{position:absolute;pointer-events:none}
  .pv-mark i{z-index:101;position:absolute;left:0;top:0;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:#fff;border:4px solid #14183d}
  .pv-spot[aria-pressed=true]{border-color:#ffce47;background:rgba(255,206,71,.28)}
  .pv-spot:focus-visible{outline:4px solid #14183d;outline-offset:2px}
  .pv-spot.done{cursor:default}
  .pv-mark.done i{width:30px;height:30px;background:#7adc5a;display:grid;place-items:center;font:900 15px/1 'DM Sans',sans-serif;color:#14183d;font-style:normal}
  .pv-mark b{z-index:100;display:none;position:absolute;left:0;top:20px;transform:translateX(-50%);white-space:nowrap;background:#fff5df;color:#14183d;border-radius:999px;padding:3px 9px;font-size:13px}
  @container (min-width:780px){.pv-mark.done b{display:block;font-size:11.5px;padding:2px 7px}}
  @container (min-width:900px){.pv-mark.done b{font-size:13px;padding:3px 9px}}
  .pv-spot.flash{border-color:#ff3d8f;animation:pvFlash .6s 5}
  @keyframes pvFlash{50%{background:rgba(255,61,143,.45)}}
  .pv-say{min-height:3.1em;display:flex;align-items:center;border-radius:14px;padding:.55rem .9rem;background:var(--paper);line-height:1.35;font-size:1rem}
  .pv-say.ok{background:#7adc5a;color:#14183d}.pv-say.no{background:#ff3d8f;color:#14183d}
  .pv-say b{font-weight:800}
  .pv-bank{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center}
  .pv-bank button{border:2.5px solid var(--sun);border-radius:12px;background:var(--paper);color:var(--ink);min-height:44px;padding:.3rem .7rem;font:700 1rem/1.1 'DM Sans',sans-serif;cursor:pointer}
  .pv-bank button[aria-pressed=true]{background:#ffce47;color:#14183d}

  .pv-review{text-align:left;margin:1.4rem 0}
  .pv-review h2{font:900 1.7rem/1.1 'Fraunces',serif;margin:0 0 .9rem}
  .pv-cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:.8rem}
  .pv-cards li{display:grid;grid-template-columns:104px minmax(0,1fr);gap:.9rem;align-items:center;background:#fff5df;color:#14183d;border-radius:18px;padding:.8rem;min-height:150px}
  .pv-cards .pv-pic{height:136px}
  .pv-cards h3{font:900 1.35rem/1.1 'Fraunces',serif;margin:0 0 .3rem}
  .pv-cards p{margin:0;font-size:1rem;line-height:1.4}
  .pv-cards p+p{margin-top:.35rem;font-style:italic}
  .pv-cards em{display:inline-block;font:700 .85rem/1 'DM Sans',sans-serif;background:#ffce47;border-radius:999px;padding:.3rem .6rem;margin-bottom:.4rem}
  /* Sideways tablets, computers and phones: photo on the left, words on the right, no page scrolling */
  @media (orientation:landscape){
    .pv-match{max-width:1500px;height:100vh;height:100svh;padding:.7rem 1rem;grid-template-columns:minmax(0,1fr) clamp(290px,27vw,380px);grid-template-rows:auto auto minmax(0,1fr);gap:.6rem 1rem;overflow:hidden}
    .pv-stick{display:contents}
    .pv-view{grid-column:1;grid-row:1/-1;align-self:center}
    .pv-photo{width:min(100%,(100svh - 1.4rem)*var(--ratio));margin:0 auto}
    .pv-top,.pv-say,.pv-bank,.pv-match>.pv-send{grid-column:2}
    .pv-top{grid-row:1}.pv-say{grid-row:2;min-height:5.2em}
    .pv-bank,.pv-match>.pv-send{grid-row:3;align-self:start}
    .pv-bank{max-height:100%;overflow-y:auto;justify-content:flex-start;align-content:flex-start;-webkit-overflow-scrolling:touch}
  }
  @media (orientation:landscape) and (max-height:480px){
    .pv-match{grid-template-columns:minmax(0,1fr) 190px}
    .pv-top{gap:.4rem;font-size:.8rem}
    .pv-say{min-height:0;font-size:.85rem;padding:.35rem .6rem}
    .pv-view{gap:.3rem}.pv-slide button{min-height:36px}
    .pv-photo{width:max(100%,(100svh - 1.4rem - 42px)*var(--ratio))}
  }
  @media (prefers-reduced-motion:reduce){.pv-dark,.pv-spot.flash,.pv-opt.mine,.pv-find button.mine{animation:none}}
`;
export const PictureStyle = () => <style>{css}</style>;

const useClip = () => "pv" + useId().replace(/[^a-z0-9]/gi, "");

const rect = ([x, y, w, h], r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const partsOf = (w) => w.parts || [w.box];
const outline = (w) => (w.poly ? `M${w.poly.map(p => p.join(" ")).join("L")}z` : partsOf(w).map(b => rect(b, Math.min(26, b[2] / 4, b[3] / 4))).join(""));
export const fullName = (q) => <>{q.answer}{q.also && <span style={{ fontSize: "0.62em", fontWeight: 700 }}> (or {q.also})</span>}</>;
const viewOf = (w) => w.view || w.box;

// One thing cut out of the big photo. Some things need their neighbours in the
// picture too (a teaspoon next to a tablespoon), so those get a yellow line around them
export function CloseUp({ q, word = q.answer, alt = "" }) {
  const id = useClip();
  const { photo, size } = PICTURE_LEVELS[q.level];
  const w = pictureWord(q, word), view = viewOf(w), frame = rect(view, 14);
  return (
    <svg className="pv-close" viewBox={view.join(" ")} role="img" aria-label={alt || "Picture"}>
      <clipPath id={id}><path d={frame} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <image href={photo} width={size[0]} height={size[1]} />
        {(w.view || w.poly || w.parts) && <><path fillRule="evenodd" d={frame + outline(w)} fill="#0f1226" opacity=".5" /><path className="pv-ring" d={outline(w)} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 4 }} /></>}
      </g>
    </svg>
  );
}

// The whole photo. With `light`, everything goes dark except the thing we are asking about
export function Scene({ q, light = true, style }) {
  const { photo, size: [W, H] } = PICTURE_LEVELS[q.level];
  const hole = outline(pictureWord(q));
  return (
    <svg className="pv-scene" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The photo for this level" style={style}>
      <image href={photo} width={W} height={H} />
      {light && <g key={q.answer}><path className="pv-dark" fillRule="evenodd" d={`M0 0H${W}V${H}H0Z${hole}`} /><path className="pv-ring" d={hole} /></g>}
    </svg>
  );
}

const Hint = ({ word }) => <div className="pv-hint" aria-label={`Starts with ${word[0]}`}>{wordHint(word).map((w, i) => <span key={i}>{w}</span>)}</div>;

// ─── Teacher's screen ────────────────────────────────────────────────────────
export function HostPicture({ q }) {
  return (
    <div>
      <PictureStyle />
      <Scene q={q} light={q.type !== "picture_find"} />
      {q.type === "picture_choose" && (
        <div className="pv-hostopts">{q.options.map((o, i) => <div key={o} style={{ "--c": OPT_COLORS[i] }}><span className="pv-letter">{OPT_ICONS[i]}</span>{o}</div>)}</div>
      )}
      {q.type === "picture_type" && <div style={{ marginTop: "1rem" }}><Hint word={q.answer} /></div>}
      {q.type === "picture_find" && <p style={{ marginTop: "1rem", fontSize: "1.25rem", color: "var(--ink-soft)" }}>Tap the correct picture on your phone.</p>}
    </div>
  );
}

export function HostPictureReveal({ q }) {
  return (
    <div className="sa-anim-pop">
      <PictureStyle />
      <Scene q={q} style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "50vh", aspectRatio: PICTURE_LEVELS[q.level].size.join("/"), margin: "0 auto" }} />
      <h1 style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: "clamp(2rem,4.6vw,3.8rem)", lineHeight: 1.05, margin: "0.9rem 0 0.4rem" }}>{fullName(q)}</h1>
      <p style={{ fontSize: "clamp(1.1rem,1.9vw,1.55rem)", lineHeight: 1.4 }}>{q.def}</p>
      <p style={{ fontSize: "clamp(1.1rem,1.9vw,1.55rem)", lineHeight: 1.4, fontStyle: "italic" }}>{q.explanation}</p>
    </div>
  );
}

// ─── Phone ───────────────────────────────────────────────────────────────────
export function PictureAnswer({ q, myAnswer, onAnswer }) {
  const [text, setText] = useState("");
  useEffect(() => setText(""), [q.answer, q.type]);
  const answered = myAnswer !== null;
  const [, , vw, vh] = viewOf(pictureWord(q)), wide = vw > vh * 1.35; // wide things go above the words
  const mine = (o) => (answered && myAnswer === o ? " mine" : "");
  if (q.type === "picture_find") return (
    <div className="pv-find"><PictureStyle />
      {q.options.map((o, i) => (
        <button key={o} className={mine(o)} disabled={answered} style={{ "--c": OPT_COLORS[i] }} onClick={() => onAnswer(o)} aria-label={`Picture ${OPT_ICONS[i]}`}>
          <CloseUp q={q} word={o} /><span className="pv-letter">{OPT_ICONS[i]}</span>
        </button>
      ))}
    </div>
  );
  if (q.type === "picture_type") return (
    <form className="pv-type" onSubmit={e => { e.preventDefault(); if (text.trim() && !answered) onAnswer(text.trim()); }}><PictureStyle />
      <div className="pv-frame"><CloseUp q={q} /></div>
      <Hint word={q.answer} />
      {answered ? <p className="pv-sent">Your answer: {myAnswer}</p> : <>
        <input className="input" value={text} onChange={e => setText(e.target.value)} maxLength={40} aria-label="Type the word" placeholder="Type the word" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
        <button className="pv-send" disabled={!text.trim()}>Send my answer</button>
      </>}
    </form>
  );
  return (
    <div className={"pv-choose" + (wide ? " wide" : "")}><PictureStyle />
      <div className="pv-frame"><CloseUp q={q} /></div>
      <div className="pv-opts">
        {q.options.map((o, i) => (
          <button key={o} className={"pv-opt" + mine(o)} disabled={answered} style={{ "--c": OPT_COLORS[i] }} onClick={() => onAnswer(o)}>
            <span className="pv-letter">{OPT_ICONS[i]}</span><span>{o}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Solo: match every word to the photo ─────────────────────────────────────
// A word counts as correct when the first try is right.
export function PictureMatch({ questions, onFinish, onExit }) {
  const level = questions[0].level;
  const { photo, size: [W, H] } = PICTURE_LEVELS[level];
  const [bank] = useState(() => shuffle(questions.map(q => q.answer)));
  const [spots] = useState(() => shuffle(questions)); // mixed, so the tab order gives nothing away
  const [word, setWord] = useState(null);
  const [spot, setSpot] = useState(null);
  const [done, setDone] = useState([]);
  const [tries, setTries] = useState({}); // wrong tries for each word
  const [say, setSay] = useState(null);
  const [flash, setFlash] = useState(null);
  const scroller = useRef(null);
  const finished = done.length === questions.length;

  // On a small screen only part of the photo shows. Keep track of which part, so the
  // buttons can say how many things are still hidden on each side.
  const [seen, setSeen] = useState({ from: 0, to: 1 });
  const canSlide = seen.to - seen.from < 0.99;
  const look = () => {
    const el = scroller.current;
    if (el) setSeen({ from: el.scrollLeft / el.scrollWidth, to: (el.scrollLeft + el.clientWidth) / el.scrollWidth });
  };
  const gliding = useRef(0);
  const stopGlide = () => { cancelAnimationFrame(gliding.current); gliding.current = 0; };
  useEffect(() => {
    window.scrollTo(0, 0);
    const el = scroller.current;
    if (!el) return;
    const watch = new ResizeObserver(look);
    watch.observe(el); watch.observe(el.firstElementChild);
    // Start by sliding across the whole photo and back to the left, so students see that it moves
    const max = el.scrollWidth - el.clientWidth;
    if (max > 4 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let start;
      const step = (now) => {
        start ??= now + 500;
        const t = Math.min(1, Math.max(0, now - start) / 2600);
        el.scrollLeft = max * (1 - Math.cos(t * 2 * Math.PI)) / 2;
        gliding.current = t < 1 ? requestAnimationFrame(step) : 0;
      };
      gliding.current = requestAnimationFrame(step);
    }
    return () => { watch.disconnect(); stopGlide(); };
  }, []);
  const hidden = (test) => spots.filter(q => {
    const t = pictureWord(q), b = partsOf(t)[0];
    return !done.includes(q.answer) && test((t.dot ? t.dot[0] : b[0] + b[2] / 2) / W);
  }).length;
  const moreLeft = hidden(x => x < seen.from + 0.01), moreRight = hidden(x => x > seen.to - 0.01);
  const atLeft = seen.from < 0.005, atRight = seen.to > 0.995;
  const slide = (way) => {
    stopGlide();
    const el = scroller.current;
    el.scrollBy({ left: way * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const check = (w, s) => {
    setWord(null); setSpot(null);
    if (w === s) {
      const q = questions.find(x => x.answer === w);
      setFlash(null);
      setDone(d => [...d, w]);
      setSay({ ok: true, title: w, text: q.def });
      return;
    }
    const n = (tries[w] || 0) + 1;
    setTries({ ...tries, [w]: n });
    if (n < 2) { setSay({ ok: false, title: "Not quite.", text: `That is not the ${w}. Try again!` }); return; }
    setSay({ ok: false, title: "Here is some help.", text: `Look at the pink box. That is the ${w}.` });
    setWord(w);
    setFlash(w);
    stopGlide();
    const el = scroller.current, [x, , bw] = pictureWord(questions[0], w).box;
    el?.scrollTo({ left: ((x + bw / 2) / W) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" });
  };
  const tapWord = (w) => (spot ? check(w, spot) : setWord(word === w ? null : w));
  const tapSpot = (s) => (word ? check(word, s) : setSpot(spot === s ? null : s));

  return (
    <div className="pv-match"><PictureStyle />
      <div className="pv-top">
        <button className="btn btn-ghost btn-sm" onClick={onExit}>✕ Stop</button>
        <span>{done.length} of {questions.length} matched</span>
      </div>
      <div className="pv-stick">
      <div className={"pv-view" + (canSlide && !atLeft ? " left" : "") + (canSlide && !atRight ? " right" : "")}>
      <div className="pv-scroll" ref={scroller} onScroll={look} onPointerDown={stopGlide} onTouchStart={stopGlide} onWheel={stopGlide}>
        <div className="pv-photo" style={{ "--ratio": W / H }}>
          <img src={photo} alt="" />
          {spots.map((q, i) => {
            const thing = pictureWord(q), [bx, by, bw, bh] = partsOf(thing)[0], a = q.answer, ok = done.includes(a);
            const [dx, dy] = thing.dot || [bx + bw / 2, by + bh / 2];
            // smaller things sit on top, so the drain can be tapped inside the sink
            const layer = spots.filter(o => { const b = pictureWord(o).box; return b[2] * b[3] > thing.box[2] * thing.box[3]; }).length + 1;
            return (<Fragment key={a}>
              {partsOf(thing).map(([x, y, w, h], part) => <button key={part} className={"pv-spot" + (ok ? " done" : "") + (flash === a ? " flash" : "")} disabled={ok} aria-pressed={spot === a}
                aria-label={ok ? a : `Thing ${i + 1} in the photo`} onClick={() => tapSpot(a)}
                style={{ zIndex: layer, left: `${(x + w / 2) / W * 100}%`, top: `${(y + h / 2) / H * 100}%`, width: `max(32px,${w / W * 100}%)`, height: `max(32px,${h / H * 100}%)`,
                  ...(thing.poly ? { clipPath: `polygon(${thing.poly.map(([px, py]) => `${(px - x) / w * 100}% ${(py - y) / h * 100}%`).join()})` } : {}) }} />)}
              <span className={"pv-mark" + (ok ? " done" : "")} aria-hidden="true" style={{ left: `${dx / W * 100}%`, top: `${dy / H * 100}%` }}><i>{ok ? "✓" : ""}</i>{ok && <b>{a}</b>}</span>
            </Fragment>);
          })}
        </div>
      </div>
      {canSlide && <div className="pv-slide">
        <button disabled={atLeft} onClick={() => slide(-1)} aria-label={`Slide the photo left. ${moreLeft} more to find there.`}>← {moreLeft > 0 && `${moreLeft} more`}</button>
        <span>Swipe the photo</span>
        <button disabled={atRight} onClick={() => slide(1)} aria-label={`Slide the photo right. ${moreRight} more to find there.`}>{moreRight > 0 && `${moreRight} more`} →</button>
      </div>}
      </div>
      <div className={"pv-say" + (say ? (say.ok ? " ok" : " no") : "")} aria-live="polite">
        {word && !flash ? <span>Now tap the <b>{word}</b> in the photo.</span> : spot ? <span>Now choose the word for it.</span>
          : say ? <span><b>{say.title}</b> {say.text}</span> : <span>Tap a word, then tap it in the photo.</span>}
      </div>
      </div>
      {finished
        ? <button className="pv-send" autoFocus onClick={() => onFinish(questions.map(q => ({ q, correct: !tries[q.answer] })))}>See my results</button>
        : <div className="pv-bank">{bank.filter(w => !done.includes(w)).map(w => <button key={w} aria-pressed={word === w} onClick={() => tapWord(w)}>{w}</button>)}</div>}
    </div>
  );
}

// ─── Review at the end: picture, word, definition and sentence ───────────────
export function PictureReview({ questions, missed = [], title = "Your picture review" }) {
  const isMissed = (q) => missed.some(m => m.answer === q.answer);
  const list = [...questions.filter(isMissed), ...questions.filter(q => !isMissed(q))];
  return (
    <section className="pv-review"><PictureStyle />
      <h2>{title}</h2>
      <ul className="pv-cards">
        {list.map(q => (
          <li key={q.answer}>
            <div className="pv-pic"><CloseUp q={q} alt={q.answer} /></div>
            <div>{isMissed(q) && <em>Practise this one</em>}<h3>{fullName(q)}</h3><p>{q.def}</p><p>{q.explanation}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ─── Picture study sheet (PDF): every word in the level, missed words first ──
const shapeOf = (w) => ({ view: viewOf(w), outline: outline(w), marked: !!(w.view || w.poly || w.parts) });
export function StudySheetButton({ level, missed = [] }) {
  const [state, setState] = useState("ready");
  const save = async () => {
    setState("busy");
    try {
      const url = URL.createObjectURL(await makeStudySheet({ level, missed: missed.map(q => q.answer), shapeOf }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${PICTURE_LEVELS[level].label.replace(/['’]/g, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase().replace(/^-|-$/g, "")}-study-sheet.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000); // phones may still be asking where to save it
      setState("ready");
    } catch { setState("failed"); }
  };
  return (
    <div style={{ marginBottom: "0.9rem" }}>
      <button className="btn btn-gold btn-full" style={{ color: "var(--on-light)", borderColor: "var(--on-light)" }} disabled={state === "busy"} onClick={save}>
        {state === "busy" ? "Making your study sheet…" : "⬇ Download picture study sheet (PDF)"}
      </button>
      {state === "failed" && <p role="alert" style={{ marginTop: "0.5rem" }}>Sorry, that didn't work. Check your internet connection and try again.</p>}
    </div>
  );
}
