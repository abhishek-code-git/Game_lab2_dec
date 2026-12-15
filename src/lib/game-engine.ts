import { z } from "zod";
import type { Language } from "@/lib/i18n";
import { buildExpandedTasks, type ExpandedTask } from "@/lib/expanded-games";

export type AgeBand = "2-3" | "3-4" | "4-6";

export type GameChoice = {
  id: string;
  label: string;
  emoji: string;
  correct: boolean;
};

export type GameTaskBase = {
  id: string;
  prompt: string;
  hint: string;
  success: string;
  picture: string;
  skillTag: string;
  audioText: string;
};

export type ChoiceGameTask = GameTaskBase & {
  kind: "choice";
  choices: Array<GameChoice>;
};

export type CountGameTask = GameTaskBase & {
  kind: "tap-count";
  items: Array<{ id: string; emoji: string }>;
  target: number;
};

export type MemoryGameTask = GameTaskBase & {
  kind: "memory-match";
  cards: Array<{ id: string; pairId: string; emoji: string; label: string }>;
  pairCount: number;
};

export type StorySequenceGameTask = GameTaskBase & {
  kind: "story-sequence";
  cards: Array<{ id: string; emoji: string; label: string }>;
  correctOrder: Array<string>;
  storyText: string;
};

export type ColoringGameTask = GameTaskBase & {
  kind: "coloring";
  colors: Array<{ id: string; label: string; emoji: string }>;
  zones: Array<{ id: string; label: string; shape: string; emoji: string }>;
};

export type GameTask =
  | ExpandedTask
  | ChoiceGameTask
  | CountGameTask
  | MemoryGameTask
  | StorySequenceGameTask
  | ColoringGameTask;

type LocalizedText = { en: string; hi: string };
type RandomSource = () => number;

const copy = {
  en: {
    hint: "Let’s look together and try again.",
    success: "You found it!",
    red: "red",
    yellow: "yellow",
    blue: "blue",
    circle: "circle",
    triangle: "triangle",
    square: "square",
    countHint: "Touch each one once as you count.",
    memoryHint: "Turn over two cards and look for the same picture.",
    sequenceHint: "Look at the first and last picture. What happens in between?",
    coloringHint: "Choose a color, then tap a part of your picture.",
    colors: ["red", "yellow", "blue", "green"],
    zones: ["sky", "sun", "tree", "flower", "grass"],
    colorSuccess: "Your picture is full of wonder!",
  },
  hi: {
    hint: "आओ साथ में देखें और फिर कोशिश करें।",
    success: "तुमने ढूँढ लिया!",
    red: "लाल",
    yellow: "पीला",
    blue: "नीला",
    circle: "गोला",
    triangle: "त्रिभुज",
    square: "वर्ग",
    countHint: "गिनते समय हर चीज़ को एक बार छुओ।",
    memoryHint: "दो पत्ते पलटो और एक जैसी तस्वीर ढूँढो।",
    sequenceHint: "पहली और आखिरी तस्वीर देखो। बीच में क्या होता है?",
    coloringHint: "रंग चुनो, फिर अपनी तस्वीर के एक हिस्से को छुओ।",
    colors: ["लाल", "पीला", "नीला", "हरा"],
    zones: ["आसमान", "सूरज", "पेड़", "फूल", "घास"],
    colorSuccess: "तुम्हारी तस्वीर में ढेर सारा आश्चर्य है!",
  },
};

const localizedTextSchema = z.object({ en: z.string().min(1), hi: z.string().min(1) });
const customChoiceSchema = z
  .object({
    id: z.string().min(1),
    prompt: localizedTextSchema,
    hint: localizedTextSchema,
    success: localizedTextSchema,
    picture: z.string().min(1),
    skillTag: z.string().min(1),
    choices: z
      .array(
        z.object({
          id: z.string().min(1),
          label: localizedTextSchema,
          emoji: z.string().min(1),
          correct: z.boolean(),
        }),
      )
      .min(2),
  })
  .superRefine((task, context) => {
    const correctCount = task.choices.filter((choice) => choice.correct).length;
    if (correctCount !== 1) {
      context.addIssue({
        code: "custom",
        message: "Each choice activity needs exactly one correct choice.",
      });
    }
  });

