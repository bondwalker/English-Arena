// Picture Vocabulary: turns a level (data/pictures.js) into questions for the game.
import { PICTURE_LEVELS } from "../data/pictures.js";
import { shuffle } from "./utils.js";

export const PICTURE_MODES = [
  { v: "picture_choose", label: "Choose the word", desc: "See a picture, tap its name" },
  { v: "picture_find", label: "Find the picture", desc: "See a word, tap its picture" },
  { v: "picture_type", label: "Type the word", desc: "See a picture, spell its name (harder)" },
  { v: "mixed", label: "Mixed", desc: "A mix of all three" },
];
const TYPES = ["picture_choose", "picture_find", "picture_type"];
export const isPicture = (q) => TYPES.includes(q?.type);
export const pictureLabel = (type) => PICTURE_MODES.find(m => m.v === type)?.label || "";
export const pictureWord = (q, word = q.answer) => PICTURE_LEVELS[q.level].words.find(w => w.word === word);

const ASK = { picture_choose: () => "What is this called?", picture_find: (w) => `Find the ${w}.`, picture_type: () => "Type the name of this thing." };
const ASK_PROBLEM = { ...ASK, picture_choose: () => "What is the problem here?", picture_type: () => "Type the problem." };
const SECONDS = { picture_choose: 20, picture_find: 20, picture_type: 40 };

function makeQuestion(level, w, type) {
  const others = shuffle(PICTURE_LEVELS[level].words.filter(o => o !== w)).slice(0, 3).map(o => o.word);
  return {
    type, level, question: (PICTURE_LEVELS[level].problem ? ASK_PROBLEM : ASK)[type](w.word), answer: w.word, def: w.def, ...(w.also ? { also: w.also } : {}), explanation: w.eg, time: SECONDS[type],
    ...(type === "picture_type" ? { accept: [w.word, ...(w.alt || [])] } : { options: shuffle([w.word, ...others]) }),
  };
}

// One game: every word in the level once, in a new order
export const pictureRound = (level, mode) =>
  shuffle(PICTURE_LEVELS[level].words).map(w => makeQuestion(level, w, TYPES.includes(mode) ? mode : shuffle(TYPES)[0]));

// What the topic lists need. A new round is made each time a game starts.
export const PICTURE_BANK = Object.fromEntries(Object.entries(PICTURE_LEVELS).map(([key, l]) =>
  [key, { label: l.label, picture: true, room: l.room, questions: TYPES.flatMap(t => l.words.map(w => makeQuestion(key, w, t))) }]));

// A correct answer is worth up to 500 extra points when it is fast
export const speedBonus = (q, left) => (isPicture(q) ? Math.round(50 * Math.min(1, Math.max(0, left || 0) / q.time)) * 10 : 0);

// "wooden spoon" -> "w_____ s____"
export const wordHint = (word) => word.split(" ").map(p => p[0] + p.slice(1).replace(/[a-z]/gi, "_"));
