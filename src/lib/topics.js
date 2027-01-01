// The sections on the topic list, for "Pick a game" and "Practise solo".
// To move a topic to Grammar or Writing, add its key to the list below. Every
// topic that is not in another section goes to Everyday Topics.
import { QUESTION_BANK } from "../data/questions.js";
import { PICTURE_ROOMS } from "../data/pictures.js";

const GRAMMAR = new Set(["verb_tenses", "present_perfect", "past_continuous", "subject_verb_agreement", "countable_uncountable", "irregular_verbs", "articles", "prepositions", "asking_questions", "verb_patterns", "comparatives_superlatives"]);
const WRITING = new Set(["emails", "reports", "paragraphs", "paraphrasing", "topic_sentences"]);

export const cleanLabel = (l) => l.replace(/^[^\w]+\s*/, "");
// The full name, e.g. "Academic Reports". Inside its own section a topic can use its short name.
export const topicName = (key) => (QUESTION_BANK[key] ? cleanLabel(QUESTION_BANK[key].label) : "");

const all = Object.entries(QUESTION_BANK).filter(([k]) => k !== "stress_battle");
const sorted = [...all].sort((a, b) => cleanLabel(a[1].label).localeCompare(cleanLabel(b[1].label)));
const other = ([k, t]) => !GRAMMAR.has(k) && !WRITING.has(k) && !t.song && !t.academic && !t.picture;

export const TOPIC_SECTIONS = [
  { id: "grammar", name: "Grammar", emoji: "📘", accent: "var(--sun)", topics: sorted.filter(([k]) => GRAMMAR.has(k)) },
  { id: "everyday", name: "Everyday Topics", emoji: "☕", accent: "var(--plum)", topics: sorted.filter(other) },
  // Picture Vocabulary keeps the order of the levels, not A–Z
  { id: "pictures", name: "Picture Vocabulary", emoji: "🖼️", accent: "var(--leaf)", rooms: PICTURE_ROOMS, topics: all.filter(([, t]) => t.picture) },
  { id: "writing", name: "Writing", emoji: "✍️", accent: "#ff9a3d", topics: sorted.filter(([k]) => WRITING.has(k)) },
  { id: "songs", name: "Songs", emoji: "🎵", accent: "var(--cobalt)", topics: sorted.filter(([, t]) => t.song) },
  // Academic Foundations is for advanced students. It keeps the order of the question bank, not A–Z
  { id: "academic", name: "Academic Foundations (adv)", emoji: "🏛️", accent: "#ff5fa8", topics: all.filter(([, t]) => t.academic) },
].filter(s => s.topics.length);

export const SOLO_SECTIONS = TOPIC_SECTIONS.filter(s => s.id !== "songs"); // songs need the teacher's screen
// A–Z list of the student's saved topics
export const savedTopics = (keys) => sorted.filter(([k, t]) => !t.song && keys.includes(k));