const customGameConfigSchema = z.object({
  version: z.literal(1),
  tasks: z.array(customChoiceSchema).min(1),
});

function localize(text: LocalizedText, language: Language): string {
  return text[language];
}

function shuffle<T>(items: Array<T>, random: RandomSource): Array<T> {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const nextIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    const next = shuffled[nextIndex];
    if (current !== undefined && next !== undefined) {
      shuffled[index] = next;
      shuffled[nextIndex] = current;
    }
  }
  return shuffled;
}

function roundCount(ageBand: AgeBand): number {
  if (ageBand === "2-3") {
    return 3;
  }
  if (ageBand === "3-4") {
    return 4;
  }
  return 5;
}

function makeChoiceTask(
  base: GameTaskBase,
  choices: Array<GameChoice>,
  random: RandomSource,
): ChoiceGameTask {
  return { ...base, kind: "choice", choices: shuffle(choices, random) };
}

function buildCustomTasks(
  config: unknown,
  language: Language,
  ageBand: AgeBand,
  random: RandomSource,
): Array<ChoiceGameTask> | null {
  const parsed = customGameConfigSchema.safeParse(config);
  if (!parsed.success) {
    return null;
  }

  return shuffle(parsed.data.tasks, random)
    .slice(0, roundCount(ageBand))
    .map((task) =>
      makeChoiceTask(
        {
          id: task.id,
          prompt: localize(task.prompt, language),
          hint: localize(task.hint, language),
          success: localize(task.success, language),
          picture: task.picture,
          skillTag: task.skillTag,
          audioText: localize(task.prompt, language),
        },
        task.choices.map((choice) => ({
          id: choice.id,
          label: localize(choice.label, language),
          emoji: choice.emoji,
          correct: choice.correct,
        })),
        random,
      ),
    );
}

function colorName(id: string, language: Language): string {
  const text = copy[language];
  if (id === "red") {
    return text.red;
  }
  if (id === "yellow") {
    return text.yellow;
  }
  return text.blue;
}

function numberWord(value: number, language: Language): string {
  const english = ["zero", "one", "two", "three", "four", "five", "six"];
  const hindi = ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह"];
  const words = language === "en" ? english : hindi;
  return words[value] ?? String(value);
}

function buildFindColour(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const text = copy[language];
  const targetId = ["red", "yellow", "blue"][round % 3] ?? "red";
  const target = colorName(targetId, language);
  const objects = [
    { id: "apple", label: language === "en" ? "apple" : "सेब", emoji: "🍎", colorId: "red" },
    { id: "banana", label: language === "en" ? "banana" : "केला", emoji: "🍌", colorId: "yellow" },
    { id: "blueberry", label: language === "en" ? "blue balloon" : "नीला गुब्बारा", emoji: "🎈", colorId: "blue" },
  ];
  const selected = objects.find((object) => object.colorId === targetId);
  const base: GameTaskBase = {
    id: `find-colour-${round}`,
    prompt: language === "en" ? `Let’s find ${target}!` : `आओ ${target} रंग खोजें!`,
    hint: language === "en" ? `Look for the ${target} one.` : `${target} चीज़ ढूँढो।`,
    success: language === "en" ? `You found ${target}!` : `तुमने ${target} रंग खोज लिया!`,
    picture: selected?.emoji ?? "🌈",
    skillTag: "colour-recognition",
    audioText: language === "en" ? `Let's find ${target}!` : `आओ ${target} रंग खोजें!`,
  };
  return makeChoiceTask(
    base,
    objects.map((object) => ({
      id: object.id,
      label: object.label,
      emoji: object.emoji,
      correct: object.colorId === targetId,
    })),
    random,
  );
}

