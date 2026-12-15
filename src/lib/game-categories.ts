export const GAME_CATEGORIES = [
  { id: "numbers", en: "Numbers and Maths", hi: "संख्याएँ और गणित", icon: "🔢", world: "meadow", domains: ["cognitive"] },
  { id: "writing", en: "Writing and Tracing", hi: "लेखन और रेखांकन", icon: "✏️", world: "night-sky", domains: ["physical", "language"] },
  { id: "sorting", en: "Drag, Match and Sort", hi: "खींचें, मिलाएँ और छाँटें", icon: "🧺", world: "toy-room", domains: ["cognitive"] },
  { id: "language", en: "Letters, Words and Language", hi: "अक्षर, शब्द और भाषा", icon: "🔤", world: "library-tree", domains: ["language"] },
  { id: "art", en: "Colours, Shapes and Art", hi: "रंग, आकार और कला", icon: "🎨", world: "studio", domains: ["creative", "cognitive"] },
  { id: "puzzles", en: "Memory, Logic and Puzzles", hi: "याददाश्त और पहेलियाँ", icon: "🧩", world: "puzzle-meadow", domains: ["cognitive"] },
  { id: "world", en: "World Around Me and Early Science", hi: "मेरी दुनिया और विज्ञान", icon: "🌍", world: "jungle-ocean", domains: ["cognitive", "creative"] },
  { id: "feelings", en: "Life Skills and Feelings", hi: "जीवन कौशल और भावनाएँ", icon: "💛", world: "cosy-home", domains: ["social-emotional"] },
  { id: "music", en: "Music, Rhythm and Stories", hi: "संगीत, लय और कहानियाँ", icon: "🎵", world: "stage", domains: ["creative", "language"] },
] as const;

export const SKILL_DOMAINS = [
  { id: "physical", en: "Physical", hi: "शारीरिक", icon: "✋" },
  { id: "cognitive", en: "Cognitive", hi: "सोच और समझ", icon: "🧩" },
  { id: "language", en: "Language", hi: "भाषा", icon: "🔤" },
  { id: "social-emotional", en: "Social-emotional", hi: "सामाजिक और भावनात्मक", icon: "💛" },
  { id: "creative", en: "Creative and sensory", hi: "रचनात्मक और संवेदी", icon: "🎨" },
] as const;

export type SkillDomain = (typeof SKILL_DOMAINS)[number]["id"];

export const GAME_THEMES = [
  { id: "Community Helpers", en: "Community Helpers", hi: "सामुदायिक सहायक", icon: "🧑‍⚕️" },
  { id: "Environment", en: "Environment", hi: "पर्यावरण", icon: "🌿" },
  { id: "Patterns", en: "Patterns", hi: "पैटर्न", icon: "🔷" },
  { id: "Health and Hygiene", en: "Health and Hygiene", hi: "स्वास्थ्य और स्वच्छता", icon: "🧼" },
  { id: "Language", en: "Language", hi: "भाषा", icon: "💬" },
  { id: "Socio-Emotional", en: "Socio-Emotional", hi: "सामाजिक-भावनात्मक", icon: "💛" },
  { id: "Maths Intelligence", en: "Maths Intelligence", hi: "गणित बुद्धि", icon: "🔢" },
  { id: "Memory Building", en: "Memory Building", hi: "स्मृति विकास", icon: "🧠" },
  { id: "Tactile", en: "Tactile", hi: "स्पर्श खेल", icon: "🖐️" },
] as const;

export type GameTheme = (typeof GAME_THEMES)[number]["id"];

export const GAME_TEMPLATES = [
  "tap-select",
  "drag-match",
  "drag-sort",
  "count-tap",
  "trace",
  "sequence-order",
  "memory-flip",
  "odd-one-out",
  "jigsaw",
  "pop-bubbles",
  "paint-fill",
  "sound-pad",
  "story-branch",
  // Prompt B new engines:
  "scale",
  "magnet",
  "shop",
  "grow",
  "travel",
  "dressup",
  "mirror",
  "path-guide",
  "open-ended",
] as const;

export type GameTemplate = (typeof GAME_TEMPLATES)[number];
