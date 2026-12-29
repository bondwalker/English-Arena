// Boss Battle screens (teacher + phone). Pink, gold and orange on navy.
const bossCss = `
  .bb{--pink:#ff3d8f;--pinkd:#c81b66;--orange:#ff8a1f;--night:#14183d;--paperlight:#fff5df;font-family:'DM Sans',sans-serif}
  .bb h1,.bb h2{font-family:'Fraunces',Georgia,serif;font-weight:900;line-height:1.08;text-wrap:balance}
  .bb button{font-family:inherit;cursor:pointer}
  .bb img{object-fit:contain;max-width:none}
  .bb-av{position:relative;display:block;flex:none}
  .bb-av.crowned{margin-top:14%}
  .bb .bb-av .cr{position:absolute;left:17%;top:-24%;width:64%;height:auto;transform:rotate(-7deg)}
  .bb-me{position:absolute;z-index:2;left:18px;bottom:10px;width:92px}
  .bb-me img{display:block;width:100%}
  .bb-me.happy .bb-av{animation:bb-jump .5s ease-out 4}
  .bb-me.panic .bb-av{animation:bb-laugh .25s 6}
  .bb-wait img{width:150px;display:block;margin:auto;animation:bb-breathe 2.6s ease-in-out infinite}
  .bb-screen{display:grid;grid-template-columns:44fr 56fr;min-height:calc(100vh - 100px);border-radius:22px;overflow:hidden;background:var(--paperlight);color:var(--night)}
  .bb-stage{position:relative;overflow:hidden;background:var(--night);color:var(--paperlight);min-height:300px}
  .bb-set{position:absolute;inset:0;width:100%;height:100%}
  .bb-hp{position:absolute;z-index:3;top:14px;left:16px;right:16px}
  .bb-hp.mute{right:72px}
  .bb-hp b{display:flex;justify-content:space-between;gap:10px;font:700 18px/1.2 'Fraunces',serif;margin-bottom:5px;text-shadow:0 2px 0 #7a0c3c}
  .bb-bar{height:20px;border-radius:10px;background:#0b0d26;border:3px solid var(--paperlight);overflow:hidden}
  .bb-bar i{display:block;height:100%;background:#ffce47;transition:width 1s cubic-bezier(.2,.8,.3,1)}
  .bb-bar.low i{background:var(--orange)}
  .bb-mute{position:absolute;z-index:4;top:12px;right:12px;width:46px;height:46px;border-radius:50%;border:3px solid var(--paperlight);background:var(--night);color:var(--paperlight);padding:8px}
  .bb-gob{position:absolute;z-index:1;left:50%;bottom:17%;width:min(86%,470px);transform:translateX(-50%)}
  .bb-gob img{display:block;width:100%;overflow:visible;transform-origin:50% 100%;animation:bb-breathe 2.6s ease-in-out infinite}
  .bb-gob.hurt img{animation:bb-hurt .55s 2}
  .bb-gob.laugh img{animation:bb-laugh .35s 5}
  .bb-gob.beaten img{animation:none}
  .bb-say{position:absolute;z-index:3;top:92px;left:14px;max-width:min(46%,240px);background:var(--paperlight);color:var(--night);border-radius:16px 16px 4px 16px;padding:9px 14px;font-weight:700;font-size:18px;line-height:1.3}
  .bb-pack{position:absolute;z-index:2;left:0;right:0;bottom:14px;display:flex;justify-content:center;gap:clamp(8px,1.6vw,22px)}
  .bb-pack div{width:min(19%,108px)}
  .bb-pack img{display:block;width:100%;overflow:visible}
  .bb-pack .happy img{animation:bb-jump .5s ease-out 4}
  .bb-pack .panic img{animation:bb-laugh .25s 6}
  .bb-pop{position:absolute;z-index:4;top:92px;right:16px;font:900 60px/1 'Fraunces',serif;color:#ffce47;-webkit-text-stroke:6px var(--night);paint-order:stroke fill;pointer-events:none;opacity:0;animation:bb-pop 2s ease-out}
  .bb-side{padding:clamp(20px,3vw,44px);display:flex;flex-direction:column;justify-content:center;gap:clamp(12px,1.6vw,20px);min-width:0}
  .bb-side h1{font-size:clamp(34px,4.2vw,56px)}
  .bb-side h2{font-size:clamp(25px,2.8vw,38px)}
  .bb-side p{font-size:17px;line-height:1.5}
  .bb-meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 18px;font-weight:700;font-size:16px}
  .bb-big{border:0;border-radius:14px;background:var(--pink);color:var(--night);font-weight:700;font-size:19px;padding:14px 28px;box-shadow:0 5px 0 var(--pinkd);align-self:flex-start}
  .bb-big:active{transform:translateY(4px);box-shadow:0 1px 0 var(--pinkd)}
  .bb-plain{border:3px solid var(--night);border-radius:14px;background:none;color:var(--night);font-weight:700;font-size:16px;padding:11px 20px}
  .bb-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
  .bb-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .bb-card{border:3px solid var(--night);border-radius:18px;padding:16px 6px;background:#fff;color:var(--night);line-height:1.3;font-size:15px;text-align:center}
  .bb-card b{display:block;font:900 clamp(30px,4vw,52px)/1 'Fraunces',serif;margin-bottom:6px}
  .bb-card.c300{background:#ffce47}.bb-card.c500{background:var(--pink)}
  button.bb-card:disabled{cursor:default}
  button.bb-card.none:disabled{background:#eee2c8;color:#5d5a5f;border-style:dashed}
  button.bb-card.dim:disabled{opacity:.35}
  .bb-chips{display:flex;flex-wrap:wrap;gap:8px;max-height:30vh;overflow-y:auto}
  .bb-chip{display:inline-flex;align-items:center;gap:7px;border-radius:999px;background:#fff;border:2px solid #d9ccb0;padding:4px 13px 4px 7px;font-weight:700;font-size:16px;max-width:100%}
  .bb-chip img{display:block;width:32px;height:32px}
  .bb-chip.on{background:#ffce47;border-color:var(--night)}
  .bb-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .bb-table{list-style:none;display:grid;gap:7px;padding:0;margin:0}
  .bb-table.two{grid-auto-flow:column;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px}
  .bb-table li{display:grid;grid-template-columns:34px 42px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:50px;background:#fff;border-radius:13px;padding:5px 14px 5px 10px;color:var(--night)}
  .bb-table li.hide{background:#f0e4ca}
  .bb-table li.first{background:#ffce47}
  .bb-table li.me{outline:3px solid var(--pink)}
  .bb-table .rk{font:900 20px/1 'Fraunces',serif;text-align:center}
  .bb-table img{width:40px;height:40px;display:block}
  .bb-table .bb-av.crowned{margin-top:7px}
  .bb-table .nm{min-width:0;line-height:1.2}
  .bb-table .nm b{display:block;font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .bb-table .nm small{font-size:13px}
  .bb-table .sc{font:900 22px/1 'Fraunces',serif}
  .bb-table li:not(.hide){animation:sa-slide-up .4s ease-out}
  .bb-crown{position:absolute;z-index:3;left:50%;bottom:16%;width:min(46%,230px);transform:translateX(-50%);text-align:center}
  .bb-crown img{display:block;width:100%;overflow:visible;animation:bb-jump .6s ease-out 5}
  .bb-crown b{display:inline-block;margin-top:8px;background:var(--night);color:#ffce47;border-radius:12px;padding:5px 16px;font:900 24px/1.2 'Fraunces',serif;max-width:100%;overflow-wrap:anywhere}
  .bb-strip{display:flex;align-items:center;gap:12px;background:var(--night);border:2px solid var(--pink);border-radius:16px;padding:6px 16px 6px 10px;margin-bottom:14px;color:var(--paperlight)}
  .bb-strip img{display:block;width:92px;height:70px}
  .bb-strip-main{flex:1;min-width:0}
  .bb-strip-main>div:first-child{display:flex;justify-content:space-between;gap:12px;margin-bottom:6px}
  .bb-strip-main b{font:700 18px/1.15 'Fraunces',serif}
  .bb-strip-main .bb-bar{height:16px}
  .bb-sticky{position:sticky;top:6px;z-index:20;display:flex;align-items:center;gap:11px;background:var(--night);border:2px solid var(--pink);border-radius:16px;padding:7px 10px 7px 7px;margin-bottom:16px;color:var(--paperlight);box-shadow:0 6px 16px #0008}
  .bb-sticky b{font-size:16px}
  .bb-time{flex:none;width:50px;height:50px;border-radius:12px;display:grid;place-items:center;background:#ffce47;color:var(--night);font:900 24px/1 'Fraunces',serif}
  .bb-time.urgent{background:var(--orange)}
  .bb-peek img{display:block;width:74px;height:56px;animation:bb-breathe 2.6s ease-in-out infinite;transform-origin:50% 100%}
  .bb-bet{background:var(--paperlight);color:var(--night);border-radius:18px;padding:12px;margin-bottom:16px;display:grid;gap:9px}
  .bb-bet p{margin:0;font-size:17px;line-height:1.35}
  .bb-bet .bb-hint{font-size:15px}
  .bb-bet .bb-hint:empty{display:none}
  .bb-bet .bb-cards{gap:9px}
  .bb-bet .bb-card{padding:9px 4px;border-radius:14px;font-size:14px;line-height:1.25}
  .bb-bet .bb-card b{font-size:27px;margin-bottom:3px}
  .bb-bet .bb-card.on{outline:4px solid var(--night);outline-offset:2px;transform:translateY(-2px)}
  .bb-bet button.bb-card.dim{opacity:.5}
  .bb-rules{list-style:none;padding:0;margin:0;display:grid;gap:10px}
  .bb-screen .bb-rules{gap:4px}
  .bb-screen .bb-rules img,.bb-screen .bb-rules .bb-av img:first-child{height:60px}
  .bb-rules li{display:grid;grid-template-columns:76px minmax(0,1fr);gap:14px;align-items:center}
  .bb-rules img{display:block;width:74px;height:72px;margin:auto}
  .bb-rules .bb-av{width:64px;margin-inline:auto}
  .bb-rules .bb-av img:first-child{width:64px;height:64px}
  .bb-side .bb-rules p{font-size:19px;line-height:1.35}
  .bb-phone .bb-side .bb-rules p{font-size:17px}
  .bb-mini{display:flex;justify-content:center}
  .bb-mini i{width:32px;height:44px;margin-inline:-3px;border:2px solid var(--night);border-radius:7px;display:grid;place-items:center;background:#fff;font:900 13px/1 'Fraunces',serif;transform:rotate(-9deg)}
  .bb-mini i.c300{background:#ffce47;transform:translateY(-4px)}.bb-mini i.c500{background:var(--pink);transform:rotate(9deg)}
  .bb-phone{background:var(--paperlight);color:var(--night);border-radius:22px;overflow:hidden}
  .bb-phone .bb-stage{min-height:230px;height:230px}
  .bb-phone .bb-stage.tall{height:284px}
  .bb-phone .bb-gob{bottom:4%;width:178px;left:67%}
  .bb-phone .bb-say{top:70px;font-size:15px;max-width:42%}
  .bb-phone .bb-side{padding:18px 16px 22px;gap:14px}
  .bb-phone .bb-side h2{font-size:27px}
  .bb-phone .bb-crown{width:120px;bottom:10%}
  .bb-answer{list-style:none;margin:0;padding:0}
  .bb-answer li{background:#fff;border-radius:14px;padding:13px 15px;font-size:16px;line-height:1.45}
  .bb-answer b{display:block;font-size:19px;line-height:1.3;margin:5px 0}
  .bb-tag{display:inline-block;align-self:flex-start;background:var(--night);color:#ffce47;border-radius:10px;padding:6px 14px;font-weight:700;font-size:16px}
  .bb-choose{background:#fff5df;color:#14183d;border-radius:20px;padding:14px;width:100%;max-width:400px;text-align:center}
  .bb-choose p{margin:0;font-size:18px}.bb-choose .small{font-size:14px;margin-top:8px}
  .bb-choose>div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin-top:10px}
  .bb-choose button{padding:3px;min-height:52px;border:3px solid transparent;border-radius:14px;background:#fff}
  .bb-choose button[aria-pressed=true]{border-color:#14183d;background:#ffce47}
  .bb-choose button:disabled{opacity:.28;filter:grayscale(1);cursor:default}
  .bb-choose img{display:block;width:100%;aspect-ratio:1}
  @media(max-width:860px){.bb-screen{grid-template-columns:minmax(0,1fr)}.bb-screen .bb-stage{height:320px}.bb-gob{width:230px;left:62%}.bb-table.two{grid-auto-flow:row;grid-template-columns:minmax(0,1fr);grid-template-rows:none!important}}
  @keyframes bb-breathe{50%{transform:scale(1.02,.975)}}
  @keyframes bb-hurt{25%{transform:translateX(-16px) rotate(-6deg)}75%{transform:translateX(16px) rotate(6deg)}}
  @keyframes bb-laugh{50%{transform:translateY(-9px)}}
  @keyframes bb-jump{50%{transform:translateY(-22px)}}
  @keyframes bb-pop{0%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(1.2)}75%{opacity:1;transform:translateY(-20px)}100%{opacity:0;transform:translateY(-60px)}}
  @media(prefers-reduced-motion:reduce){.bb *,.bb{animation:none!important;transition:none!important}}
`;
export default bossCss;