function buildAnimalSound(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const animals = [
    {
      id: "cow",
      label: language === "en" ? "cow" : "गाय",
      sound: language === "en" ? "moo" : "माँ",
      emoji: "🐮",
    },
    {
      id: "sheep",
      label: language === "en" ? "sheep" : "भेड़",
      sound: language === "en" ? "baa" : "में-में",
      emoji: "🐑",
    },
    {
      id: "chick",
      label: language === "en" ? "chick" : "चूज़ा",
      sound: language === "en" ? "cheep" : "चूँ-चूँ",
      emoji: "🐤",
    },
  ];
  const answer = animals[round % animals.length] ?? animals[0];
  const sound = answer?.sound ?? "moo";
  const prompt =
    language === "en" ? `Who says ${sound}?` : `कौन सा जानवर ${sound} कहता है?`;
  return makeChoiceTask(
    {
      id: `animal-sounds-${round}`,
      prompt,
      hint: language === "en" ? "Listen once more, then choose." : "एक बार फिर सुनो, फिर चुनो।",
      success: language === "en" ? "You found the animal!" : "तुमने जानवर ढूँढ लिया!",
      picture: "🔊",
      skillTag: "animal-sounds",
      audioText: prompt,
    },
    animals.map((animal) => ({
      id: animal.id,
      label: animal.label,
      emoji: animal.emoji,
      correct: animal.id === answer?.id,
    })),
    random,
  );
}

function buildShapeMatch(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const text = copy[language];
  const shapes = [
    { id: "circle", label: text.circle, emoji: "⚪" },
    { id: "triangle", label: text.triangle, emoji: "🔺" },
    { id: "square", label: text.square, emoji: "🟦" },
  ];
  const target = shapes[round % shapes.length] ?? shapes[0];
  const prompt =
    language === "en" ? `Find the ${target?.label ?? text.circle} shape.` : `${target?.label ?? text.circle} आकार खोजो।`;
  return makeChoiceTask(
    {
      id: `shape-match-${round}`,
      prompt,
      hint: language === "en" ? "Choose the shape that looks the same." : "एक जैसा दिखने वाला आकार चुनो।",
      success: language === "en" ? "Lovely matching!" : "बहुत सुंदर मिलान!",
      picture: target?.emoji ?? "⚪",
      skillTag: "shape-recognition",
      audioText: prompt,
    },
    shapes.map((shape) => ({
      id: shape.id,
      label: shape.label,
      emoji: shape.emoji,
      correct: shape.id === target?.id,
    })),
    random,
  );
}

function buildCounting(round: number, language: Language): CountGameTask {
  const target = round + 2;
  const emoji = ["🍎", "🍊", "⭐", "🧸", "🐞"][round % 5] ?? "🍎";
  const count = numberWord(target, language);
  const itemName = language === "en" ? "objects" : "चीज़ें";
  return {
    id: `count-objects-${round}`,
    kind: "tap-count",
    prompt:
      language === "en"
        ? `Tap each object as you count to ${count}.`
        : `${count} तक गिनते हुए हर चीज़ को छुओ।`,
    hint: copy[language].countHint,
    success: language === "en" ? "You counted them together!" : "तुमने साथ में गिन लिया!",
    picture: emoji,
    skillTag: "one-to-one-counting",
    audioText:
      language === "en"
        ? `How many ${itemName} can you see? Count each one.`
        : `तुम कितनी ${itemName} देख सकते हो? एक-एक करके गिनो।`,
    items: Array.from({ length: target }, (_, index) => ({ id: `item-${index}`, emoji })),
    target,
  };
}

function buildLetter(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const letters =
    language === "en"
      ? [
          { id: "a", label: "A", sound: "A, as in apple" },
          { id: "m", label: "M", sound: "M, as in moon" },
          { id: "s", label: "S", sound: "S, as in sun" },
          { id: "t", label: "T", sound: "T, as in tree" },
        ]
      : [
          { id: "a", label: "अ", sound: "अ से अनार" },
          { id: "aa", label: "आ", sound: "आ से आम" },
          { id: "i", label: "इ", sound: "इ से इमली" },
          { id: "m", label: "म", sound: "म से मछली" },
        ];
  const target = letters[round % letters.length] ?? letters[0];
  const prompt = language === "en" ? `Find the letter ${target?.label ?? "A"}.` : `${target?.label ?? "अ"} अक्षर खोजो।`;
  return makeChoiceTask(
    {
      id: `find-letter-${round}`,
      prompt,
      hint: language === "en" ? "Listen to the letter sound again." : "अक्षर की आवाज़ फिर से सुनो।",
      success: language === "en" ? "You found the letter!" : "तुमने अक्षर ढूँढ लिया!",
      picture: target?.label ?? "अ",
      skillTag: language === "en" ? "letter-sounds" : "varnamala-sounds",
      audioText: target?.sound ?? prompt,
    },
    letters.map((letter) => ({
      id: letter.id,
      label: letter.label,
      emoji: letter.label,
      correct: letter.id === target?.id,
    })),
    random,
  );
}

