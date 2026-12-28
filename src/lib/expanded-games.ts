import { z } from "zod";
import { CATALOG_DATA } from "./game-catalog-data";
import {
  GAME_CATEGORIES,
  GAME_TEMPLATES,
  type GameTemplate,
} from "./game-categories";
import { TRACE_STROKES, HINDI_WORDS_TRACE, getTracingGuideMeta, isDevanagariText } from "./tracing";
import type { Language } from "./i18n";

export type Bilingual = { en: string; hi: string };
export type PlayItem = {
  id: string;
  label: Bilingual;
  picture: string;
  target?: string | undefined;
  correct?: boolean | undefined;
  visualCount?: number | undefined;
  visualIcon?: string | undefined;
};
export type VisualAidConfig = {
  kind:
    | "addition"
    | "number-line"
    | "phonics-picture"
    | "spatial-scene"
    | "solar-system"
    | "colour-swatch"
    | "ten-frame";
  leftCount?: number | undefined;
  rightCount?: number | undefined;
  icon?: string | undefined;
  word?: string | undefined;
  hiWord?: string | undefined;
  hex?: string | undefined;
  nums?: number[] | undefined;
  missingIndex?: number | undefined;
  spatialRelation?: "in" | "up" | "under" | "on" | undefined;
};

export type EngineTaskConfig = {
  prompt: Bilingual;
  hint: Bilingual;
  items: PlayItem[];
  targets?: PlayItem[] | undefined;
  order?: string[] | undefined;
  character?: string | undefined;
  strokes?: string[] | undefined;
  targetCount?: number | undefined;
  story?: Bilingual | undefined;
  sequence?: number[] | undefined;
  free?: boolean | undefined;
  visualAid?: VisualAidConfig | undefined;
};
export type ExpandedConfig = {
  version: 2;
  template: GameTemplate;
  icon: string;
  category: string;
  domains: string[];
  themes?: string[] | undefined;
  curriculumThemeId?: string | undefined;
  curriculumThemeIds?: string[] | undefined;
  featured?: boolean | undefined;
  teacherNote?: Bilingual | undefined;
  tasks: EngineTaskConfig[];
  followUp: Bilingual;
  audio?: Record<string, string> | undefined;
  images?: Record<string, string> | undefined;
  voice?: Record<string, Bilingual | Bilingual[]> | undefined;
  __play?:
    | { level: number | "auto"; rounds: number; character?: string | undefined }
    | undefined;
};
export type ExpandedTask = {
  kind: "expanded";
  id: string;
  prompt: string;
  hint: string;
  success: string;
  picture: string;
  skillTag: string;
  skillDomain: string;
  audioText: string;
  template: GameTemplate;
  level: number;
  data: EngineTaskConfig;
  config: ExpandedConfig;
};

const bi = (en: string, hi: string): Bilingual => ({ en, hi });
const item = (
  id: string,
  picture: string,
  en: string,
  hi: string,
  target?: string | undefined,
  correct?: boolean | undefined,
): PlayItem => ({
  id,
  picture,
  label: bi(en, hi),
  ...(target ? { target } : {}),
  ...(correct !== undefined ? { correct } : {}),
});

const colors = [
  item("red", "🔴", "Red", "लाल"),
  item("blue", "🔵", "Blue", "नीला"),
  item("yellow", "🟡", "Yellow", "पीला"),
  item("green", "🟢", "Green", "हरा"),
];
const animals = [
  item("cow", "🐮", "Cow", "गाय"),
  item("cat", "🐈", "Cat", "बिल्ली"),
  item("dog", "🐕", "Dog", "कुत्ता"),
  item("bird", "🐦", "Bird", "पक्षी"),
];
const fruit = [
  item("apple", "🍎", "Apple", "सेब", "fruit"),
  item("mango", "🥭", "Mango", "आम", "fruit"),
  item("carrot", "🥕", "Carrot", "गाजर", "vegetable"),
  item("broccoli", "🥦", "Broccoli", "ब्रोकली", "vegetable"),
];
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const TRACE_ALPHABETS: Record<string, string[]> = {
  "trace-numbers": "0123456789".split(""),
  "trace-capitals": letters,
  "trace-lowercase": letters.map((c) => c.toLowerCase()),
  "trace-hindi-swar": ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ", "अं", "अः"],
  "trace-hindi-vyanjan": [
    "क", "ख", "ग", "घ", "च", "ज", "ट", "ड", "त", "द", "न", "प", "फ", "ब", "म",
    "य", "र", "ल", "व", "स", "ह",
    ...HINDI_WORDS_TRACE,
  ],
  "trace-shapes": ["circle", "square", "triangle", "star"],
  "pre-writing": ["standing", "sleeping", "slant", "curve", "zigzag", "loop"],
  "maze-paths": ["maze"],
  "join-dots": ["dots"],
  "sand-writing": letters,
};

function task(
  prompt: Bilingual,
  items: PlayItem[],
  extra: Partial<EngineTaskConfig> = {},
): EngineTaskConfig {
  return {
    prompt,
    hint: bi("Let us look together. Follow the gentle glow.", "आओ साथ में देखें। चमकती चीज़ देखो।"),
    items,
    ...extra,
  };
}
function choice(prompt: Bilingual, choices: PlayItem[], correct: number): EngineTaskConfig {
  return task(
    prompt,
    choices.map((c, i) => ({ ...c, correct: i === correct })),
  );
}
function match(prompt: Bilingual, items: PlayItem[], targets: PlayItem[]): EngineTaskConfig {
  return task(prompt, items, { targets });
}
function sequence(prompt: Bilingual, items: PlayItem[]): EngineTaskConfig {
  return task(prompt, items, { order: items.map((i) => i.id) });
}
function numberItem(n: number, target?: string | undefined): PlayItem {
  return item(String(n), String(n), String(n), String(n), target);
}

const followUps: Record<string, Bilingual> = {
  numbers: bi("Line up five chairs or blocks and count them together.", "पाँच कुर्सियाँ या ब्लॉक लगाकर साथ में गिनें।"),
  writing: bi("Trace the same shape in sand or roll it with clay.", "रेत में वही आकार बनाएँ या मिट्टी से बनाएँ।"),
  sorting: bi("Sort real classroom objects into two baskets.", "कक्षा की चीज़ें दो टोकरियों में छाँटें।"),
  language: bi("Read a picture book and find familiar letters together.", "चित्र पुस्तक पढ़ें और पहचाने अक्षर खोजें।"),
  art: bi("Draw a garden with thick crayons and paper.", "मोटे क्रेयॉन और कागज़ से बगीचा बनाएँ।"),
  puzzles: bi("Hide one of four objects on a tray and guess what is missing.", "ट्रे पर चार चीज़ें रखें और गायब चीज़ खोजें।"),
  world: bi("Take a nature walk and notice plants, insects and animals.", "बगीचे में टहलकर पौधे और जानवर देखें।"),
  feelings: bi("Practise taking turns and a kind action with a friend.", "दोस्त के साथ बारी लेना और दयालु काम करना सीखें।"),
  music: bi("Clap a gentle rhythm or tell a story with hand puppets.", "हल्की ताल बजाएँ या कठपुतली से कहानी सुनाएँ।"),
};

function buildDefaultVoice(slug: string, enPrompt: string, hiPrompt: string): Record<string, Bilingual | Bilingual[]> {
  return {
    instructions: [
      bi(enPrompt, hiPrompt),
      bi(`Let's try: ${enPrompt}`, `आओ खेलें: ${hiPrompt}`),
      bi(`Centennial Owl says: ${enPrompt}`, `सेंटेंनियल उल्लू कहता है: ${hiPrompt}`),
    ],
    praise: [
      bi("Lovely job!", "वाह! बहुत अच्छा!"),
      bi("You did it!", "तुमने कर दिखाया!"),
      bi("Hurray, well done!", "शाबाश दोस्त!"),
      bi("Wonderful exploring!", "कमाल कर दिया!"),
    ],
    retry: [
      bi("Almost! Let's try once more.", "लगभग सही! एक बार फिर कोशिश करें।"),
      bi("Good try! Look closely together.", "अच्छी कोशिश! साथ में ध्यान से देखें।"),
    ],
    hint: bi("Follow the gentle golden glow.", "सुनहरी चमक को ध्यान से देखो।"),
    end: bi(`You finished ${slug.replaceAll("-", " ")}!`, "शाबाश! तुमने पूरा खेल जीत लिया!"),
  };
}

