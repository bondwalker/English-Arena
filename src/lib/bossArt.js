// Game artwork (public/art): Champiom the goblin, the 20 fantasy avatars (Boss Battle)
// and the 20 blob avatars (Solo and Teams).
// Goblin moods: idle | angry | low (worried) | hurt (shocked) | laugh (victorious) | beaten.
// Avatar moods: idle | happy | panic.
export const AVATARS = [
  "wizard", "knight", "elf", "witch", "dragon", "phoenix", "ice-elemental", "cyclops", "forest-spirit", "dwarf",
  "merperson", "cosmic-sorcerer", "unicorn", "pumpkin-sprite", "mushroom-person", "genie", "cat-rogue", "bat-vampire", "gargoyle", "fairy",
];
export const goblinImg = (mood = "idle") => `/art/goblin/${mood}.webp`;
export const goblinHead = (mood = "idle") => `/art/goblin/${mood}-head.webp`; // only idle, angry and low
export const avatarImg = (avatar, mood = "idle") => `/art/avatars/${avatar}-${mood}.webp`;
// Solo and Teams use the blobs. Each blob is a partner of the fantasy avatar in the same place
// in the list, so a player keeps one saved avatar and it stays unique if the teacher changes mode.
// Blob moods: default | thinking | excited | celebrating | disappointed | confused.
const BLOBS = [
  "blue-quiff", "coral-glasses", "green-bowtie", "plum-glasses", "lemon-quiff", "orange-glasses", "blue-jelly", "pink-heart", "mint-freckles", "raspberry-moustache",
  "aqua-zigzag", "indigo-cloud", "marshmallow", "amber-beanie", "rose-flower", "teal-headphones", "peach-cap", "lavender-tuft", "pistachio", "lilac-topknot",
];
export const blobName = (avatar) => BLOBS[Math.max(0, AVATARS.indexOf(avatar))];
export const blobImg = (avatar, mood = "default") => `/art/blobs/${blobName(avatar)}-${mood}.webp`;
export const CROWN = "/art/crown.webp";

const hash = (name) => [...String(name)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);

// Give a new student an avatar that nobody else in the room has, while there are some left
export function pickAvatar(players, name) {
  if (players?.[name]?.avatar) return players[name].avatar;
  const taken = new Set(Object.values(players || {}).map(p => p?.avatar));
  const free = AVATARS.filter(a => !taken.has(a));
  const from = free.length ? free : AVATARS;
  return from[hash(name) % from.length];
}
// If two students joined at the same moment and got the same avatar, change one of them
export function uniqueAvatars(players) {
  const out = {};
  Object.entries(players || {}).forEach(([name, p]) => {
    const used = new Set(Object.values({ ...players, ...out }).map(o => o.avatar));
    const spare = AVATARS.some(a => !used.has(a)); // with more than 20 students, sharing is fine
    const clash = !AVATARS.includes(p.avatar) || spare && Object.values(out).some(o => o.avatar === p.avatar);
    out[name] = clash ? { ...p, avatar: pickAvatar({ ...players, ...out, [name]: { ...p, avatar: null } }, name) } : p;
  });
  return out;
}
export const avatarOf = (players, name) => {
  const a = players?.[name]?.avatar;
  return AVATARS.includes(a) ? a : AVATARS[hash(name) % AVATARS.length];
};

// Load a student's blob faces early, so the reactions show straight away
export const preloadBlob = (avatar) => ["thinking", "excited", "celebrating", "disappointed", "confused"].forEach(m => { new Image().src = blobImg(avatar, m); });

// Load the goblin's faces early, so he doesn't blink when his mood changes
let loaded = false;
export function preloadGoblin() {
  if (loaded) return;
  loaded = true;
  ["idle", "angry", "low", "hurt", "laugh", "beaten"].forEach(m => { new Image().src = goblinImg(m); });
}