function buildMemory(round: number, language: Language, ageBand: AgeBand, random: RandomSource): MemoryGameTask {
  const animals = [
    { id: "elephant", label: language === "en" ? "elephant" : "हाथी", emoji: "🐘" },
    { id: "butterfly", label: language === "en" ? "butterfly" : "तितली", emoji: "🦋" },
    { id: "turtle", label: language === "en" ? "turtle" : "कछुआ", emoji: "🐢" },
    { id: "rabbit", label: language === "en" ? "rabbit" : "खरगोश", emoji: "🐰" },
    { id: "fish", label: language === "en" ? "fish" : "मछली", emoji: "🐠" },
    { id: "bird", label: language === "en" ? "bird" : "चिड़िया", emoji: "🐦" },
  ];
  const pairCount = ageBand === "4-6" ? 3 + (round % 4) : ageBand === "3-4" ? 2 : 1;
  const pairs = animals.slice(0, pairCount);
  const cards = pairs.flatMap((animal) => [
    { id: `${animal.id}-one`, pairId: animal.id, emoji: animal.emoji, label: animal.label },
    { id: `${animal.id}-two`, pairId: animal.id, emoji: animal.emoji, label: animal.label },
  ]);
  return {
    id: `memory-match-${round}`,
    kind: "memory-match",
    prompt: language === "en" ? "Find all the matching pairs." : "एक जैसी सभी जोड़ियाँ ढूँढो।",
    hint: copy[language].memoryHint,
    success: language === "en" ? "You remembered the pictures!" : "तुम्हें तस्वीरें याद रहीं!",
    picture: "🃏",
    skillTag: "visual-memory",
    audioText: language === "en" ? "Turn over two cards and find the same pictures." : "दो पत्ते पलटो और एक जैसी तस्वीरें ढूँढो।",
    cards: shuffle(cards, random),
    pairCount,
  };
}

function buildPattern(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const patterns = [
    { shown: "🔴 🔵 🔴 🔵", answer: "🔴", options: ["🔴", "🟡", "🔵"] },
    { shown: "⭐ 🌙 ⭐ 🌙", answer: "⭐", options: ["⭐", "☀️", "🌙"] },
    { shown: "🟦 🟨 🟦 🟨", answer: "🟦", options: ["🟦", "🟩", "🟨"] },
  ];
  const pattern = patterns[round % patterns.length] ?? patterns[0];
  return makeChoiceTask(
    {
      id: `complete-pattern-${round}`,
      prompt: language === "en" ? "What comes next?" : "इसके बाद क्या आएगा?",
      hint: language === "en" ? "Look at the colors and shapes again." : "रंगों और आकारों को फिर से देखो।",
      success: language === "en" ? "You spotted the pattern!" : "तुमने पैटर्न पहचान लिया!",
      picture: pattern?.shown ?? "🔴 🔵 🔴 🔵",
      skillTag: "pattern-recognition",
      audioText: language === "en" ? `Look at the pattern: ${pattern?.shown ?? "red, blue"}. What comes next?` : `पैटर्न देखो: ${pattern?.shown ?? "लाल, नीला"}। इसके बाद क्या आएगा?`,
    },
    (pattern?.options ?? []).map((emoji, index) => ({
      id: `pattern-option-${index}`,
      label: emoji,
      emoji,
      correct: emoji === pattern?.answer,
    })),
    random,
  );
}