function buildTasks(slug: string): EngineTaskConfig[] {
  if (TRACE_ALPHABETS[slug]) {
    return (TRACE_ALPHABETS[slug] ?? []).map((character) => {
      const isHindiWord = (HINDI_WORDS_TRACE as readonly string[]).includes(character);
      const isHindi = isDevanagariText(character);
      const meta = getTracingGuideMeta(character);
      const isLower = slug === "trace-lowercase";
      const isUpper = slug === "trace-capitals" || slug === "sand-writing";
      const enPrompt = isHindi
        ? meta.spokenHi
        : isUpper
          ? `Trace capital ${meta.wordEn}. Start at the green dot.`
          : isLower
            ? `Trace small ${meta.wordEn}. Start at the green dot.`
            : `Trace ${meta.wordEn}. Start at the green dot.`;
      const hiPrompt = isHindiWord
        ? `आओ हिंदी शब्द '${character}' लिखें। हरे बिंदु से शुरू करो।`
        : isHindi
          ? meta.spokenHi
          : `${meta.spokenHi}`;
      return task(bi(enPrompt, hiPrompt), [], {
        character,
        strokes: TRACE_STROKES[character] ?? [],
        free: slug === "sand-writing",
      });
    });
  }

  const ts: EngineTaskConfig[] = [];
  for (let r = 0; r < 6; r += 1) {
    const n = (r % 5) + 2;
    switch (slug) {
      case "count-objects":
        ts.push(
          task(
            bi(`Touch each ${["apple", "star", "mango", "flower", "butterfly", "duck"][r]} and count aloud.`, `हर चीज़ छूकर ${n} तक गिनो।`),
            Array.from({ length: n }, (_, i) =>
              item(`c-${r}-${i}`, ["🍎", "⭐", "🥭", "🌻", "🦋", "🦆"][r] ?? "🍎", "Item", "चीज़"),
            ),
            { targetCount: n },
          ),
        );
        break;
      case "number-match":
        ts.push(
          match(
            bi("Match each number to its apple group.", "हर संख्या को उसके सेबों से मिलाओ।"),
            [numberItem(n, `g${n}`), numberItem(n - 1, `g${n - 1}`)],
            [
              { ...item(`g${n}`, "🍎", `${n} apples`, `${n} सेब`), visualCount: n, visualIcon: "🍎" },
              { ...item(`g${n - 1}`, "🍎", `${n - 1} apples`, `${n - 1} सेब`), visualCount: n - 1, visualIcon: "🍎" },
            ],
          ),
        );
        break;
      case "number-train":
        ts.push(
          sequence(
            bi("Put the number train in order.", "संख्या रेल को क्रम में लगाओ।"),
            Array.from({ length: 5 }, (_, i) => numberItem(r * 2 + i + 1)),
          ),
        );
        break;
      case "missing-number":
        ts.push({
          ...choice(
            bi(`Hop along the stones! Which number is missing?`, `पत्थरों पर कूदो! कौन-सी संख्या गायब है?`),
            [numberItem(n), numberItem(n + 1), numberItem(n + 2), numberItem(n - 1)],
            0,
          ),
          visualAid: {
            kind: "number-line",
            nums: [n - 1, n, n + 1, n + 2],
            missingIndex: 1,
          },
        });
        break;
      case "more-or-less": {
        const sets = [
          { pic: "🍎", enOne: "apple", enMany: "apples", hiOne: "सेब", hiMany: "सेब", big: 5, small: 2 },
          { pic: "⭐", enOne: "star", enMany: "stars", hiOne: "तारा", hiMany: "तारे", big: 6, small: 2 },
          { pic: "🥭", enOne: "mango", enMany: "mangoes", hiOne: "आम", hiMany: "आम", big: 4, small: 1 },
          { pic: "🦋", enOne: "butterfly", enMany: "butterflies", hiOne: "तितली", hiMany: "तितलियाँ", big: 5, small: 2 },
          { pic: "🦆", enOne: "duck", enMany: "ducks", hiOne: "बतख", hiMany: "बतखें", big: 6, small: 3 },
          { pic: "🍊", enOne: "orange", enMany: "oranges", hiOne: "संतरा", hiMany: "संतरे", big: 4, small: 1 },
        ];
        const s = sets[r % sets.length]!;
        const askFewer = r % 2 === 1;
        ts.push(
          choice(
            bi(
              askFewer ? `Which basket has FEWER ${s.enMany}?` : `Which basket has MORE ${s.enMany}?`,
              askFewer ? `किस टोकरी में कम ${s.hiMany} हैं?` : `किस टोकरी में ज़्यादा ${s.hiMany} हैं?`,
            ),
            [
              {
                ...item(`more-${r}`, s.pic, `${s.big} ${s.enMany}`, `${s.big} ${s.hiMany}`),
                visualCount: s.big,
                visualIcon: s.pic,
              },
              {
                ...item(`less-${r}`, s.pic, `${s.small} ${s.small === 1 ? s.enOne : s.enMany}`, `${s.small} ${s.small === 1 ? s.hiOne : s.hiMany}`),
                visualCount: s.small,
                visualIcon: s.pic,
              },
            ],
            askFewer ? 1 : 0,
          ),
        );
        break;
      }
      case "number-bubbles":
        ts.push({
          ...choice(
            bi(`Count the dots and pop number ${n}.`, `बिंदु गिनकर संख्या ${n} का बुलबुला फोड़ो।`),
            [numberItem(n), numberItem(n + 1), numberItem(n - 1), numberItem(n + 2)],
            0,
          ),
          visualAid: { kind: "ten-frame", leftCount: n, icon: "🌟" },
        });
        break;
      case "fill-the-basket":
        ts.push(
          task(
            bi(`Put ${n} mangoes into the basket.`, `टोकरी में ${n} आम डालो।`),
            Array.from({ length: n + 1 }, (_, i) => item(`m-${r}-${i}`, "🥭", "Mango", "आम", "basket")),
            { targets: [item("basket", "🧺", "Basket", "टोकरी")], targetCount: n },
          ),
        );
        break;
      case "add-apples":
        ts.push(
          task(
            bi(`Count ${n} apples and 2 more apples together!`, `${n} सेब और 2 सेब साथ में गिनो! कुल कितने हुए?`),
            [numberItem(n + 2), numberItem(n + 1), numberItem(n), numberItem(n + 3)].map((it, idx) => ({
              ...it,
              correct: idx === 0,
            })),
            {
              story: bi(`${n} + 2 = ?`, `${n} + 2 = ?`),
              visualAid: {
                kind: "addition",
                leftCount: n,
                rightCount: 2,
                icon: "🍎",
              },
            },
          ),
        );
        break;
      case "before-after": {
        const askBefore = r % 2 === 1;
        ts.push({
          ...choice(
            bi(askBefore ? `What comes BEFORE ${n + 1}?` : `What comes AFTER ${n - 1}?`, askBefore ? `${n + 1} से पहले क्या आता है?` : `${n - 1} के बाद क्या आता है?`),
            [numberItem(n), numberItem(n + 1), numberItem(n - 1), numberItem(n + 2)],
            0,
          ),
          visualAid: {
            kind: "number-line",
            nums: askBefore ? [n, n + 1, n + 2] : [n - 2, n - 1, n],
            missingIndex: askBefore ? 0 : 2,
          },
        });
        break;
      }
      case "sort-colour": {
        const subset = r % 2 === 0 ? colors.slice(0, 3) : colors;
        ts.push(
          match(
            bi("Sort the shapes by colour.", "आकारों को रंग से छाँटो।"),
            subset.map((c) => ({ ...c, target: c.id })),
            subset,
          ),
        );
        break;
      }
      case "big-small":
        ts.push(
          match(
            bi("Sort big and small animals.", "बड़े और छोटे जानवर छाँटो।"),
            r % 2 === 0
              ? [
                  item("elephant", "🐘", "Big elephant", "बड़ा हाथी", "big"),
                  item("mouse", "🐁", "Small mouse", "छोटा चूहा", "small"),
                ]
              : [
                  item("whale", "🐋", "Big whale", "बड़ी व्हेल", "big"),
                  item("ant", "🐜", "Small ant", "छोटी चींटी", "small"),
                ],
            [item("big", "📦", "Big", "बड़ा"), item("small", "✨", "Small", "छोटा")],
          ),
        );
        break;
      case "shape-match":
        ts.push(
          match(
            bi("Match each shape to its outline.", "हर आकार को उसकी रूपरेखा से मिलाओ।"),
            [
              item("c", "●", "Circle", "गोला", "circle"),
              item("s", "■", "Square", "वर्ग", "square"),
              item("t", "▲", "Triangle", "त्रिभुज", "triangle"),
            ],
            [
              item("circle", "○", "Circle", "गोला"),
              item("square", "□", "Square", "वर्ग"),
              item("triangle", "△", "Triangle", "त्रिभुज"),
            ],
          ),
        );
        break;
      case "fruits-vegetables":
        ts.push(
          match(
            bi("Sort fruits and vegetables.", "फल और सब्ज़ियाँ छाँटो।"),
            r % 2 === 0
              ? fruit
              : [
                  item("banana", "🍌", "Banana", "केला", "fruit"),
                  item("tomato", "🍅", "Tomato", "टमाटर", "vegetable"),
                  item("mango2", "🥭", "Mango", "आम", "fruit"),
                  item("carrot2", "🥕", "Carrot", "गाजर", "vegetable"),
                ],
            [item("fruit-basket", "🍎", "Fruits", "फल"), item("veggie-basket", "🥕", "Vegetables", "सब्ज़ियाँ")].map(
              (t, idx) => ({ ...t, id: idx === 0 ? "fruit" : "vegetable" }),
            ),
          ),
        );
        break;
      case "day-night":
        ts.push(
          match(
            bi("What belongs to day or night?", "दिन या रात में क्या होता है?"),
            r % 2 === 0
              ? [
                  item("sun", "☀️", "Sun", "सूरज", "day"),
                  item("moon", "🌙", "Moon", "चाँद", "night"),
                  item("school", "🏫", "School", "स्कूल", "day"),
                  item("bed", "🛏️", "Sleep", "नींद", "night"),
                ]
              : [
                  item("sunflower", "🌻", "Sunflowers bloom", "फूल खिलते हैं", "day"),
                  item("star", "⭐", "Stars shine", "तारे चमकते हैं", "night"),
                ],
            [item("day", "☀️", "Day", "दिन"), item("night", "🌙", "Night", "रात")],
          ),
        );
        break;
      case "shadow":
      case "match-shadow": {
        const sets = [
          [item("cow", "🐮", "Cow", "गाय", "cow"), item("cat", "🐈", "Cat", "बिल्ली", "cat")],
          [item("elephant", "🐘", "Elephant", "हाथी", "elephant"), item("duck", "🦆", "Duck", "बतख", "duck"), item("car", "🚗", "Car", "गाड़ी", "car")],
          [item("cat", "🐈", "Cat", "बिल्ली", "cat"), item("dog", "🐕", "Dog", "कुत्ता", "dog"), item("rabbit", "🐇", "Rabbit", "खरगोश", "rabbit")],
        ];
        const chosen = sets[r % sets.length] ?? sets[0]!;
        ts.push(
          match(
            bi("Find the shadow.", "परछाईं ढूँढो।"),
            chosen,
            chosen.map((a) => ({ ...a, label: bi(`${a.label.en} shadow`, `${a.label.hi} की परछाईं`) })),
          ),
        );
        break;
      }
      case "tidy-up":
        ts.push(
          match(
            bi("Put everything in its cosy home.", "हर चीज़ सही जगह रखो।"),
            [
              item("toy", "🧸", "Toy", "खिलौना", "box"),
              item("book", "📖", "Book", "किताब", "shelf"),
              item("shirt", "👕", "Shirt", "कमीज़", "wardrobe"),
            ],
            [
              item("box", "🧺", "Toy box", "खिलौना टोकरी"),
              item("shelf", "📚", "Bookshelf", "अलमारी"),
              item("wardrobe", "🚪", "Wardrobe", "कपड़ों की अलमारी"),
            ],
          ),
        );
        break;
      case "find-letter":
      case "letter-bubbles": {
        const l = letters[r] ?? "A";
        const hiList = ["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ", "क"];
        ts.push(
          choice(
            bi(`Find letter ${l}.`, `अक्षर ${hiList[r] ?? "अ"} खोजो।`),
            [0, 1, 2, 3].map((o) =>
              item(
                `l-${r}-${o}`,
                letters[(r + o) % 26] ?? "A",
                letters[(r + o) % 26] ?? "A",
                hiList[r + o] ?? "क",
              ),
            ),
            0,
          ),
        );
        break;
      }
      case "first-letter": {
        const pairs = [
          { w: "Apple", hiW: "अनार", pic: "🍎", ans: "A", hiAns: "अ", opts: ["A", "B", "C", "D"], hiOpts: ["अ", "क", "म", "स"] },
          { w: "Sun", hiW: "सूरज", pic: "☀️", ans: "S", hiAns: "स", opts: ["S", "M", "T", "R"], hiOpts: ["स", "म", "त", "र"] },
          { w: "Mango", hiW: "आम", pic: "🥭", ans: "M", hiAns: "आ", opts: ["M", "P", "L", "K"], hiOpts: ["आ", "प", "ल", "क"] },
          { w: "Fish", hiW: "मछली", pic: "🐟", ans: "F", hiAns: "म", opts: ["F", "B", "D", "G"], hiOpts: ["म", "ब", "द", "ग"] },
          { w: "Tree", hiW: "पेड़", pic: "🌳", ans: "T", hiAns: "प", opts: ["T", "N", "H", "J"], hiOpts: ["प", "न", "ह", "ज"] },
          { w: "Cat", hiW: "बिल्ली", pic: "🐈", ans: "C", hiAns: "ब", opts: ["C", "P", "R", "S"], hiOpts: ["ब", "प", "र", "स"] },
        ];
        const p = pairs[r % pairs.length] ?? pairs[0]!;
        ts.push({
          ...choice(
            bi(`What sound & letter starts ${p.w}?`, `${p.hiW} किस अक्षर से शुरू होता है?`),
            p.opts.map((opt, idx) => item(`fl-${r}-${opt}`, opt, opt, p.hiOpts[idx] ?? opt)),
            0,
          ),
          visualAid: {
            kind: "phonics-picture",
            icon: p.pic,
            word: p.w,
            hiWord: p.hiW,
          },
        });
        break;
      }
      case "picture-word":
        ts.push(
          match(
            bi("Match each picture with its word.", "चित्र को उसके शब्द से मिलाओ।"),
            animals.slice(0, 3).map((a) => ({ ...a, target: a.id })),
            animals.slice(0, 3).map((a) => ({ ...a, picture: "📖" })),
          ),
        );
        break;
      case "rhyme-time": {
        const rhymes = [
          choice(bi("Which word rhymes with Cat?", "कौन सा शब्द रात से तुक मिलाता है?"), [item("hat", "🎩", "Hat", "बात"), item("dog", "🐕", "Dog", "कुत्ता"), item("sun", "☀️", "Sun", "सूरज")], 0),
          choice(bi("Which word rhymes with Sun?", "कौन सा शब्द आम से तुक मिलाता है?"), [item("bun", "🍞", "Bun", "नाम"), item("car", "🚗", "Car", "गाड़ी"), item("fish", "🐟", "Fish", "मछली")], 0),
          choice(bi("Which word rhymes with Bee?", "कौन सा शब्द जल से तुक मिलाता है?"), [item("tree", "🌳", "Tree", "फल"), item("cow", "🐮", "Cow", "गाय"), item("book", "📖", "Book", "किताब")], 0),
        ];
        ts.push(rhymes[r % rhymes.length]!);
        break;
      }
      case "opposites": {
        const ops = [
          match(bi("Match each word to its opposite.", "हर शब्द का विलोम मिलाओ।"), [item("hot", "🔥", "Hot", "गरम", "cold"), item("up", "⬆️", "Up", "ऊपर", "down")], [item("cold", "🧊", "Cold", "ठंडा"), item("down", "⬇️", "Down", "नीचे")]),
          match(bi("Match big and small, day and night.", "बड़ा-छोटा और दिन-रात मिलाओ।"), [item("sun", "☀️", "Day", "दिन", "night"), item("elephant", "🐘", "Big", "बड़ा", "small")], [item("night", "🌙", "Night", "रात"), item("small", "🐁", "Small", "छोटा")]),
        ];
        ts.push(ops[r % ops.length]!);
        break;
      }
      case "action-words": {
        const acts = [
          choice(bi("Who is running?", "कौन दौड़ रहा है?"), [item("run", "🏃", "Running", "दौड़ना"), item("eat", "😋", "Eating", "खाना"), item("sleep", "😴", "Sleeping", "सोना")], 0),
          choice(bi("Who is eating?", "कौन खा रहा है?"), [item("eat", "😋", "Eating", "खाना"), item("run", "🏃", "Running", "दौड़ना"), item("sleep", "😴", "Sleeping", "सोना")], 0),
          choice(bi("Who is sleeping?", "कौन सो रहा है?"), [item("sleep", "😴", "Sleeping", "सोना"), item("run", "🏃", "Running", "दौड़ना"), item("eat", "😋", "Eating", "खाना")], 0),
        ];
        ts.push(acts[r % acts.length]!);
        break;
      }
      case "hindi-train":
        ts.push(
          sequence(
            bi("Put the Hindi letters in order.", "हिंदी अक्षर क्रम में लगाओ।"),
            (r % 2 ? ["क", "ख", "ग", "घ"] : ["अ", "आ", "इ", "ई"]).map((c) => item(c, c, c, c)),
          ),
        );
        break;
      case "find-colour":
        ts.push(choice(bi(`Find ${colors[r % 4]?.label.en}.`, `${colors[r % 4]?.label.hi} रंग खोजो।`), colors, r % 4));
        break;
      case "colour-mixing": {
        const mixes = [
          task(
            bi("Mix Red and Yellow to make Orange.", "नारंगी बनाने के लिए लाल और पीला मिलाओ।"),
            colors.slice(0, 3).map((c) => ({ ...c, target: c.id === "blue" ? "unused" : "pot" })),
            { targets: [item("pot", "🥣", "Orange!", "नारंगी!")], targetCount: 2 },
          ),
          task(
            bi("Mix Yellow and Blue to make Green.", "हरा बनाने के लिए पीला और नीला मिलाओ।"),
            [
              { ...colors[1]!, target: "pot" },
              { ...colors[2]!, target: "pot" },
              { ...colors[0]!, target: "unused" },
            ],
            { targets: [item("pot", "🥣", "Green!", "हरा!")], targetCount: 2 },
          ),
          task(
            bi("Mix Red and Blue to make Purple.", "बैंगनी बनाने के लिए लाल और नीला मिलाओ।"),
            [
              { ...colors[0]!, target: "pot" },
              { ...colors[1]!, target: "pot" },
              { ...colors[2]!, target: "unused" },
            ],
            { targets: [item("pot", "🥣", "Purple!", "बैंगनी!")], targetCount: 2 },
          ),
        ];
        ts.push(mixes[r % mixes.length]!);
        break;
      }
      case "digital-colouring":
        ts.push(
          task(
            bi("Fill your garden with colour.", "अपने बगीचे में रंग भरो।"),
            [item("sky", "☁️", "Sky", "आसमान"), item("sun", "☀️", "Sun", "सूरज"), item("flower", "🌻", "Flower", "फूल"), item("tree", "🌳", "Tree", "पेड़")],
            {
              targets: [
                ...colors,
                item("orange", "🟠", "Orange", "नारंगी"),
                item("purple", "🟣", "Purple", "बैंगनी"),
              ],
            },
          ),
        );
        break;
      case "sticker-scene":
        ts.push(task(bi("Make your own little garden.", "अपना छोटा बगीचा बनाओ।"), [...animals, item("flower", "🌻", "Flower", "फूल")], { free: true }));
        break;
      case "complete-pattern": {
        const pats = [
          task(bi("Red, Blue, Red … what comes next?", "लाल, नीला, लाल … आगे क्या?"), colors.map((c, idx) => ({ ...c, correct: idx === 1 })), { story: bi("🔴  🔵  🔴  ❓", "🔴  🔵  🔴  ❓") }),
          task(bi("Yellow, Green, Yellow … what comes next?", "पीला, हरा, पीला … आगे क्या?"), colors.map((c, idx) => ({ ...c, correct: idx === 3 })), { story: bi("🟡  🟢  🟡  ❓", "🟡  🟢  🟡  ❓") }),
          task(bi("Blue, Yellow, Blue … what comes next?", "नीला, पीला, नीला … आगे क्या?"), colors.map((c, idx) => ({ ...c, correct: idx === 2 })), { story: bi("🔵  🟡  🔵  ❓", "🔵  🟡  🔵  ❓") }),
        ];
        ts.push(pats[r % pats.length]!);
        break;
      }
      case "bead-patterns":
      case "colour-patterns": {
        const seqs = [
          [colors[0]!, colors[1]!, { ...colors[0]!, id: "red-2" }, { ...colors[1]!, id: "blue-2" }],
          [colors[2]!, colors[2]!, colors[0]!, { ...colors[2]!, id: "yellow-2" }],
          [colors[0]!, colors[1]!, colors[2]!, { ...colors[0]!, id: "red-3" }],
        ];
        ts.push(
          sequence(
            bi("What comes next in the bead pattern?", "मोती पैटर्न में आगे क्या आएगा?"),
            seqs[r % seqs.length]!,
          ),
        );
        break;
      }
      case "memory-match":
        ts.push(
          task(bi("Find the matching picture pairs.", "एक जैसे चित्रों की जोड़ी खोजो।"), [
            ...animals,
            fruit[0]!,
            fruit[1]!,
            item("butterfly", "🦋", "Butterfly", "तितली"),
            item("flower", "🌻", "Flower", "फूल"),
          ]),
        );
        break;
      case "odd-one-out": {
        const odds = [
          choice(bi("Which one is not a fruit?", "इनमें कौन फल नहीं है?"), [fruit[0]!, fruit[1]!, item("car", "🚗", "Car", "गाड़ी"), item("banana", "🍌", "Banana", "केला")], 2),
          choice(bi("Which one does not fly?", "इनमें कौन नहीं उड़ता?"), [item("bird", "🐦", "Bird", "पक्षी"), item("bee", "🐝", "Bee", "मधुमक्खी"), item("bus", "🚌", "Bus", "बस"), item("butterfly", "🦋", "Butterfly", "तितली")], 2),
          choice(bi("Which one is not an animal?", "इनमें कौन जानवर नहीं है?"), [animals[0]!, animals[1]!, item("book", "📖", "Book", "किताब"), animals[2]!], 2),
        ];
        ts.push(odds[r % odds.length]!);
        break;
      }
      case "spot-it": {
        const spots = [
          choice(bi("Find the little butterfly in the garden.", "बगीचे में छोटी तितली खोजो।"), [item("butterfly", "🦋", "Butterfly", "तितली"), item("flower", "🌻", "Flower", "फूल"), item("tree", "🌳", "Tree", "पेड़"), item("bee", "🐝", "Bee", "मधुमक्खी")], 0),
          choice(bi("Spot the busy bee!", "मधुमक्खी को ढूँढो!"), [item("bee", "🐝", "Bee", "मधुमक्खी"), item("leaf", "🍃", "Leaf", "पत्ता"), item("sun", "☀️", "Sun", "सूरज"), item("bird", "🐦", "Bird", "पक्षी")], 0),
        ];
        ts.push(spots[r % spots.length]!);
        break;
      }
      case "jigsaw-friends":
        ts.push(task(bi("Put the picture pieces together.", "चित्र के टुकड़े जोड़ो।"), [item("elephant", "🐘", "Momo the elephant", "मोमो हाथी")]));
        break;
      case "light-sound":
      case "copy-rhythm":
        ts.push(task(bi("Listen, then play the same gentle pattern.", "सुनो, फिर वही हल्की ताल बजाओ।"), colors, { sequence: r % 2 ? [0, 2, 1, 2] : [0, 1, 2] }));
        break;
      case "animal-sounds": {
        const soundAnimals = [
          choice(bi("Listen to the animal sound! Who says Moo?", "असली आवाज़ सुनो! माँ कौन करती है?"), [item("cow", "🐮", "Cow", "गाय"), item("cat", "🐈", "Cat", "बिल्ली"), item("dog", "🐕", "Dog", "कुत्ता"), item("duck", "🦆", "Duck", "बत्तख")], 0),
          choice(bi("Listen to the animal sound! Who says Meow?", "असली आवाज़ सुनो! म्याऊँ कौन बोलती है?"), [item("cat", "🐈", "Cat", "बिल्ली"), item("dog", "🐕", "Dog", "कुत्ता"), item("cow", "🐮", "Cow", "गाय"), item("owl", "🦉", "Owl", "उल्लू")], 0),
          choice(bi("Listen to the animal sound! Who says Woof Woof?", "असली आवाज़ सुनो! भौं-भौं कौन करता है?"), [item("dog", "🐕", "Dog", "कुत्ता"), item("cat", "🐈", "Cat", "बिल्ली"), item("duck", "🦆", "Duck", "बत्तख"), item("sheep", "🐑", "Sheep", "भेड़")], 0),
          choice(bi("Listen to the bird sound! Who says Quack Quack?", "असली आवाज़ सुनो! क्वैक-क्वैक कौन करती है?"), [item("duck", "🦆", "Duck", "बत्तख"), item("cow", "🐮", "Cow", "गाय"), item("cat", "🐈", "Cat", "बिल्ली"), item("frog", "🐸", "Frog", "मेंढक")], 0),
          choice(bi("Listen to the animal sound! Who trumpets Pawoo?", "असली आवाज़ सुनो! सूँड़ से पाऊँ कौन करता है?"), [item("elephant", "🐘", "Elephant", "हाथी"), item("lion", "🦁", "Lion", "शेर"), item("dog", "🐕", "Dog", "कुत्ता"), item("cow", "🐮", "Cow", "गाय")], 0),
          choice(bi("Listen to the animal sound! Who croaks Ribbit?", "असली आवाज़ सुनो! टर्र-टर्र कौन करता है?"), [item("frog", "🐸", "Frog", "मेंढक"), item("duck", "🦆", "Duck", "बत्तख"), item("owl", "🦉", "Owl", "उल्लू"), item("cat", "🐈", "Cat", "बिल्ली")], 0),
          choice(bi("Listen to the animal sound! Who hoots Hoo Hoo?", "असली आवाज़ सुनो! रात में हू-हू कौन बोलता है?"), [item("owl", "🦉", "Owl", "उल्लू"), item("peacock", "🦚", "Peacock", "मोर"), item("parrot", "🦜", "Parrot", "तोता"), item("cat", "🐈", "Cat", "बिल्ली")], 0),
          choice(bi("Listen to the animal sound! Who says Baa Baa?", "असली आवाज़ सुनो! बैं-बैं कौन बोलती है?"), [item("sheep", "🐑", "Sheep", "भेड़"), item("cow", "🐮", "Cow", "गाय"), item("dog", "🐕", "Dog", "कुत्ता"), item("duck", "🦆", "Duck", "बत्तख")], 0),
        ];
        ts.push(soundAnimals[r % soundAnimals.length]!);
        break;
      }
      case "animal-homes":
        ts.push(
          match(
            bi("Help each animal find its home.", "हर जानवर को उसका घर पहुँचाओ।"),
            [item("bird", "🐦", "Bird", "पक्षी", "nest"), item("rabbit", "🐇", "Rabbit", "खरगोश", "burrow"), item("fish", "🐟", "Fish", "मछली", "pond")],
            [item("nest", "🪺", "Nest", "घोंसला"), item("burrow", "🕳️", "Burrow", "बिल"), item("pond", "🌊", "Pond", "तालाब")],
          ),
        );
        break;
      case "plant-growth":
        ts.push(sequence(bi("How does a plant grow? Put the pictures in order.", "पौधा कैसे बढ़ता है? चित्र क्रम में रखो।"), [item("seed", "🌰", "Seed", "बीज"), item("sprout", "🌱", "Sprout", "अंकुर"), item("plant", "🌿", "Plant", "पौधा"), item("flower", "🌻", "Flower", "फूल")]));
        break;
      case "five-senses": {
        const senses = [
          choice(bi("What do we use to hear a bird?", "पक्षी की आवाज़ सुनने के लिए क्या उपयोग करते हैं?"), [item("ear", "👂", "Ears", "कान"), item("eye", "👁️", "Eyes", "आँखें"), item("nose", "👃", "Nose", "नाक")], 0),
          choice(bi("What do we use to see a rainbow?", "इंद्रधनुष देखने के लिए क्या उपयोग करते हैं?"), [item("eye", "👁️", "Eyes", "आँखें"), item("ear", "👂", "Ears", "कान"), item("hand", "🖐️", "Hands", "हाथ")], 0),
          choice(bi("What do we use to smell a flower?", "फूल की खुशबू सूँघने के लिए क्या उपयोग करते हैं?"), [item("nose", "👃", "Nose", "नाक"), item("ear", "👂", "Ears", "कान"), item("foot", "🦶", "Feet", "पैर")], 0),
        ];
        ts.push(senses[r % senses.length]!);
        break;
      }
      case "weather-dress":
        ts.push(
          match(
            bi("Choose clothes for the weather.", "मौसम के अनुसार कपड़े चुनो।"),
            [item("raincoat", "🧥", "Raincoat", "रेनकोट", "rain"), item("hat", "👒", "Sun hat", "धूप की टोपी", "sun"), item("scarf", "🧣", "Scarf", "मफलर", "snow")],
            [item("rain", "🌧️", "Rain", "बारिश"), item("sun", "☀️", "Sunny", "धूप"), item("snow", "❄️", "Snow", "बर्फ़")],
          ),
        );
        break;
      case "body-parts": {
        const parts = [
          choice(bi("Find the hand.", "हाथ खोजो।"), [item("hand", "🖐️", "Hand", "हाथ"), item("foot", "🦶", "Foot", "पैर"), item("ear", "👂", "Ear", "कान")], 0),
          choice(bi("Find the foot.", "पैर खोजो।"), [item("foot", "🦶", "Foot", "पैर"), item("hand", "🖐️", "Hand", "हाथ"), item("eye", "👁️", "Eye", "आँख")], 0),
          choice(bi("Find the ear.", "कान खोजो।"), [item("ear", "👂", "Ear", "कान"), item("nose", "👃", "Nose", "नाक"), item("foot", "🦶", "Foot", "पैर")], 0),
        ];
        ts.push(parts[r % parts.length]!);
        break;
      }
      case "transport-time":
        ts.push(match(bi("Sort transport: land, water or air.", "यातायात छाँटो: ज़मीन, पानी या हवा।"), [item("car", "🚗", "Car", "गाड़ी", "land"), item("boat", "⛵", "Boat", "नाव", "water"), item("plane", "✈️", "Plane", "विमान", "air")], [item("land", "🛤️", "Land", "ज़मीन"), item("water", "🌊", "Water", "पानी"), item("air", "☁️", "Air", "हवा")]));
        break;
      case "wash-hands":
      case "tippy-tippy-tap":
        ts.push(
          r % 2 === 0
            ? sequence(bi("Put the handwashing and water-saving steps in order.", "हाथ धोने और पानी बचाने के चरण क्रम में रखो।"), [item("wet", "🚰", "Wet hands", "हाथ गीले करो"), item("soap", "🧼", "Add soap", "साबुन लगाओ"), item("rub", "👐", "Scrub gently", "हाथ मलो"), item("rinse", "💧", "Rinse", "धोओ"), item("off", "🛑", "Turn off tap", "नल बंद करो")])
            : sequence(bi("Turn off the tap to save water!", "पानी बचाने के लिए नल बंद करो!"), [item("bucket", "🪣", "Fill bucket", "बाल्टी भरो"), item("off", "🚰", "Turn off tap", "नल बंद करो"), item("water", "💧", "Save drops", "बूँदें बचाओ")]),
        );
        break;
      case "road-safety":
        ts.push(
          choice(
            bi(r % 2 ? "The traffic light is green for walking. What do we do?" : "The traffic light is red. What should we do with an adult?", r % 2 ? "हरी बत्ती होने पर क्या करें?" : "बत्ती लाल है। बड़े के साथ हमें क्या करना चाहिए?"),
            r % 2
              ? [item("look", "👀", "Look both ways and hold hands", "दोनों तरफ़ देखें और हाथ पकड़ें"), item("run", "🏃", "Run fast alone", "अकेले तेज़ दौड़ें")]
              : [item("stop", "🛑", "Stop and wait", "रुको और इंतज़ार करो"), item("run", "🏃", "Run across", "सड़क पर दौड़ो")],
            0,
          ),
        );
        break;
      case "feelings-faces":
        ts.push(match(bi("Match the feeling word to its face.", "भावना के शब्द को चेहरे से मिलाओ।"), [item("happy", "😊", "Happy face", "खुश चेहरा", "happy"), item("sad", "😢", "Sad face", "उदास चेहरा", "sad"), item("surprised", "😮", "Surprised face", "हैरान चेहरा", "surprised")], [item("happy", "😊", "Happy", "खुश"), item("sad", "😢", "Sad", "उदास"), item("surprised", "😮", "Surprised", "हैरान")]));
        break;
      case "kind-unkind":
        ts.push(
          task(
            bi("Pip dropped his crayons. What is a kind choice?", "पिप के क्रेयॉन गिर गए। दयालु काम क्या होगा?"),
            [item("help", "🤝", "Help pick them up", "उठाने में मदद करो", undefined, true), item("walk", "🚶", "Walk away", "चले जाओ", undefined, false)],
            { story: bi("Pip was drawing a rainbow. His crayons rolled onto the floor. Tara noticed.", "पिप इंद्रधनुष बना रहा था। उसके क्रेयॉन गिर गए। तारा ने देखा।") },
          ),
        );
        break;
      case "on-my-plate":
      case "healthy-plate": {
        const rounds = [
          match(bi("Put healthy food on the plate.", "थाली में पौष्टिक खाना रखो।"), [item("apple", "🍎", "Apple", "सेब", "plate"), item("carrot", "🥕", "Carrot", "गाजर", "plate"), item("candy", "🍬", "Sometimes sweet", "कभी-कभी की मिठाई", "sometimes")], [item("plate", "🍽️", "Everyday healthy plate", "रोज़ की थाली"), item("sometimes", "🍬", "Sometimes foods", "कभी-कभी")]),
          match(bi("Build a balanced meal on the plate!", "थाली में संतुलित भोजन लगाओ!"), [item("dal", "🥣", "Dal & Roti", "दाल-रोटी", "plate"), item("broccoli", "🥦", "Vegetables", "सब्ज़ियाँ", "plate"), item("mango", "🥭", "Fruit", "फल", "plate")], [item("plate", "🍽️", "My balanced plate", "मेरी संतुलित थाली")]),
        ];
        ts.push(rounds[r % rounds.length]!);
        break;
      }
      case "brush-teeth":
        ts.push(sequence(bi("Put the brushing steps in order.", "ब्रश करने के चरण क्रम में लगाओ।"), [item("paste", "🪥", "Add paste", "पेस्ट लगाओ"), item("brush", "😁", "Brush gently", "हल्के से ब्रश करो"), item("spit", "💧", "Rinse", "कुल्ला करो"), item("clean", "✨", "Clean brush", "ब्रश धोओ")]));
        break;
      case "magic-piano":
      case "drum-pad":
        ts.push(task(bi(slug === "magic-piano" ? "Make a little melody." : "Play your own gentle drum beat.", slug === "magic-piano" ? "एक छोटी धुन बनाओ।" : "अपनी हल्की ढोल की ताल बजाओ।"), colors, { free: true }));
        break;
      case "instrument-match": {
        const insts = [
          choice(bi("Which instrument has black and white keys?", "किस वाद्य में चाबियाँ होती हैं?"), [item("piano", "🎹", "Piano", "पियानो"), item("drum", "🥁", "Drum", "ढोल"), item("trumpet", "🎺", "Trumpet", "तुरही")], 0),
          choice(bi("Which instrument do we tap with sticks or hands?", "हम हाथ या छड़ी से किसे बजाते हैं?"), [item("drum", "🥁", "Drum", "ढोल"), item("piano", "🎹", "Piano", "पियानो"), item("trumpet", "🎺", "Trumpet", "तुरही")], 0),
          choice(bi("Which brass instrument do we blow?", "हम फूँक मारकर कौन-सा वाद्य बजाते हैं?"), [item("trumpet", "🎺", "Trumpet", "तुरही"), item("drum", "🥁", "Drum", "ढोल"), item("piano", "🎹", "Piano", "पियानो")], 0),
        ];
        ts.push(insts[r % insts.length]!);
        break;
      }
      case "story-sequence":
        ts.push(sequence(bi("Tell the story in order.", "कहानी क्रम में सुनाओ।"), [item("start", "🦆", "Duck leaves home", "बतख घर से चली"), item("rain", "🌧️", "Rain starts", "बारिश शुरू हुई"), item("help", "🐢", "Tara helps", "तारा ने मदद की"), item("home", "🏡", "Home together", "साथ में घर लौटे")]));
        break;
      case "story-adventures": {
        const stories = [
          bi("The Lost Little Duck: Pip heard a little duck calling by the pond.", "खोई नन्ही बतख: पिप ने तालाब के पास बतख की आवाज़ सुनी।"),
          bi("Momo and the Tiny Seed: Momo found a seed beside the path.", "मोमो और छोटा बीज: मोमो को रास्ते में बीज मिला।"),
          bi("The Sharing Picnic: Chintu packed a picnic and Pip arrived.", "मिल-बाँटकर पिकनिक: चिंटू पिकनिक लाया और पिप आया।"),
        ];
        ts.push(
          task(
            bi("What shall our friends do next?", "हमारे दोस्त आगे क्या करें?"),
            [
              item("a", "💛", ["Walk together to the pond", "Plant the seed", "Share the picnic"][r % 3] ?? "Help", ["साथ तालाब पर चलें", "बीज बोएँ", "खाना बाँटें"][r % 3] ?? "मदद", undefined, true),
              item("b", "🌿", ["Ask Tara to help", "Water the pot", "Invite Pip to sit"][r % 3] ?? "Help", ["तारा की मदद लें", "पानी दें", "पिप को पास बैठाएँ"][r % 3] ?? "मदद", undefined, true),
            ],
            { story: stories[r % stories.length]! },
          ),
        );
        break;
      }

      // === PROMPT B: 24 NEW GAMES ===
      case "knock-knock": {
        const helpers = [
          choice(bi("Knock knock! I bring your letters. Who am I?", "ठक ठक! मैं आपकी चिट्ठियाँ लाता हूँ। मैं कौन हूँ?"), [item("postman", "✉️", "Postman", "डाकिया"), item("chef", "🍳", "Chef", "रसोइया"), item("driver", "🚌", "Bus driver", "बस चालक")], 0),
          choice(bi("Knock knock! I help you feel better when you are unwell.", "ठक ठक! जब आप बीमार हों तो मैं मदद करती हूँ।"), [item("doctor", "🩺", "Doctor", "डॉक्टर"), item("farmer", "🌾", "Farmer", "किसान"), item("postman", "✉️", "Postman", "डाकिया")], 0),
          choice(bi("Knock knock! I grow healthy food in the fields.", "ठक ठक! मैं खेत में पौष्टिक अनाज उगाता हूँ।"), [item("farmer", "🌾", "Farmer", "किसान"), item("firefighter", "🚒", "Firefighter", "दमकलकर्मी"), item("shopkeeper", "🏪", "Shopkeeper", "दुकानदार")], 0),
          choice(bi("Knock knock! I drive the school bus safely.", "ठक ठक! मैं सुरक्षित स्कूल बस चलाती हूँ।"), [item("driver", "🚌", "Bus driver", "बस चालक"), item("nurse", "💊", "Nurse", "नर्स"), item("teacher", "📚", "Teacher", "शिक्षिका")], 0),
        ];
        ts.push(helpers[r % helpers.length]!);
        break;
      }
      case "walk-to-school": {
        const scenes = [
          task(bi("Time to leave home! What should we pack first?", "घर से निकलने का समय! सबसे पहले क्या पैक करें?"), [item("bag", "🎒", "Pack school bag", "स्कूल बैग पैक करें", undefined, true), item("ball", "⚽", "Only toys", "केवल खिलौने", undefined, false)], { character: "🏡" }),
          task(bi("We are near the road. Where do we walk?", "हम सड़क के पास हैं। कहाँ चलें?"), [item("footpath", "🚶", "Walk on footpath", "फ़ुटपाथ पर चलें", undefined, true), item("road", "🚗", "Middle of road", "सड़क के बीच में", undefined, false)], { character: "🛣️" }),
          task(bi("At the zebra crossing! What should we do?", "ज़ेब्रा क्रॉसिंग पर! हमें क्या करना चाहिए?"), [item("hold", "🤝", "Wait for green & hold adult hand", "हरी बत्ती का इंतज़ार करें", undefined, true), item("rush", "🏃", "Run across fast", "तेज़ दौड़ें", undefined, false)], { character: "🚦" }),
        ];
        ts.push(scenes[r % scenes.length]!);
        break;
      }
      case "numbo-jumbo": {
        const peanuts = (r % 5) + 2;
        ts.push(
          task(
            bi(`Feed Numbo ${peanuts} peanuts.`, `नंबो को ${peanuts} मूँगफली खिलाओ।`),
            Array.from({ length: peanuts + 1 }, (_, i) => item(`p-${r}-${i}`, "🥜", "Peanut", "मूँगफली", "numbo")),
            { targets: [item("numbo", "🐘", "Numbo", "नंबो")], targetCount: peanuts },
          ),
        );
        break;
      }
      case "one-two-twelve":
        ts.push(
          r % 2 === 0
            ? sequence(bi("Count from 1 to 6 on the clock!", "घड़ी पर 1 से 6 गिनो!"), [1, 2, 3, 4, 5, 6].map((v) => numberItem(v)))
            : sequence(bi("Count from 7 to 12 on the clock!", "घड़ी पर 7 से 12 गिनो!"), [7, 8, 9, 10, 11, 12].map((v) => numberItem(v))),
        );
        break;
      case "pyramid-rush": {
        const blocks = [
          item("row1", "🔺", "Row 1 (1 block)", "पंक्ति 1 (1 ब्लॉक)"),
          item("row2", "🟧", "Row 2 (2 blocks)", "पंक्ति 2 (2 ब्लॉक)"),
          item("row3", "🟨", "Row 3 (3 blocks)", "पंक्ति 3 (3 ब्लॉक)"),
          ...(r % 2 === 1 ? [item("row4", "🟫", "Row 4 (4 blocks)", "पंक्ति 4 (4 ब्लॉक)")] : []),
        ];
        ts.push(
          sequence(
            bi("Build the pyramid from top (1) to base!", "ऊपर 1 ब्लॉक से नीचे आधार तक पिरामिड बनाओ!"),
            blocks,
          ),
        );
        break;
      }
      case "little-shopper": {
        const goods = [
          { id: "banana", pic: "🍌", en: "Banana", hi: "केला", price: 2 },
          { id: "apple", pic: "🍎", en: "Apple", hi: "सेब", price: 5 },
          { id: "mango", pic: "🥭", en: "Mango", hi: "आम", price: 7 },
          { id: "milk", pic: "🥛", en: "Milk", hi: "दूध", price: 10 },
        ];
        const g = goods[r % goods.length]!;
        ts.push(
          task(
            bi(`Buy ${g.en} for ₹${g.price}.`, `${g.price} रुपये का ${g.hi} खरीदो।`),
            [item(g.id, g.pic, g.en, g.hi)],
            { targetCount: g.price },
          ),
        );
        break;
      }
      case "food-match":
        ts.push(
          r % 2 === 0
            ? match(bi("Where does each food come from?", "यह भोजन कहाँ से आता है?"), [item("milk", "🥛", "Milk", "दूध", "cow"), item("egg", "🥚", "Egg", "अंडा", "hen"), item("honey", "🍯", "Honey", "शहद", "bee")], [item("cow", "🐮", "Cow", "गाय"), item("hen", "🐔", "Hen", "मुर्गी"), item("bee", "🐝", "Bee", "मधुमक्खी")])
            : match(bi("Match foods that go together!", "साथ खाए जाने वाले भोजन मिलाओ!"), [item("bread", "🍞", "Bread", "ब्रेड", "butter"), item("rice", "🍚", "Rice", "चावल", "dal")], [item("butter", "🧈", "Butter", "मक्खन"), item("dal", "🥣", "Dal", "दाल")]),
        );
        break;
      case "body-rhyme": {
        const rhymes = [
          choice(bi("Head, head, nod nod nod! Tap the head.", "सिर, सिर, हिलाओ! सिर को छुओ।"), [item("head", "🙂", "Head", "सिर"), item("hand", "🖐️", "Hands", "हाथ"), item("foot", "🦶", "Feet", "पैर")], 0),
          choice(bi("Hands, hands, clap clap clap! Tap the hands.", "हाथ, हाथ, ताली बजाओ! हाथ को छुओ।"), [item("hand", "🖐️", "Hands", "हाथ"), item("foot", "🦶", "Feet", "पैर"), item("ear", "👂", "Ears", "कान")], 0),
          choice(bi("Feet, feet, stomp stomp stomp! Tap the feet.", "पैर, पैर, थपथपाओ! पैर को छुओ।"), [item("foot", "🦶", "Feet", "पैर"), item("hand", "🖐️", "Hands", "हाथ"), item("head", "🙂", "Head", "सिर")], 0),
        ];
        ts.push(rhymes[r % rhymes.length]!);
        break;
      }
      case "take-me-home":
        ts.push(
          task(
            bi(["Help the duckling get home!", "Help the puppy get home!", "Help the bunny get home!"][r % 3]!, ["बत्तख के बच्चे को घर पहुँचाओ!", "पिल्ले को घर पहुँचाओ!", "खरगोश को घर पहुँचाओ!"][r % 3]!),
            [],
            { character: ["🐥", "🐕", "🐇"][r % 3], targetCount: 3 + (r % 2) },
          ),
        );
        break;
      case "where-do-i-live":
        ts.push(
          match(
            bi("Where does each animal live?", "हर जानवर कहाँ रहता है?"),
            [item("fish", "🐟", "Fish", "मछली", "ocean"), item("camel", "🐪", "Camel", "ऊँट", "desert"), item("monkey", "🐒", "Monkey", "बंदर", "jungle")],
            [item("ocean", "🌊", "Ocean", "समुद्र"), item("desert", "🏜️", "Desert", "रेगिस्तान"), item("jungle", "🌳", "Jungle", "जंगल")],
          ),
        );
        break;
      case "my-green-thumb":
        ts.push(task(bi("Let's grow a plant! Choose a seed, water it, and give it sun.", "चलो, पौधा उगाएँ! बीज बोओ, पानी दो और धूप दिखाओ।"), []));
        break;
      case "my-happy-seasons":
        ts.push(
          match(
            bi("Match clothes and things to each season!", "मौसम के अनुसार चीज़ें मिलाओ!"),
            [item("scarf", "🧣", "Warm scarf", "गरम मफलर", "winter"), item("raincoat", "🧥", "Raincoat", "रेनकोट", "rainy"), item("mango", "🥭", "Summer mango", "गर्मी का आम", "summer")],
            [item("winter", "❄️", "Winter", "सर्दी"), item("rainy", "🌧️", "Rainy", "बारिश"), item("summer", "☀️", "Summer", "गर्मी")],
          ),
        );
        break;
      case "out-of-the-box":
        ts.push(
          task(
            bi("What can this cardboard box become?", "यह डिब्बा क्या बन सकता है?"),
            [
              item("boat", "⛵", "A sailing boat", "तैरती नाव"),
              item("house", "🏡", "A cosy house", "प्यारा घर"),
              item("robot", "🤖", "A friendly robot", "दोस्त रोबोट"),
              item("car", "🚗", "A racing car", "तेज़ गाड़ी"),
            ],
            { free: true },
          ),
        );
        break;
      case "its-a-trip": {
        const trips = [
          { country: "Japan", hiCountry: "जापान", items: [item("camera", "📷", "Camera", "कैमरा", undefined, true), item("coat", "🧥", "Jacket", "जैकेट", undefined, true), item("snow", "🎿", "Skiing", "स्की", undefined, false)], landmarks: [item("fuji", "🗻", "Mount Fuji · Konnichiwa!", "माउंट फ़ूजी · कोन्निचिवा!"), item("train", "🚄", "Bullet Train", "बुलेट ट्रेन")] },
          { country: "Egypt", hiCountry: "मिस्र", items: [item("hat", "👒", "Sun Hat", "धूप टोपी", undefined, true), item("water", "💧", "Water Bottle", "पानी की बोतल", undefined, true), item("snow", "❄️", "Snow Boots", "बर्फ़ के जूते", undefined, false)], landmarks: [item("pyramid", "🔺", "Pyramids · Ahlan!", "पिरामिड · अहलान!"), item("camel", "🐪", "Desert Camel", "ऊँट")] },
          { country: "Brazil", hiCountry: "ब्राज़ील", items: [item("sun", "🕶️", "Sunglasses", "धूप का चश्मा", undefined, true), item("shirt", "👕", "Light Shirt", "हल्की कमीज़", undefined, true), item("scarf", "🧣", "Heavy Scarf", "मोटा मफलर", undefined, false)], landmarks: [item("forest", "🌳", "Rainforest · Olá!", "वर्षावन · ओला!"), item("bird", "🦜", "Colourful Macaw", "रंगीन तोता")] },
        ];
        const t = trips[r % trips.length]!;
        ts.push(
          task(
            bi(`Pack your bag, we're going to ${t.country}!`, `अपना बैग पैक करो, हम ${t.hiCountry} जा रहे हैं!`),
            t.items,
            { targets: t.landmarks, story: bi(t.country, t.hiCountry) },
          ),
        );
        break;
      }
      case "match-my-side":
        ts.push(
          choice(
            bi("Finish the other half so both sides match!", "दूसरी तरफ़ पूरा करो!"),
            [item("butterfly", "🦋", "Matching Butterfly", "पूरी तितली"), item("tree", "🌳", "Tree", "पेड़"), item("car", "🚗", "Car", "गाड़ी")],
            0,
            // set character for mirror preview
          ),
        );
        ts[ts.length - 1] = { ...ts[ts.length - 1]!, character: "🦋" };
        break;
      case "fashion-factory": {
        const occasions = [
          task(bi("It's raining! Pick the right clothes.", "बारिश हो रही है! सही कपड़े चुनो।"), [item("raincoat", "🧥", "Raincoat", "रेनकोट", undefined, true), item("boots", "👢", "Rain boots", "बारिश के जूते", undefined, true), item("snow", "❄️", "Snowball", "बर्फ़ का गोला", undefined, false)], { story: bi("Rainy Day", "बारिश का दिन"), targetCount: 2 }),
          task(bi("It's a sunny hot day! Pick light clothes.", "तेज़ धूप है! हल्के कपड़े चुनो।"), [item("hat", "👒", "Sun hat", "धूप टोपी", undefined, true), item("shirt", "👕", "Cotton shirt", "सूती कमीज़", undefined, true), item("scarf", "🧣", "Woollen scarf", "ऊनी मफलर", undefined, false)], { story: bi("Sunny Day", "धूप का दिन"), targetCount: 2 }),
        ];
        ts.push(occasions[r % occasions.length]!);
        break;
      }
      case "heavy-or-light": {
        const pairs = [
          choice(bi("Which one is heavier?", "कौन-सा ज़्यादा भारी है?"), [item("elephant", "🐘", "Elephant", "हाथी"), item("mouse", "🐁", "Mouse", "चूहा")], 0),
          choice(bi("Which one is lighter?", "कौन-सा ज़्यादा हल्का है?"), [item("leaf", "🍃", "Leaf", "पत्ता"), item("car", "🚗", "Car", "गाड़ी")], 0),
          choice(bi("Which one is heavier?", "कौन-सा ज़्यादा भारी है?"), [item("watermelon", "🍉", "Watermelon", "तरबूज़"), item("apple", "🍎", "Apple", "सेब")], 0),
        ];
        ts.push(pairs[r % pairs.length]!);
        break;
      }
      case "metal-or-not":
        ts.push(
          task(
            bi("Does the magnet stick? Tap the magnetic metal items!", "क्या चुंबक चिपकता है? धातु की चीज़ें चुनो!"),
            [
              item("key", "🔑", "Iron Key", "लोहे की चाबी", "metal", true),
              item("paperclip", "📎", "Steel Clip", "स्टील क्लिप", "metal", true),
              item("wood", "🪵", "Wood Block", "लकड़ी", "other", false),
              item("paper", "📄", "Paper", "कागज़", "other", false),
            ],
          ),
        );
        break;
      case "stick-it":
        ts.push(
          match(
            bi("Stick each piece in the right place!", "हर स्टिकर सही जगह चिपकाओ!"),
            [item("sun", "☀️", "Sun", "सूरज", "sky"), item("fish", "🐟", "Fish", "मछली", "water"), item("flower", "🌻", "Flower", "फूल", "garden")],
            [item("sky", "☁️", "Sky", "आसमान"), item("water", "🌊", "Pond", "पानी"), item("garden", "🌱", "Garden", "बगीचा")],
          ),
        );
        break;
      case "festival-friends": {
        const fests = [
          choice(bi("Which festival has bright colours?", "किस त्योहार में रंग खेलते हैं?"), [item("holi", "🎨", "Holi", "होली"), item("diwali", "🪔", "Diwali", "दीवाली"), item("eid", "🌙", "Eid", "ईद")], 0),
          choice(bi("Which festival glows with diyas and rangoli?", "किस त्योहार में दीये और रंगोली सजाते हैं?"), [item("diwali", "🪔", "Diwali", "दीवाली"), item("christmas", "🎄", "Christmas", "क्रिसमस"), item("holi", "🎨", "Holi", "होली")], 0),
          choice(bi("Which festival greets friends with the crescent moon?", "चाँद देखकर कौन-सा त्योहार मनाते हैं?"), [item("eid", "🌙", "Eid", "ईद"), item("christmas", "🎄", "Christmas", "क्रिसमस"), item("diwali", "🪔", "Diwali", "दीवाली")], 0),
          choice(bi("Which festival decorates a sparkling tree and star?", "किस त्योहार में पेड़ और तारा सजाते हैं?"), [item("christmas", "🎄", "Christmas", "क्रिसमस"), item("holi", "🎨", "Holi", "होली"), item("eid", "🌙", "Eid", "ईद")], 0),
        ];
        ts.push(fests[r % fests.length]!);
        break;
      }
      // === MASTER UPGRADE: REBUILT COLOURS, 2D & 3D SHAPES & COMPLETE THEME A–F GAMES ===
      case "match-same-colour":
        ts.push(
          match(
            bi("Match each object to the colour card with the same colour and symbol!", "समान रंग और चिह्न वाले कार्ड से वस्तु को मिलाओ!"),
            [
              item("apple", "🍎", "Red Apple", "लाल सेब", "red"),
              item("mango", "🥭", "Yellow Mango", "पीला आम", "yellow"),
              item("broccoli", "🥦", "Green Veggie", "हरी सब्ज़ी", "green"),
            ],
            [colors[0]!, colors[2]!, colors[3]!],
          ),
        );
        break;
      case "find-all-colour": {
        const hunts = [
          task(
            bi("Look at the Red clue! Tap the RED ♥ one.", "लाल ♥ रंग देखो और सही वस्तु चुनो!"),
            [item("apple", "🍎", "Apple", "सेब", undefined, true), item("mango", "🥭", "Mango", "आम"), item("broccoli", "🥦", "Broccoli", "ब्रोकली")],
            { visualAid: { kind: "colour-swatch", hex: "#EF4444", icon: "♥", word: "Red", hiWord: "लाल" } },
          ),
          task(
            bi("Look at the Yellow clue! Tap the YELLOW ★ fruit.", "पीला ★ रंग देखो और सही फल चुनो!"),
            [item("banana", "🍌", "Banana", "केला", undefined, true), item("tomato", "🍅", "Tomato", "टमाटर"), item("grapes", "🍇", "Grapes", "अंगूर")],
            { visualAid: { kind: "colour-swatch", hex: "#EAB308", icon: "★", word: "Yellow", hiWord: "पीला" } },
          ),
          task(
            bi("Look at the Green clue! Tap the GREEN ♣ friend.", "हरा ♣ रंग देखो और सही मित्र चुनो!"),
            [item("parrot", "🦜", "Parrot", "तोता", undefined, true), item("orange", "🍊", "Orange", "संतरा"), item("sun", "☀️", "Sun", "सूरज")],
            { visualAid: { kind: "colour-swatch", hex: "#22C55E", icon: "♣", word: "Green", hiWord: "हरा" } },
          ),
        ];
        ts.push(hunts[r % hunts.length]!);
        break;
      }
      case "colour-name-listen": {
        const spokenList = [
          choice(bi("Listen & pick Blue ● (नीला).", "सुनकर नीला ● चुनें।"), [colors[1]!, colors[0]!, colors[2]!, colors[3]!], 0),
          choice(bi("Listen & pick Yellow ★ (पीला).", "सुनकर पीला ★ चुनें।"), [colors[2]!, colors[0]!, colors[1]!, colors[3]!], 0),
          choice(bi("Listen & pick Red ♥ (लाल).", "सुनकर लाल ♥ चुनें।"), [colors[0]!, colors[1]!, colors[2]!, colors[3]!], 0),
        ];
        ts.push(spokenList[r % spokenList.length]!);
        break;
      }
      case "shapes-everyday-2d":
        ts.push(
          match(
            bi("Match each everyday object to its flat 2D shape!", "हर वस्तु को उसकी समतल 2D आकृति से मिलाओ!"),
            [
              item("sun", "☀️", "Wheel / Sun", "पहिया / सूरज", "circle"),
              item("book", "📖", "Book", "किताब", "rectangle"),
              item("pyramid", "🔺", "Samosa Slice", "समोसा", "triangle"),
            ],
            [
              item("circle", "●", "Circle (2D)", "गोला (2D)"),
              item("rectangle", "■", "Rectangle (2D)", "आयत (2D)"),
              item("triangle", "▲", "Triangle (2D)", "त्रिभुज (2D)"),
            ],
          ),
        );
        break;
      case "sort-shapes-2d": {
        const shapeRounds = [
          match(
            bi("Sort objects into Circle, Square, or Triangle trays!", "गोला, वर्ग और त्रिभुज के खानों में वस्तुएँ रखो!"),
            [
              item("clock", "🕒", "Round Clock", "गोल घड़ी", "circle"),
              item("dice", "🎲", "Square Block", "चौकोर ब्लॉक", "square"),
              item("pyramid", "🔺", "Triangle Flag", "तिकोनी झंडी", "triangle"),
            ],
            [
              item("circle", "●", "Circle Tray", "गोला"),
              item("square", "■", "Square Tray", "वर्ग"),
              item("triangle", "▲", "Triangle Tray", "त्रिभुज"),
            ],
          ),
          match(
            bi("Count the corners! Sort into Circle, Triangle, or Rectangle.", "कोने गिनो! गोला, त्रिभुज या आयत में रखो।"),
            [
              item("sun", "☀️", "Round Sun", "गोल सूरज", "circle"),
              item("book", "📖", "Long Book", "आयत किताब", "rectangle"),
              item("samosa", "🔺", "Samosa Slice", "समोसा", "triangle"),
            ],
            [
              item("circle", "●", "Circle Tray", "गोला"),
              item("rectangle", "■", "Rectangle Tray", "आयत"),
              item("triangle", "▲", "Triangle Tray", "त्रिभुज"),
            ],
          ),
          match(
            bi("Find curved & straight sides! Match each shape tray.", "गोल और सीधी भुजाएँ ढूँढकर सही खाने में रखो!"),
            [
              item("sphere", "⚽", "Ball", "गेंद", "circle"),
              item("box", "📦", "Square Box", "चौकोर डिब्बा", "square"),
              item("cone", "🎉", "Party Hat", "जन्मदिन टोपी", "triangle"),
            ],
            [
              item("circle", "●", "Circle Tray", "गोला"),
              item("square", "■", "Square Tray", "वर्ग"),
              item("triangle", "▲", "Triangle Tray", "त्रिभुज"),
            ],
          ),
        ];
        ts.push(shapeRounds[r % shapeRounds.length]!);
        break;
      }
      case "assemble-shape-scene":
        ts.push(
          task(
            bi("Put the 2D shape pieces together to build the picture!", "2D आकृतियों के टुकड़े जोड़कर चित्र पूरा करो!"),
            [
              item("triangle", "▲", "Roof Triangle", "तिकोनी छत"),
              item("square", "■", "Wall Square", "चौकोर दीवार"),
              item("rectangle", "■", "Door Rectangle", "आयत दरवाज़ा"),
            ],
            { character: ["house", "tree", "sun"][r % 3] },
          ),
        );
        break;
      case "explore-3d-shapes":
        ts.push(
          match(
            bi("Match solid 3D shapes to objects you can hold in your hand!", "ठोस 3D आकृतियों को असली वस्तुओं से मिलाओ!"),
            [
              item("dice", "🎲", "Dice Box", "पासा", "cube"),
              item("orange", "🍊", "Round Ball / Orange", "गेंद / संतरा", "sphere"),
              item("drum", "🥁", "Drum Tube", "ड्रम", "cylinder"),
              item("party-hat", "🎉", "Birthday Cap", "जन्मदिन टोपी", "cone"),
            ].slice(0, r % 2 === 0 ? 3 : 4),
            [
              item("cube", "cube", "Cube (3D)", "घन (3D)"),
              item("sphere", "sphere", "Sphere (3D)", "ठोस गोला (3D)"),
              item("cylinder", "cylinder", "Cylinder (3D)", "बेलन (3D)"),
              item("cone", "cone", "Cone (3D)", "शंकु (3D)"),
            ].slice(0, r % 2 === 0 ? 3 : 4),
          ),
        );
        break;
      case "myself-family": {
        const prompts = [
          choice(bi("Who reads stories and loves you at home? Your Family!", "घर पर कहानी कौन सुनाता है? हमारा परिवार!"), [item("house", "🏡", "My Family", "मेरा परिवार"), item("bus", "🚌", "School Bus", "स्कूल बस"), item("tree", "🌳", "Park Tree", "पेड़")], 0),
          choice(bi("What do we pack for school with our name label?", "हम अपने नाम के साथ स्कूल क्या ले जाते हैं?"), [item("bag", "🎒", "My School Bag", "मेरा बस्ता"), item("bed", "🛏", "Bed", "बिस्तर"), item("pot", "🥣", "Cooking Pot", "कड़ाही")], 0),
          choice(bi("Tap your friendly animal friend card: Centennial Owl!", "अपने प्यारे मित्र सेंटेंनियल उल्लू को चुनें!"), [item("owl", "🦉", "Centennial Owl", "सेंटेंनियल उल्लू"), item("broom", "🧹", "Broom", "झाड़ू"), item("car", "🚗", "Car", "गाड़ी")], 0),
        ];
        ts.push(prompts[r % prompts.length]!);
        break;
      }
      case "my-home-school":
        ts.push(
          match(
            bi("Place home and school objects into their right corner!", "घर और स्कूल की वस्तुओं को सही कोने में रखो!"),
            [
              item("book", "📖", "Story Book", "किताब", "school"),
              item("bed", "🛏", "Pillow & Bed", "बिस्तर", "home"),
              item("bag", "🎒", "School Bag", "स्कूल बैग", "school"),
              item("pot", "🥣", "Kitchen Bowl", "रसोई कटोरा", "home"),
            ],
            [item("school", "🏫", "Classroom", "कक्षा"), item("home", "🏡", "Cosy Home", "मेरा घर")],
          ),
        );
        break;
      case "birds-garden": {
        const birds = [
          choice(bi("Which colourful bird dances happily in the rain?", "बारिश में सुंदर पंख फैलाकर कौन नाचता है?"), [item("peacock", "🦚", "Peacock", "मोर"), item("duck", "🦆", "Duck", "बत्तख"), item("owl", "🦉", "Owl", "उल्लू")], 0),
          choice(bi("Which green bird has a bright red curved beak?", "लाल चोंच वाला हरा पक्षी कौन है?"), [item("parrot", "🦜", "Parrot", "तोता"), item("peacock", "🦚", "Peacock", "मोर"), item("cow", "🐮", "Cow", "गाय")], 0),
          choice(bi("Which bird swims calmly and says Quack-Quack?", "पानी में तैरकर क्वैक-क्वैक कौन करती है?"), [item("duck", "🦆", "Duck", "बत्तख"), item("parrot", "🦜", "Parrot", "तोता"), item("owl", "🦉", "Owl", "उल्लू")], 0),
        ];
        ts.push(birds[r % birds.length]!);
        break;
      }
      case "solar-system-explorer": {
        const spaceQ = [
          choice(bi("Which bright star shines in our daytime sky and warms Earth?", "दिन में आसमान में कौन चमकता है?"), [item("sun", "☀️", "Sun", "सूर्य"), item("moon", "🌙", "Moon", "चंद्रमा"), item("mars", "mars", "Mars", "मंगल ग्रह")], 0),
          choice(bi("Which blue and green planet is our home?", "नीला और हरा ग्रह पृथ्वी — हमारा घर कौन-सा है?"), [item("earth", "🌍", "Earth", "पृथ्वी"), item("saturn", "🪐", "Saturn", "शनि ग्रह"), item("sun", "☀️", "Sun", "सूर्य")], 0),
          choice(bi("Which planet wears glowing rings all around it?", "चमकते छल्ले वाला ग्रह कौन-सा है?"), [item("saturn", "🪐", "Saturn", "शनि ग्रह"), item("earth", "🌍", "Earth", "पृथ्वी"), item("moon", "🌙", "Moon", "चंद्रमा")], 0),
        ];
        ts.push(spaceQ[r % spaceQ.length]!);
        break;
      }
      case "english-phonics-pop": {
        const ph = [
          {
            ...choice(bi("Pop the letter that makes /æ/ for Apple!", "Apple की पहली ध्वनि वाला अक्षर फोड़ो!"), [item("A", "A", "A", "A"), item("B", "B", "B", "B"), item("S", "S", "S", "S")], 0),
            visualAid: { kind: "phonics-picture" as const, icon: "🍎", word: "Apple", hiWord: "सेब" },
          },
          {
            ...choice(bi("Pop the letter that makes /b/ for Banana!", "Banana की पहली ध्वनि वाला अक्षर फोड़ो!"), [item("B", "B", "B", "B"), item("M", "M", "M", "M"), item("A", "A", "A", "A")], 0),
            visualAid: { kind: "phonics-picture" as const, icon: "🍌", word: "Banana", hiWord: "केला" },
          },
          {
            ...choice(bi("Pop the letter that makes /m/ for Mango!", "Mango की पहली ध्वनि वाला अक्षर फोड़ो!"), [item("M", "M", "M", "M"), item("S", "S", "S", "S"), item("C", "C", "C", "C")], 0),
            visualAid: { kind: "phonics-picture" as const, icon: "🥭", word: "Mango", hiWord: "आम" },
          },
        ];
        ts.push(ph[r % ph.length]!);
        break;
      }
      case "hindi-swar-vyanjan":
        ts.push(
          r % 2 === 0
            ? match(
                bi("Match each Hindi Swar vowel to the picture starting with its sound!", "हर हिंदी स्वर को उसकी ध्वनि वाले चित्र से मिलाओ!"),
                [item("अ", "अ", "अ", "अ", "apple"), item("आ", "आ", "आ", "आ", "mango"), item("उ", "उ", "उ", "उ", "owl")],
                [item("apple", "🍎", "Anar (Pomegranate)", "अनार"), item("mango", "🥭", "Aam (Mango)", "आम"), item("owl", "🦉", "Ullu (Owl)", "उल्लू")],
              )
            : match(
                bi("Match each Hindi Vyanjan letter to its matching picture!", "हर हिंदी व्यंजन को उसके सही चित्र से मिलाओ!"),
                [item("क", "क", "क", "क", "flower"), item("ग", "ग", "ग", "ग", "cow"), item("म", "म", "म", "म", "fish")],
                [item("flower", "🪷", "Kamal (Lotus)", "कमल"), item("cow", "🐮", "Gaay (Cow)", "गाय"), item("fish", "🐟", "Machhli (Fish)", "मछली")],
              ),
        );
        break;
      case "spatial-concepts": {
        const sp = [
          {
            ...choice(bi("Look at the picture! Where are the mangoes?", "चित्र देखो! आम कहाँ रखे हैं?"), [item("basket", "🧺", "Inside the basket", "टोकरी के अंदर"), item("tree", "🌳", "Outside on grass", "बाहर घास पर")], 0),
            visualAid: { kind: "spatial-scene" as const, spatialRelation: "in" as const, icon: "🥭" },
          },
          {
            ...choice(bi("Look at the sky! Where is the kite?", "आसमान देखो! पतंग कहाँ उड़ रही है?"), [item("up", "⬆️", "Up in the sky", "आसमान में ऊपर"), item("down", "⬇️", "Down on the ground", "नीचे ज़मीन पर")], 0),
            visualAid: { kind: "spatial-scene" as const, spatialRelation: "up" as const, icon: "🪁" },
          },
          {
            ...choice(bi("Look at the pond! Where is the fish?", "तालाब देखो! मछली कहाँ है?"), [item("water", "🌊", "Under the water", "पानी के नीचे"), item("sun", "☀️", "Up on a cloud", "बादल के ऊपर")], 0),
            visualAid: { kind: "spatial-scene" as const, spatialRelation: "under" as const, icon: "🐟" },
          },
        ];
        ts.push(sp[r % sp.length]!);
        break;
      }
      case "empathy-sharing":
        ts.push(
          task(
            bi("Ananya forgot her snacks today. What shows empathy and sharing?", "अनन्या आज अपना टिफ़िन भूल गई। दयालु और मिल-बाँटकर करने वाला काम क्या है?"),
            [
              item("share", "❤️", "Share half your apple kindly", "प्यार से आधा सेब बाँटें", undefined, true),
              item("wait", "🤝", "Ask teacher & offer help gently", "शिक्षिका से पूछें व मदद करें", undefined, true),
            ],
            { story: bi("At lunch break, Ananya looked worried beside her empty desk.", "लंच के समय अनन्या खाली डेस्क देखकर थोड़ा उदास थी।") },
          ),
        );
        break;
      case "fireless-cooking":
        ts.push(
          sequence(
            bi("Make safe fireless fruit chaat step by step!", "बिना आग के सुरक्षित फ्रूट चाट क्रम से बनाओ!"),
            [
              item("wash", "🧼", "1. Wash hands & fruits", "१. हाथ और फल धोएँ"),
              item("cut", "🍌", "2. Peel soft banana", "२. केला छीलें"),
              item("bowl", "🥣", "3. Mix in bowl", "३. कटोरे में मिलाएँ"),
              item("lemon", "🍋", "4. Squeeze lemon & enjoy!", "४. नींबू डालकर परोसें!"),
            ],
          ),
        );
        break;
      case "transport-explorer":
        ts.push(
          match(
            bi("Match each Indian vehicle to where it travels!", "हर भारतीय वाहन को उसके सही मार्ग से मिलाओ!"),
            [
              item("auto", "🛺", "Auto-Rickshaw", "ऑटो रिक्शा", "road"),
              item("train", "🚂", "Train", "रेलगाड़ी", "track"),
              item("boat", "⛵", "Boat", "नाव", "water"),
              item("plane", "✈️", "Airplane", "हवाई जहाज़", "sky"),
            ].slice(0, r % 2 === 0 ? 3 : 4),
            [
              item("road", "🛣️", "Road", "सड़क"),
              item("track", "🛤️", "Railway Track", "रेल पटरी"),
              item("water", "🌊", "Water", "पानी"),
              item("sky", "☁️", "Sky", "आसमान"),
            ].slice(0, r % 2 === 0 ? 3 : 4),
          ),
        );
        break;
      case "sink-or-float":
        ts.push(
          match(
            bi("Predict and sort: does it Float on water or Sink down?", "अनुमान लगाओ: पानी पर तैरेगा या नीचे डूबेगा?"),
            [
              item("leaf", "🍃", "Dry Leaf", "सूखा पत्ता", "float"),
              item("boat", "⛵", "Toy Boat", "खिलौना नाव", "float"),
              item("key", "🔑", "Iron Key", "लोहे की चाबी", "sink"),
              item("nail", "📌", "Metal Nail", "लोहे की कील", "sink"),
            ],
            [
              item("float", "🌊", "Floats on top!", "तैरता है!"),
              item("sink", "⬇️", "Sinks down!", "डूब जाता है!"),
            ],
          ),
        );
        break;
      case "poetry-rhymes-fun": {
        const poems = [
          choice(bi("Twinkle up high, bright little star! Which rhymes with STAR?", "ऊपर चमकता तारा — Star से मिलता शब्द चुनें!"), [item("car", "🚗", "Car (Star - Car)", "गाड़ी (Star - Car)"), item("bed", "🛏", "Bed", "बिस्तर"), item("milk", "🥛", "Milk", "दूध")], 0),
          choice(bi("तारा-तारा आसमान में प्यारा! ‘तारा’ से तुकबंदी शब्द चुनें:", "‘तारा’ से मिलता-जुलता तुकांत शब्द चुनें!"), [item("tara", "⭐", "तारा — प्यारा", "तारा — प्यारा"), item("bus", "🚌", "बस", "बस"), item("seb", "🍎", "सेब", "सेब")], 0),
        ];
        ts.push(poems[r % poems.length]!);
        break;
      }
      default:
        ts.push(
          choice(
            bi("Find the friendly owl.", "प्यारा उल्लू खोजो।"),
            [item("owl", "🦉", "Centennial Owl", "सेंटेंनियल उल्लू"), item("rabbit", "🐇", "Pip", "पिप")],
            0,
          ),
        );
    }
  }
  return ts;
}

