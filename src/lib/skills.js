// Study tips: works out which skill a question practises, so the game can tell
// each student what to study next.
//
// Most questions have no skill label, so skillOf() reads the explanation. The first
// rule that matches wins, so clear, specific rules come first. When nothing
// matches, it returns a general skill (or null) instead of guessing.
// To label a question yourself, add  skill: "articles"  to it in questions.js.

export const SKILLS = {
  agreement: { name: "Subject–verb agreement", tip: "The verb must match the subject. Add -s after he, she and it.", eg: "She works here. They work here." },
  present: { name: "The present simple and continuous", tip: "Use the simple form for habits and facts. Use be + -ing for now.", eg: "I work in a bank. I am working from home today." },
  perfect: { name: "The present perfect", tip: "Use have or has + past participle to connect the past with now.", eg: "I have lived here for two years." },
  pastcont: { name: "The past continuous", tip: "Use was or were + -ing for an action in progress in the past.", eg: "I was cooking when you called." },
  usedto: { name: "Used to (past habits)", tip: "Use “used to” + base verb for past habits. After “did”, write “use to”.", eg: "I used to smoke. Did you use to smoke?" },
  past: { name: "The simple past", tip: "Use the past form for finished actions. After did or didn’t, use the base verb.", eg: "I went out. I didn’t go home." },
  irregular: { name: "Irregular verbs in the simple past", tip: "Learn verbs with the same pattern together, five at a time.", eg: "buy → bought, think → thought, bring → brought" },
  conditional: { name: "Conditionals (if sentences)", tip: "Don’t use “will” or “would” straight after “if”.", eg: "If it rains, we will stay home." },
  passive: { name: "The passive", tip: "Use the verb “be” + past participle.", eg: "The house was built in 1990." },
  modals: { name: "Modal verbs", tip: "After can, must, should, will and might, use the base verb.", eg: "You should see a doctor." },
  verbpattern: { name: "Verb + -ing or to", tip: "Some verbs take -ing and some take to. Learn them in pairs. After a preposition, use -ing.", eg: "I enjoy reading. I want to read." },
  articles: { name: "Articles (a, an, the)", tip: "Use a or an the first time you mention one thing. Use the when we know which one.", eg: "I saw a dog. The dog was big." },
  preposition: { name: "Prepositions", tip: "Learn prepositions together with the word before or after them.", eg: "interested in, depend on, on Monday" },
  comparative: { name: "Comparatives and superlatives", tip: "Use -er or more, but never both together.", eg: "bigger, more expensive, the best" },
  nouns: { name: "Plurals and countable nouns", tip: "Use many with plural nouns. Use much with nouns you can’t count.", eg: "many books, much information" },
  wordform: { name: "Word forms", tip: "Check if you need a noun, a verb, an adjective or an adverb.", eg: "a beautiful song, she sings beautifully" },
  relative: { name: "Relative clauses (who, which, that)", tip: "Use who for people, which for things, and where for places.", eg: "The woman who lives next door is kind." },
  linking: { name: "Linking words", tip: "Check what comes next. Although + sentence, despite + noun or -ing.", eg: "Although it rained, we went out." },
  wordorder: { name: "Word order", tip: "Start with subject + verb + object. In questions, put the helping verb first.", eg: "She likes tea. Does she like tea?" },
  questions: { name: "Asking questions", tip: "Use do, does or did + subject + base verb. With be, can and have, put that verb first.", eg: "Where do you live? Can you help me?" },
  grammar: { name: "Finding grammar mistakes", tip: "Read the sentence slowly. Check the verb first, then the small words.", eg: "He go to school. → He goes to school." },
  idioms: { name: "Idioms", tip: "Learn each idiom as one piece, with a sentence about your own life.", eg: "I’m on the fence about the new job." },
  stress: { name: "Word stress", tip: "Say the word aloud and make one part longer and louder.", eg: "PHO-to, pho-TO-gra-pher" },
  organising: { name: "Organising ideas", tip: "Look for time words and linking words. They show what comes first and next.", eg: "First… After that… Finally…" },
  paraphrasing: { name: "Paraphrasing", tip: "Change the words and the order, but keep the same meaning.", eg: "very crowded → full of people" },
  topicsentence: { name: "Topic sentences", tip: "Ask: what are all the sentences about? The first sentence should say that.", eg: "Sydney is a great city to visit." },
  emails: { name: "Email phrases", tip: "Learn the phrases for starting and ending an email.", eg: "I look forward to hearing from you." },
  confused: { name: "Words that are easy to confuse", tip: "Write the two words together, with one example for each.", eg: "It’s raining. The dog ate its food." },
  reported: { name: "Reported speech", tip: "The verb often moves one step into the past.", eg: "“I will come.” → She said she would come." },
  verbs: { name: "Verb forms and tenses", tip: "Look at the time words first. Then choose the verb form.", eg: "Yesterday I went. Every day I go." },
  acTopic: { name: "Academic topic sentences", tip: "Name the topic and make one clear point about it. Don’t use a single fact or a very general claim.", eg: "Weak privacy rules create two risks for students." },
  acParts: { name: "The parts of a report", tip: "Learn the job of each section. A conclusion never has new information.", eg: "Purpose → scope → method → findings → recommendations" },
  acRecs: { name: "Recommendations", tip: "Say who should do what, and when. Link each one to a finding.", eg: "The library should run AI workshops before Term 2." },
  acStyle: { name: "Formal report style", tip: "Avoid contractions, “I think” and claims that are too strong.", eg: "The results suggest that training is effective." },
  acPatch: { name: "Paraphrasing without patchwriting", tip: "Change the structure, not only the words. Then add the citation.", eg: "Read → cover → write → check → cite" },
  acMeaning: { name: "Keeping the author’s meaning", tip: "Keep careful words such as may, some and suggests. Don’t add new ideas.", eg: "“may help some staff” → “could benefit certain employees”" },
  acOrder: { name: "Paragraph structure", tip: "Look for reference words (this, such, these). They point back to an earlier sentence.", eg: "Topic sentence → evidence → example → conclusion" },
  acLink: { name: "Linking ideas", tip: "Use although + subject + verb, and despite + noun. Use a full stop or a semicolon before however.", eg: "Despite its cost, the tool is popular." },
  acUnity: { name: "One main idea in each paragraph", tip: "Check that every sentence supports the topic sentence. Explain what the evidence means.", eg: "This suggests that access is the main barrier." },
  acFormat: { name: "Harvard AGPS citation format", tip: "No comma between name and year. Use “and”, not “&”. Use et al. for three or more authors.", eg: "(Lee 2023, p. 12), (Patel and Rossi 2023)" },
  acIntegrate: { name: "Adding citations to a sentence", tip: "Use “According to” or a reporting verb, but not both. The full stop goes after the bracket.", eg: "Lee (2023) argues that … / … (Lee 2023)." },
  acQuote: { name: "Quotations", tip: "Use single quotation marks and a page number. Quote only when the exact words matter.", eg: "Lee (2023, p. 8) calls it ‘a turning point’." },
  vocab: { name: "Vocabulary", tip: "Write the new words in a notebook, with one sentence for each word.", eg: "reliable: My car is old, but it is reliable." },
};