function buildAnimalHome(round: number, language: Language, random: RandomSource): ChoiceGameTask {
  const pairs = [
    { animal: "🐦", label: language === "en" ? "bird" : "चिड़िया", home: "🪺", place: language === "en" ? "nest" : "घोंसला" },
    { animal: "🐝", label: language === "en" ? "bee" : "मधुमक्खी", home: "🌼", place: language === "en" ? "flower" : "फूल" },
    { animal: "🐰", label: language === "en" ? "rabbit" : "खरगोश", home: "🕳️", place: language === "en" ? "burrow" : "बिल" },
    { animal: "🐟", label: language === "en" ? "fish" : "मछली", home: "🌊", place: language === "en" ? "water" : "पानी" },
  ];
  const pair = pairs[round % pairs.length] ?? pairs[0];
  const prompt =
    language === "en"
      ? `Where does the ${pair?.label ?? "bird"} live?`
      : `${pair?.label ?? "चिड़िया"} कहाँ रहती है?`;
  return makeChoiceTask(
    {
      id: `animal-homes-${round}`,
      prompt,
      hint: language === "en" ? "Think about where it feels safe." : "सोचो कि वह कहाँ सुरक्षित महसूस करता है।",
      success: language === "en" ? "You found its home!" : "तुमने उसका घर ढूँढ लिया!",
      picture: pair?.animal ?? "🐦",
      skillTag: "animal-habitats",
      audioText: prompt,
    },
    pairs.map((item) => ({
      id: item.place,
      label: item.place,
      emoji: item.home,
      correct: item.home === pair?.home,
    })),
    random,
  );
}

function buildStory(round: number, language: Language, random: RandomSource): StorySequenceGameTask {
  const stories = [
    {
      prompt: language === "en" ? "Put the little plant story in order." : "नन्हे पौधे की कहानी सही क्रम में लगाओ।",
      storyText: language === "en" ? "A seed grows into a flower." : "एक बीज से फूल खिलता है।",
      cards: [
        { id: "seed", emoji: "🌰", label: language === "en" ? "A seed" : "एक बीज" },
        { id: "sprout", emoji: "🌱", label: language === "en" ? "A sprout" : "एक अंकुर" },
        { id: "plant", emoji: "🌿", label: language === "en" ? "A plant" : "एक पौधा" },
        { id: "flower", emoji: "🌼", label: language === "en" ? "A flower" : "एक फूल" },
      ],
    },
    {
      prompt: language === "en" ? "Put the chick story in order." : "चूज़े की कहानी सही क्रम में लगाओ।",
      storyText: language === "en" ? "A chick grows inside an egg, then says hello." : "अंडे में चूज़ा बढ़ता है, फिर बाहर आता है।",
      cards: [
        { id: "egg", emoji: "🥚", label: language === "en" ? "An egg" : "एक अंडा" },
        { id: "crack", emoji: "🪺", label: language === "en" ? "The egg opens" : "अंडा खुलता है" },
        { id: "chick", emoji: "🐣", label: language === "en" ? "A chick" : "एक चूज़ा" },
        { id: "hello", emoji: "🐥", label: language === "en" ? "Hello, chick!" : "नमस्ते, चूज़े!" },
      ],
    },
    {
      prompt: language === "en" ? "Put the rainy-day story in order." : "बारिश की कहानी सही क्रम में लगाओ।",
      storyText: language === "en" ? "Clouds bring rain, then the sun makes a rainbow." : "बादल बारिश लाते हैं, फिर सूरज इंद्रधनुष बनाता है।",
      cards: [
        { id: "cloud", emoji: "☁️", label: language === "en" ? "Clouds gather" : "बादल आते हैं" },
        { id: "rain", emoji: "🌧️", label: language === "en" ? "Rain falls" : "बारिश होती है" },
        { id: "sun", emoji: "🌤️", label: language === "en" ? "The sun comes out" : "सूरज निकलता है" },
        { id: "rainbow", emoji: "🌈", label: language === "en" ? "A rainbow appears" : "इंद्रधनुष दिखता है" },
      ],
    },
  ];
  const story = stories[round % stories.length] ?? stories[0];
  const correctOrder = story?.cards.map((card) => card.id) ?? [];
  return {
    id: `story-sequence-${round}`,
    kind: "story-sequence",
    prompt: story?.prompt ?? "Put the story in order.",
    hint: copy[language].sequenceHint,
    success: language === "en" ? "You told the story in order!" : "तुमने कहानी सही क्रम में सुनाई!",
    picture: "📖",
    skillTag: "story-sequencing",
    audioText: story?.storyText ?? "A little story.",
    cards: shuffle(story?.cards ?? [], random),
    correctOrder,
    storyText: story?.storyText ?? "",
  };
}