const textSchema = z.object({ en: z.string().min(1), hi: z.string().min(1) });
const itemSchema = z.object({
  id: z.string(),
  label: textSchema,
  picture: z.string(),
  target: z.string().optional(),
  correct: z.boolean().optional(),
  visualCount: z.number().optional(),
  visualIcon: z.string().optional(),
});

export const expandedConfigSchema = z.object({
  version: z.literal(2),
  template: z.enum(GAME_TEMPLATES),
  icon: z.string(),
  category: z.string(),
  domains: z.array(z.string()).min(1),
  themes: z.array(z.string()).optional(),
  curriculumThemeId: z.string().optional(),
  curriculumThemeIds: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  teacherNote: textSchema.optional(),
  tasks: z
    .array(
      z.object({
        prompt: textSchema,
        hint: textSchema,
        items: z.array(itemSchema),
        targets: z.array(itemSchema).optional(),
        order: z.array(z.string()).optional(),
        character: z.string().optional(),
        strokes: z.array(z.string()).optional(),
        targetCount: z.number().optional(),
        story: textSchema.optional(),
        sequence: z.array(z.number()).optional(),
        free: z.boolean().optional(),
        visualAid: z
          .object({
            kind: z.enum(["addition", "number-line", "phonics-picture", "spatial-scene", "solar-system", "colour-swatch", "ten-frame"]),
            leftCount: z.number().optional(),
            rightCount: z.number().optional(),
            icon: z.string().optional(),
            word: z.string().optional(),
            hiWord: z.string().optional(),
            hex: z.string().optional(),
            nums: z.array(z.number()).optional(),
            missingIndex: z.number().optional(),
            spatialRelation: z.enum(["in", "up", "under", "on"]).optional(),
          })
          .optional(),
      }),
    )
    .min(1),
  followUp: textSchema,
  audio: z.record(z.string(), z.string()).optional(),
  images: z.record(z.string(), z.string()).optional(),
  voice: z.record(z.string(), z.union([textSchema, z.array(textSchema)])).optional(),
  __play: z
    .object({
      level: z.union([z.number(), z.literal("auto")]),
      rounds: z.number(),
      character: z.string().optional(),
    })
    .optional(),
});