const RULES = [
  ["vocab", /article is a (written|piece)|'(raise|rise|lie|lay|borrow|lend|bring|take|say|tell|make|do|hear|listen|see|watch|look)' (means|needs an object|is transitive)|'too' means/],
  ["wordorder", /frequency adverbs?|adverb (comes|goes)|inversion|statement (word )?order|word order/],
  ["reported", /reported speech|indirect speech/],
  ["wordform", /personal feelings|how (a person|people|someone) feels?/],
  ["idioms", /\bidiom(s|atic)?\b/],
  ["agreement", /third[- ]person|subject[-– ]verb|verb must (also )?be (plural|singular)|(plural|singular),? (so|and) (it |the verb )?(needs|takes|requires|uses|use)\b|(is|are) (a )?(plural|singular)( noun)?,? (so|requiring|and (needs|takes))|(takes?|needs?|requires?|uses?) (a )?(singular|plural) verb|with (he|she|it|'she'|'he'|'it')\b.*\b(becomes|add|adds|needs|takes)\b|there (is|are)' (with|for|before)|agree(s|ment)? with the subject|so use '(is|are|has|have|does|doesn't|don't)'|(he|she|it) (needs|takes) (the )?-s/],
  ["conditional", /conditional|\bif[- ]clause|after 'if'|unless/],
  ["passive", /\bpassive/],
  ["usedto", /(after|with) '(didn't )?used? to' (we )?use|^'(used|didn't use) to' (is followed|takes)|used to (for|describes)|used to' (for|describes|\+|expresses|means|is for|\(|refers|shows|is used)|'(used|use) to' ?\+|past habits?|'use to'/],
  ["verbs", /past perfect/],
  ["perfect", /present perfect|past participles?\b|past participle in present|after '?(have|has|had|'ve)\b|past participle of|'have (never|just|already|ever)|have\/has|has\/have|since' (is used |is |takes |\+|=|for |with )|'has (been|gone) to'|'for' (is used )?(with|\+|=|shows|gives) (a )?(duration|period|length)/],
  ["pastcont", /past continuous|'(was|were)' with|was\/were \+|(was|were) \+ -?ing|in progress in the past/],
  ["present", /present simple|simple present|present continuous|state verb|stative/],
  ["past", /the past of '|is past, so|'yesterday'|'last (week|year|night|month|summer)'|after ('?did(n't)?'?|the auxiliary 'did')|(simple past|past simple)|past tense|past form|finished (time|action)|irregular/],
  ["comparative", /comparative|superlative|as \.\.\. as|as … as|'more' and/],
  ["modals", /\bmodal|after '?(can|could|must|should|might|may|will|would|can't|won't)\b/],
  ["verbpattern", /gerund|-ing form|infinitive|\+ -ing|followed by (the |an )?-ing|object \+ to|takes? -ing|verb \+ to\b|base (form|verb) after|'to' \+ (base )?verb|after '[^']*\bto',? (we )?use the base|'to' before the verb|after a preposition|base (form|verb): 'to /],
  ["articles", /(definite|indefinite|correct) article|use '(a|an|the)'|'(a|an)' (before|is used|with)|vowel sound|needs? '(a|an|the)'/],
  ["nouns", /uncountable|countable|after '?(many|two|three|four|several|few|these|those|both)'?|plural (form|noun)|use the plural|'(much|many|fewer|less)' (with|for|is used|goes|\+)|is always plural|no plural/],
  ["relative", /relative (clause|pronoun)|'who' (for|is used|refers)|'which' (for|is used|refers)|'whose'/],
  ["preposition", /preposition|arrive (at|in)|correct phrase is '[^']*\b(in|on|at|to|for|of|with|by|from|about)\b[^']*', not|'(in|on|at|to|for|of|with|by|from|about)' (is|with|for|before|after|not)\b|(use|say) '(in|on|at|for|of|with|by|from|about)'|, not '[^']*\b(in|on|at|to|for|of|with|by|from|about)'|we say '[^']*\b(in|on|at|to|for|of|with|by|from|about)\b[^']*',? not/],
  ["wordform", /\b(noun|adjective|adverb|verb) (is )?(needed|required)|(need|use|requires?) (the |a |an )?(noun|adjective|adverb)|\b(adjective|adverb|noun|verb) form|(is|are) (a |an )?(noun|verb|adjective|adverb)s?\b|(need|use|requires?|takes?) (a|an|the) (noun|adjective|adverb)\b|adverbs? (describe|modif)/],
  ["linking", /linking word|conjunction|'(although|despite|however|because of|in spite of|therefore|whereas)' (is|\+|introduces|needs|takes|shows|goes|means|joins|connects|links)/],
  ["wordorder", /word order|(goes|comes|go|placed) (before|after|between) (the )?(main |auxiliary )?(verb|noun|subject|adjective|object)|question structure|indirect question/],
];

// Extra rules for "Find the Mistake" questions only, tried when the rules above find nothing
const MISTAKE_RULES = [
  ["perfect", /'(for|since)'|'(for|since) (two|a|last|three)/],
  ["agreement", /with (the )?(plural |singular )?(subject )?('(i|we|you|they|he|she|it|this|these|the|a|my)\b|(i|we|you|they|he|she|it)\b)|(singular|plural) subject|subject '|is (a )?(singular|plural)|(singular|plural) '|'(they|we|he|she|it|i|you)' (takes|requires|needs)|\(it\)|no -s|add -s|without '?-?s\b|adds? '?-(e|ie)?s/],
  ["vocab", /collocation|spelling/],
  ["confused", /it's|different word|unrelated word|the correct word (here )?is|correct verb here|'(say|told|hardly)' (does|cannot|needs|means)|'\w+' means/],
  ["perfect", /participle/],
  ["nouns", /already plural|should be plural|one thing|needs the plural|plural of|be counted|countable|use '(many|much)'|singular after|the plural/],
  ["comparative", /not 'm(ore|ost) |'more' with|one out of many|'than'|as \w+ as|'more \w+er'|comparing/],
  ["wordform", /\badverb|\badjective|describes? (how|something|a feeling|a thing|the feeling|a person|the person)|\bnoun\b/],
  ["usedto", /'?used to'?/],
  ["linking", /'(when|while|because|so|but|although|if)'/],
  ["verbpattern", /base (form|verb)|\+ verb|-ing\b/],
  ["preposition", /'(in|on|at|to|for|of|with|by|from|about)'/],
];

// Topics that are about one skill
const TOPICS = [[/idiom/i, "idioms"], [/^\W*emails/i, "emails"], [/paraphras/i, "paraphrasing"], [/topic sentences/i, "topicsentence"]];

// Topics about grammar, and the skill to use when the explanation is not clear
const GRAMMAR_HOME = [[/present perfect/i, "perfect"], [/past continuous/i, "pastcont"], [/present habits/i, "present"]];
const GRAMMAR_ONLY = (k) => (["agreement", "usedto", "perfect"].includes(k) ? k : null);
const ASKS_GRAMMAR = /(correct|incorrect|wrong) (english |past |negative |reported )?(sentence|question|form|order|word order|sentences|grammar)|grammatically|' is (correct|incorrect|wrong)|correct word order|grammar mistake/i;

// "Find the Mistake": the wrong word and the right word, when exactly one word changes
const clean = (w) => String(w || "").toLowerCase().replace(/[‘’]/g, "'").replace(/^[^\w']+|[^\w']+$/g, "");
function wordPair(q) {
  if (q.type === "error_spotter") return [clean(q.errorWord), clean(q.answer)];
  if (q.type !== "spot_sentence" || !q.fix) return null;
  const a = String(q.answer).split(/\s+/).map(clean), b = String(q.fix).split(/\s+/).map(clean);
  const diff = a.length === b.length ? a.map((w, i) => [w, b[i]]).filter(([x, y]) => x !== y) : [];
  return diff.length === 1 ? diff[0] : null;
}
const BOTH = (words) => { const set = new Set(words.split(" ")); return (p) => set.has(p[0]) && set.has(p[1]); };
const sameVerb = [BOTH("am is are"), BOTH("was were"), BOTH("has have"), BOTH("do does"), BOTH("don't doesn't"), BOTH("isn't aren't"), BOTH("wasn't weren't"), BOTH("hasn't haven't")];
const PAIRS = [
  ["agreement", (p) => sameVerb.some(f => f(p))],
  ["articles", BOTH("a an the")],
  ["perfect", BOTH("for since")],
  ["comparative", BOTH("then than")],
  ["confused", BOTH("its it's")],
  ["nouns", BOTH("many much fewer less few little")],
  ["relative", BOTH("who which what that whose whom where")],
];
const prepPair = BOTH("in on at to for of with by from about into onto");

export function skillOf(q, topic = "") {
  if (q.skill && SKILLS[q.skill]) return q.skill;
  if (q.type === "song_words") return null;
  if (String(q.type).startsWith("picture_")) return "vocab";
  if (q.type === "stress_battle") return "stress";
  if (q.type === "story_builder") return "organising";
  const byTopic = TOPICS.find(([re]) => re.test(topic));
  if (byTopic) return byTopic[1];
  // In a grammar topic every question is about that grammar, never "vocabulary"
  const home = GRAMMAR_HOME.find(([re]) => re.test(topic))?.[1];
  if (q.type === "rearrange") return "wordorder";
  if (q.type === "hangman" || (!home && q.type === "word_match")) return "vocab";
  if (home && q.type === "fill_idiom") return "idioms";

  const text = String(q.explanation || "").toLowerCase().replace(/[‘’“”"]/g, "'");
  const find = (rules) => rules.find(([, re]) => re.test(text))?.[0];
  if (q.type === "error_spotter" || q.type === "spot_sentence") {
    const pair = wordPair(q);
    return (pair && PAIRS.find(([, test]) => test(pair))?.[0]) || find(RULES)
      || (pair && prepPair(pair) && "preposition") || find(MISTAKE_RULES) || "grammar";
  }
  const skill = find(RULES);
  if (!skill && /^\W*(paragraphs|reports)/i.test(topic)) return "organising";
  if (home) return (skill && skill !== "vocab" && skill !== "wordform" ? skill : null) || GRAMMAR_ONLY(find(MISTAKE_RULES)) || home;
  // A question about a correct sentence is about grammar, so look a little harder
  if (!skill && q.type !== "odd_one_out" && ASKS_GRAMMAR.test(String(q.question))) return find(MISTAKE_RULES) || "grammar";
  // Odd one out: "a car is a noun, the others are verbs" is about knowing the words
  return !skill || (q.type === "odd_one_out" && skill === "wordform") ? "vocab" : skill;
}

// ─── One student's advice at the end of a game ───────────────────────────────
const VERBS = ["agreement", "present", "perfect", "pastcont", "usedto", "past", "irregular", "conditional", "passive", "modals", "verbpattern", "reported"];
const GRAMMAR_TOPIC = /present|past|habits|paragraph|report|stress/i;

const count = (list) => list.reduce((m, k) => (k ? { ...m, [k]: (m[k] || 0) + 1 } : m), {});
const byMost = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1]);

const labelSkill = (k, topic, more) => {
  const cleanTopic = topic.replace(/^[^\p{L}]+/u, "");
  const name = k === "vocab" && cleanTopic && !GRAMMAR_TOPIC.test(topic) ? `Vocabulary: ${cleanTopic}` : SKILLS[k].name;
  return { ...SKILLS[k], key: k, name, ...more };
};

// questions: the ones that were scored. wrong: the ones this student missed.
// Returns null when there is nothing to say, or:
//   focus:  up to 2 skills with 2 or more mistakes [{ name, tip, eg, n }]
//   start:  one skill to begin with, when the mistakes were all different
//   strong: a skill with 2 or more questions and no mistakes
export function studyAdvice({ questions, wrong, topic = "", sawAll = true }) {
  const label = (k, n) => labelSkill(k, topic, { n });
  const missed = byMost(count(wrong.map(q => skillOf(q, topic))));
  const all = count(questions.map(q => skillOf(q, topic)));
  let focus = missed.filter(([, n]) => n >= 2).slice(0, 2);
  if (!focus.length) {
    // One mistake each on two or more verb skills is still a pattern
    const verbs = missed.filter(([k]) => VERBS.includes(k)).length;
    if (verbs >= 2) focus = [["verbs", verbs]];
  }
  const strong = sawAll ? byMost(all).find(([k, n]) => n >= 2 && !missed.some(([m]) => m === k)) : null;
  if (!missed.length && !strong) return null;
  return {
    focus: focus.map(([k, n]) => label(k, n)),
    start: !focus.length && missed.length ? label(...missed[0]) : null,
    strong: strong ? label(...strong) : null,
  };
}

// ─── The whole class ─────────────────────────────────────────────────────────
// stats: { [question index]: { a: how many answered, w: how many were wrong } }
export function classSummary({ questions, stats, topic = "" }) {
  const rows = Object.entries(stats).map(([i, s]) => ({ q: questions[i], a: s?.a || 0, w: s?.w || 0 })).filter(r => r.q && r.a);
  const skills = {};
  rows.forEach(({ q, a, w }) => {
    const k = skillOf(q, topic);
    if (!k) return;
    const s = skills[k] || (skills[k] = { a: 0, w: 0 });
    s.a += a; s.w += w;
  });
  const list = Object.entries(skills).map(([k, s]) => labelSkill(k, topic, { ...s, rate: s.w / s.a }));
  const few = Math.min(2, Math.max(1, ...rows.map(r => r.a))); // with one student, one mistake counts
  const needs = list.filter(s => s.w >= 2 && s.rate >= 0.3).sort((x, y) => y.w * y.rate - x.w * x.rate).slice(0, 3);
  return {
    needs,
    strong: list.filter(s => s.a >= 3 && s.rate <= 0.2).sort((x, y) => x.rate - y.rate || y.a - x.a)[0] || null,
    hardest: rows.filter(r => r.w >= few && r.w / r.a >= 0.5 && skillOf(r.q, topic)).sort((x, y) => y.w / y.a - x.w / x.a || y.w - x.w).slice(0, 3),
  };
}

// Counts for one question, saved by the teacher's screen after each round
export const countRound = (stats, index, correctList) => ({
  ...(stats || {}), [index]: { a: correctList.length, w: correctList.filter(c => !c).length },
});