function buildColoring(round: number, language: Language, ageBand: AgeBand): ColoringGameTask {
  const text = copy[language];
  const allZones = [
    { id: "sky", label: text.zones[0] ?? "sky", shape: "circle", emoji: "☁️" },
    { id: "sun", label: text.zones[1] ?? "sun", shape: "circle", emoji: "☀️" },
    { id: "tree", label: text.zones[2] ?? "tree", shape: "triangle", emoji: "🌳" },
    { id: "flower", label: text.zones[3] ?? "flower", shape: "circle", emoji: "🌼" },
    { id: "grass", label: text.zones[4] ?? "grass", shape: "square", emoji: "🌱" },
  ];
  const zoneCount = ageBand === "2-3" ? 3 : ageBand === "3-4" ? 4 : 5;
  const colorNames = text.colors;
  const prompt = language === "en" ? "Choose a color for each part of your picture." : "तस्वीर के हर हिस्से के लिए रंग चुनो।";
  return {
    id: `digital-colouring-${round}`,
    kind: "coloring",
    prompt,
    hint: text.coloringHint,
    success: text.colorSuccess,
    picture: ["🌳", "🏡", "🌷"][round % 3] ?? "🌳",
    skillTag: "creative-choice",
    audioText: prompt,
    colors: [
      { id: "red", label: colorNames[0] ?? "red", emoji: "🔴" },
      { id: "yellow", label: colorNames[1] ?? "yellow", emoji: "🟡" },
      { id: "blue", label: colorNames[2] ?? "blue", emoji: "🔵" },
      { id: "green", label: colorNames[3] ?? "green", emoji: "🟢" },
    ],
    zones: allZones.slice(0, zoneCount),
  };
}

export function isCorrectChoice(task: ChoiceGameTask, choiceId: string): boolean {
  return task.choices.some((choice) => choice.id === choiceId && choice.correct);
}

export function isCorrectSequence(task: StorySequenceGameTask, order: Array<string>): boolean {
  return task.correctOrder.length === order.length &&
    task.correctOrder.every((cardId, index) => cardId === order[index]);
}

export function buildGameTasks(
  slug: string,
  language: Language,
  ageBand: AgeBand,
  config: unknown = null,
  random: RandomSource = Math.random,
): Array<GameTask> {
  const expanded = buildExpandedTasks(config, language, ageBand);
  if (expanded !== null) return expanded;
  const customTasks = buildCustomTasks(config, language, ageBand, random);
  if (customTasks !== null) {
    return customTasks;
  }

  const tasks: Array<GameTask> = [];
  for (let round = 0; round < roundCount(ageBand); round += 1) {
    if (slug === "find-colour") {
      tasks.push(buildFindColour(round, language, random));
    } else if (slug === "animal-sounds") {
      tasks.push(buildAnimalSound(round, language, random));
    } else if (slug === "shape-match") {
      tasks.push(buildShapeMatch(round, language, random));
    } else if (slug === "count-objects") {
      tasks.push(buildCounting(round, language));
    } else if (slug === "find-letter") {
      tasks.push(buildLetter(round, language, random));
    } else if (slug === "memory-match") {
      tasks.push(buildMemory(round, language, ageBand, random));
    } else if (slug === "complete-pattern") {
      tasks.push(buildPattern(round, language, random));
    } else if (slug === "animal-homes") {
      tasks.push(buildAnimalHome(round, language, random));
    } else if (slug === "story-sequence") {
      tasks.push(buildStory(round, language, random));
    } else if (slug === "digital-colouring") {
      tasks.push(buildColoring(round, language, ageBand));
    } else {
      tasks.push(buildFindColour(round, language, random));
    }
  }

  return tasks;
}