const SLUG_REPLACEMENTS: Record<string, string> = {
  "match-shadow": "shadow",
  "healthy-plate": "on-my-plate",
};

export function resolveExpandedConfig(config: unknown): ExpandedConfig | null {
  const parsed = expandedConfigSchema.safeParse(config);
  if (parsed.success) return parsed.data;
  if (!config || typeof config !== "object" || !("catalogKey" in config) || typeof config.catalogKey !== "string") {
    return null;
  }
  const normalizedKey = SLUG_REPLACEMENTS[config.catalogKey] ?? config.catalogKey;
  const row = CATALOG_DATA.find((r) => r.slug === normalizedKey);
  if (!row) return null;
  const category = GAME_CATEGORIES.find((c) => c.id === row.category);
  const tasks = buildTasks(row.slug);
  const firstTask = tasks[0];

  const base: ExpandedConfig = {
    version: 2,
    template: row.template,
    category: row.category,
    domains: [...(row.domains ?? category?.domains ?? ["cognitive"])],
    themes: [...row.themes],
    featured: Boolean(row.featured),
    teacherNote:
      row.slug === "metal-or-not"
        ? bi("A magnet sticks to some metals (iron, steel), not all metals.", "चुंबक कुछ धातुओं (लोहा, स्टील) से चिपकता है।")
        : undefined,
    icon: row.icon,
    tasks,
    followUp:
      followUps[row.category] ??
      bi("Try it together away from the screen.", "स्क्रीन से दूर साथ में कोशिश करें।"),
    voice: buildDefaultVoice(
      row.slug,
      firstTask?.prompt.en ?? row.en,
      firstTask?.prompt.hi ?? row.hi,
    ),
  };

  if ("__play" in config) {
    const opts = z
      .object({
        level: z.union([z.number(), z.literal("auto")]),
        rounds: z.number(),
        character: z.string().optional(),
      })
      .safeParse(config.__play);
    if (opts.success) base.__play = opts.data;
  }
  return base;
}

