// Boss Battle: the whole class fights the Grammar Goblin together, and every
// student also collects their own damage score for the leaderboard.
//
// Flow of phases (room.mode === "boss"):
//   lobby → intro → question → reveal → boss → question → … → boss → end
//
// Extra room data:
//   answers[name]: + bet (100 | 300 | 500), sent together with the answer
//   boss:  { hp, max, n, ko, limits, round }   written by the teacher's screen
//   players[name]: + used { 300, 500 }, charged, wrong [question indexes]
import { checkAnswer } from "./utils.js";
import { countRound } from "./skills.js";

export const BETS = [
  { v: 100, label: "Not sure" },
  { v: 300, label: "Pretty sure" },
  { v: 500, label: "Very sure" },
];

export const BET_SECONDS = 10; // extra time on every question, to make a bet
const HP_PER_ANSWER = 130; // goblin health for each student, each round
const roundTo100 = (n) => Math.max(100, Math.round(n / 100) * 100);

export const isBoss = (room) => room?.mode === "boss";

// How many of each card a student gets. 100s never run out.
export const cardLimits = (rounds) => ({ 300: Math.round(rounds * 0.4), 500: Math.round(rounds * 0.3) });
export const cardsLeft = (room, player, bet) =>
  bet === 100 ? Infinity : Math.max(0, (room?.boss?.limits?.[bet] || 0) - (player?.used?.[bet] || 0));

export function newBoss(playerCount, rounds) {
  const n = Math.max(1, playerCount);
  const max = roundTo100(n * rounds * HP_PER_ANSWER);
  return { hp: max, max, n, ko: 0, limits: cardLimits(rounds), round: null };
}

// The bet a student really made: their card if they still have it, else 100.
export const betFor = (room, name) => {
  const b = Number(room?.answers?.[name]?.bet);
  return (b === 300 || b === 500) && cardsLeft(room, room.players?.[name], b) > 0 ? b : 100;
};
export const hitFor = (room, name) => betFor(room, name) * (room?.players?.[name]?.charged ? 2 : 1);

// Score one round. Returns the parts of the room that change.
export function scoreBossRound(room) {
  const q = room.currentQ;
  const answers = room.answers || {};
  const players = { ...(room.players || {}) };
  const names = Object.keys(players);
  let boss = { ...room.boss };

  // Students who joined late make the goblin stronger, for the rounds that are left
  if (names.length > boss.n) {
    const extra = roundTo100((names.length - boss.n) * (room.questions.length - room.qIndex) * HP_PER_ANSWER);
    boss = { ...boss, n: names.length, max: boss.max + extra, hp: boss.hp + extra };
  }

  const hits = [];
  let heal = 0;
  const results = []; // true or false for everyone who answered
  names.forEach(name => {
    const p = players[name];
    const answered = answers[name] !== undefined;
    const given = answers[name]?.v ?? answers[name];
    const correct = answered && checkAnswer(given, q);
    if (answered) results.push(correct);
    const bet = betFor(room, name);
    const dmg = correct ? hitFor(room, name) : 0;
    const streak = correct ? (p.streak || 0) + 1 : 0;
    if (correct) hits.push({ name, dmg });
    else if (answered) heal += bet / 2; // no answer = no healing
    players[name] = {
      ...p,
      score: (p.score || 0) + dmg,
      streak,
      correct,
      charged: correct && streak % 3 === 0, // 3 in a row: the next hit is double
      used: bet === 100 ? (p.used || null) : { ...(p.used || {}), [bet]: (p.used?.[bet] || 0) + 1 },
      wrong: correct ? (p.wrong || []) : [...(p.wrong || []), room.qIndex],
      nAnswered: (p.nAnswered || 0) + (answered ? 1 : 0),
      nCorrect: (p.nCorrect || 0) + (correct ? 1 : 0),
      maxStreak: Math.max(p.maxStreak || 0, streak),
      lastHit: dmg,
    };
  });
  hits.sort((a, b) => b.dmg - a.dmg);
  const total = hits.reduce((s, h) => s + h.dmg, 0);
  const hp = Math.min(boss.max, Math.max(0, boss.hp - total + heal));
  const ko = hp === 0;
  return { players, stats: countRound(room.stats, room.qIndex, results), boss: { ...boss, hp, ko: boss.ko + (ko ? 1 : 0), round: { hits, total, heal, ko } } };
}

// Knocked out before the last question? He gets up again with half his health,
// so the class still plays every question.
export const reviveBoss = (boss) => (boss?.hp === 0 ? { ...boss, hp: roundTo100(boss.max / 2), back: true } : { ...boss, back: false });

// Final table. Equal scores share a place (1, 1, 3…).
export function bossTable(players) {
  const rows = Object.entries(players || {}).map(([name, p]) => ({
    name, score: p.score || 0, right: p.nCorrect || 0, streak: p.maxStreak || 0,
  })).sort((a, b) => b.score - a.score || b.right - a.right || a.name.localeCompare(b.name));
  return rows.map(r => ({ ...r, rank: 1 + rows.filter(x => x.score > r.score).length }));
}

// Every student gets an animal, always the same one for the same name.
const ANIMALS = ["wolf", "shark", "tiger", "eagle"];
export const animalFor = (name) => ANIMALS[[...String(name)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % 4];

// The goblin's own grammar is always wrong. That's the joke.
export const GOBLIN_LINES = {
  intro: ["You no can beat me!"],
  back: ["Me is back! Me was only sleeping."],
  hurt: ["Ouch! That hurted!", "Stop to hit me!", "No fair! You was studying!"],
  laugh: ["Ha ha! Delicious mistake!", "I feels more stronger!", "Mmm. Me love wrong answers!"],
  low: ["I are not feeling good…", "Please, no more verbs!"],
  ko: ["Ow! Me see stars!"],
  beaten: ["Me lose… You is too clever."],
  win: ["Me win! Me is champion!"],
};
export const goblinLine = (kind, seed = 0) => { const l = GOBLIN_LINES[kind]; return l[seed % l.length]; };