export function buildExpandedTasks(
  config: unknown,
  language: Language,
  age: string,
): ExpandedTask[] | null {
  const cfg = resolveExpandedConfig(config);
  if (!cfg) return null;
  const rounds = cfg.__play?.rounds ?? (age === "2-3" ? 3 : 5);
  const level = cfg.__play?.level === "auto" ? 1 : cfg.__play?.level ?? 1;
  const pool = cfg.__play?.character
    ? cfg.tasks.filter((t) => t.character === cfg.__play?.character)
    : cfg.tasks;
  return Array.from({ length: rounds }, (_, r) => {
    const d = pool[r % pool.length] ?? cfg.tasks[0];
    if (!d) throw new Error("Game has no tasks");
    return {
      kind: "expanded",
      id: `expanded-${r}`,
      prompt: d.prompt[language],
      hint: d.hint[language],
      success:
        language === "hi"
          ? ["वाह, तुमने कर दिखाया!", "बहुत अच्छा!", "सुंदर कोशिश!"][r % 3] ?? "बहुत अच्छा!"
          : ["Wow, you did it!", "Great job!", "Lovely exploring!"][r % 3] ?? "Lovely!",
      picture: cfg.icon,
      skillTag: cfg.template,
      skillDomain: cfg.domains[0] ?? "cognitive",
      audioText: d.prompt[language],
      template: cfg.template,
      level,
      data: d,
      config: cfg,
    };
  });
}
