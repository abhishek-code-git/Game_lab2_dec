export type TracePoint = { x: number; y: number };
export const TRACE_STROKES: Record<string, string[]> = {
  '0':['M150 50 C60 50 60 250 150 250 C240 250 240 50 150 50'],
  '1':['M105 90 L150 50 L150 250','M105 250 L195 250'],
  '2':['M75 100 C75 30 230 30 220 110 C215 150 75 220 75 250 L225 250'],
  '3':['M80 65 C240 0 250 160 140 150 C260 140 250 300 80 240'],
  '4':['M180 50 L75 185 L230 185','M180 50 L180 250'],
  '5':['M225 50 L90 50 L90 145 C250 90 270 300 80 245'],
  '6':['M210 60 C65 10 45 300 170 250 C275 205 200 115 85 160'],
  '7':['M75 50 L225 50 L120 250'],
  '8':['M150 150 C20 90 100 10 180 60 C275 130 180 160 150 150 C20 180 85 280 170 245 C260 205 210 175 150 150'],
  '9':['M210 140 C40 190 45 20 150 50 C260 60 225 260 85 250'],
  A:['M60 250 L150 50 L240 250','M100 165 L200 165'],B:['M80 250 L80 50','M80 50 C255 25 255 165 80 150 C270 130 270 270 80 250'],
  C:['M230 80 C40 -20 35 320 230 220'],D:['M80 250 L80 50','M80 50 C280 50 280 250 80 250'],
  E:['M220 50 L80 50 L80 250 L220 250','M80 150 L190 150'],F:['M220 50 L80 50 L80 250','M80 150 L190 150'],
  G:['M230 80 C40 -20 35 320 230 220 L230 155 L160 155'],H:['M70 50 L70 250','M230 50 L230 250','M70 150 L230 150'],
  I:['M90 50 L210 50','M150 50 L150 250','M90 250 L210 250'],J:['M90 50 L220 50 L220 210 C220 290 60 270 70 200'],
  K:['M80 50 L80 250','M230 50 L80 150 L230 250'],L:['M80 50 L80 250 L230 250'],
  M:['M50 250 L50 50 L150 170 L250 50 L250 250'],N:['M70 250 L70 50 L230 250 L230 50'],
  O:['M150 50 C30 50 30 250 150 250 C270 250 270 50 150 50'],P:['M80 250 L80 50 C270 15 270 170 80 150'],
  Q:['M150 50 C30 50 30 250 150 250 C270 250 270 50 150 50','M170 200 L245 270'],R:['M80 250 L80 50 C270 15 270 170 80 150','M150 150 L235 250'],
  S:['M225 75 C45 -10 25 160 150 150 C275 140 255 310 70 225'],T:['M50 50 L250 50','M150 50 L150 250'],
  U:['M70 50 L70 190 C70 280 230 280 230 190 L230 50'],V:['M60 50 L150 250 L240 50'],W:['M40 50 L90 250 L150 130 L210 250 L260 50'],
  X:['M65 50 L235 250','M235 50 L65 250'],Y:['M60 50 L150 150 L240 50','M150 150 L150 250'],Z:['M70 50 L230 50 L70 250 L230 250'],
  a:['M205 135 C60 55 55 290 205 225','M205 110 L205 250'],b:['M80 50 L80 250','M80 150 C260 60 260 310 80 225'],
  c:['M225 130 C50 30 50 310 225 225'],d:['M215 50 L215 250','M215 150 C35 60 35 310 215 225'],
  e:['M70 170 L220 170 C220 35 15 100 70 220 C110 270 180 270 225 225'],f:['M220 65 C110 0 110 100 110 250','M65 135 L195 135'],
  g:['M210 135 C50 55 50 285 210 225','M210 110 L210 255 C210 300 90 310 70 270'],h:['M80 50 L80 250','M80 175 C80 90 215 75 215 175 L215 250'],
  i:['M150 135 L150 250','M150 70 L150 75'],j:['M175 135 L175 250 C175 310 70 310 75 260','M175 70 L175 75'],
  k:['M80 50 L80 250','M210 120 L80 180 L215 250'],l:['M150 50 L150 250'],m:['M55 250 L55 125','M55 160 C55 100 145 100 145 160 L145 250','M145 160 C145 100 235 100 235 160 L235 250'],
  n:['M80 250 L80 125','M80 165 C80 90 220 90 220 165 L220 250'],o:['M150 110 C40 110 40 250 150 250 C260 250 260 110 150 110'],
  p:['M80 300 L80 120','M80 160 C260 40 260 290 80 230'],q:['M215 300 L215 120','M215 160 C35 40 35 290 215 230'],
  r:['M100 250 L100 120','M100 170 C100 110 165 95 210 135'],s:['M215 130 C65 45 35 180 150 180 C265 180 245 310 65 225'],
  t:['M150 60 L150 210 C150 270 210 255 225 230','M80 130 L215 130'],u:['M75 120 L75 200 C75 275 215 275 215 200 L215 120','M215 200 L215 250'],
  v:['M65 120 L150 250 L235 120'],w:['M40 120 L90 250 L150 160 L210 250 L260 120'],x:['M75 120 L225 250','M225 120 L75 250'],
  y:['M65 120 L150 250','M235 120 L115 310'],z:['M75 120 L225 120 L75 250 L225 250'],
  circle:['M150 55 C25 55 25 245 150 245 C275 245 275 55 150 55'],square:['M65 65 L235 65 L235 235 L65 235 L65 65'],triangle:['M150 55 L250 245 L50 245 L150 55'],star:['M150 40 L180 115 L260 115 L195 165 L220 245 L150 200 L80 245 L105 165 L40 115 L120 115 L150 40'],
  standing:['M150 45 L150 255'],sleeping:['M50 150 L250 150'],slant:['M70 55 L230 245'],
  line:['M50 150 L250 150'],zigzag:['M40 220 L90 80 L140 220 L190 80 L240 220'],curve:['M40 220 C40 40 260 40 260 220'],loop:['M40 220 C40 30 145 30 145 150 C145 270 250 270 250 80'],maze:['M40 240 L40 160 L120 160 L120 70 L210 70 L210 200 L265 200'],dots:['M65 210 L100 125 L150 65 L200 125 L235 210 L65 210']
};
// Hand-authored centerline strokes, in teaching order; no fonts or remote assets required.
const hindi: Record<string,string[]> = {
 'अ':['M70 100 C145 65 155 155 95 150 C160 160 160 230 85 230','M145 150 L220 150','M220 75 L220 250'],
 'आ':['M60 100 C135 65 145 155 85 150 C150 160 150 230 75 230','M135 150 L195 150','M195 75 L195 250','M245 75 L245 250'],
 'इ':['M200 80 L110 80 L110 125 C230 110 235 180 120 185 C60 195 95 255 205 230'],
 'ई':['M200 80 L110 80 L110 125 C230 110 235 180 120 185 C60 195 95 255 205 230','M150 80 C100 25 210 20 190 60'],
 'उ':['M90 90 C225 60 235 150 125 150 C235 150 235 245 95 225'],
 'ऊ':['M70 90 C170 60 190 150 100 150 C190 150 190 245 70 225','M190 150 C270 135 270 235 205 225'],
 'ऋ':['M210 80 L210 250','M210 130 C70 80 55 225 145 225','M145 225 L115 260','M210 180 L260 220'],
 'ए':['M95 80 L95 175 L200 230','M210 80 L210 200'],
 'ऐ':['M95 80 L95 175 L200 230','M210 80 L210 200','M160 80 L125 35'],
 'ओ':['M60 100 C120 65 140 150 80 150 C145 165 145 230 70 230','M130 150 L195 150','M195 80 L195 250','M245 80 L245 250','M245 80 L210 30'],
 'औ':['M60 100 C120 65 140 150 80 150 C145 165 145 230 70 230','M130 150 L195 150','M195 80 L195 250','M245 80 L245 250','M245 80 L210 30','M215 80 L180 30'],
 'अं':['M70 100 C145 65 155 155 95 150 C160 160 160 230 85 230','M145 150 L220 150','M220 75 L220 250','M180 40 L180 43'],
 'अः':['M60 100 C125 65 145 155 85 150 C150 160 150 230 75 230','M135 150 L195 150','M195 75 L195 250','M250 125 L250 129','M250 185 L250 189'],
 'क':['M160 80 L160 250','M160 140 C30 90 30 230 160 185 C290 90 265 250 215 225'],
 'ख':['M80 80 L80 130 C80 165 135 165 140 130 C200 110 230 170 170 200','M170 200 L245 250','M245 80 L245 250'],
 'ग':['M80 80 L80 185 C80 235 170 225 170 185','M215 80 L215 250'],
 'घ':['M85 80 C40 150 155 170 155 110','M155 110 L155 220 L80 220','M230 80 L230 250'],
 'ङ':['M190 80 C65 70 65 165 180 160 C255 160 220 250 85 230','M220 140 L220 145'],
 'च':['M80 80 L80 160 L210 160','M210 80 L210 250'],
 'छ':['M65 80 L65 150 L190 150 C280 130 265 245 155 230 C85 220 110 165 160 185'],
 'ज':['M65 145 C180 80 190 225 65 200','M155 160 L230 160','M230 80 L230 250'],
 'झ':['M60 110 C135 60 140 165 75 160 C145 170 140 240 65 230','M140 180 C215 270 230 170 180 150','M245 80 L245 250'],
 'ञ':['M70 150 C145 75 175 170 90 195','M90 195 L210 195','M210 80 L210 250'],
 'ट':['M200 80 L125 80 L125 120 C30 150 70 250 205 220'],
 'ठ':['M160 80 L160 125 C40 120 40 255 160 245 C280 255 280 120 160 125'],
 'ड':['M200 80 L120 80 L120 125 C250 100 260 205 135 200 C70 205 70 260 215 240'],
 'ढ':['M190 80 L125 80 L125 125 C30 155 65 235 150 210 C260 160 250 275 100 250'],
 'ण':['M65 80 L65 200 C65 260 160 260 160 200 L160 80','M230 80 L230 250'],
 'त':['M80 145 C80 100 220 100 220 145','M150 125 L150 205 C150 255 210 255 225 225'],
 'थ':['M75 90 C30 160 155 175 150 100','M95 160 L215 215','M215 80 L215 250'],
 'द':['M205 80 L135 80 L135 120 C40 145 65 240 155 220 C210 205 225 250 225 265'],
 'ध':['M70 90 C25 145 135 175 145 100','M90 160 L90 225 L210 225','M210 80 L210 250'],
 'न':['M80 150 C20 150 50 215 105 185','M105 185 L215 185','M215 80 L215 250'],
 'प':['M75 80 L75 190 L215 190','M215 80 L215 250'],
 'फ':['M150 80 L150 250','M75 80 L75 180 L150 180','M150 145 C285 90 280 245 205 220'],
 'ब':['M210 80 L210 250','M210 120 C30 65 40 265 210 225','M85 135 L210 225'],
 'भ':['M60 95 C20 150 135 160 135 100','M75 160 L75 225 L215 225','M215 80 L215 250'],
 'म':['M75 80 L75 180 C20 180 35 240 90 205','M90 205 L215 205','M215 80 L215 250'],
 'य':['M75 80 C175 120 145 200 65 180 L215 235','M215 80 L215 250'],
 'र':['M180 80 C230 145 65 120 110 180 L205 250'],
 'ल':['M220 80 L220 250','M220 160 C190 80 140 125 150 180 C70 110 35 230 100 240'],
 'व':['M215 80 L215 250','M215 145 C45 60 45 250 215 205'],
 'श':['M95 90 C25 130 145 165 130 100','M95 160 C25 190 130 220 135 160','M110 210 L170 250','M230 80 L230 250'],
 'ष':['M75 80 L75 190 L215 190','M215 80 L215 250','M75 80 L215 190'],
 'स':['M70 95 C180 55 175 160 80 150','M80 150 L140 250','M115 170 L220 170','M220 80 L220 250'],
 'ह':['M190 80 L125 80 L125 120 C240 95 230 180 125 170 C45 160 55 250 150 225','M150 225 L225 265']
};
for (const [key, strokes] of Object.entries(hindi)) TRACE_STROKES[key] = [...strokes, 'M45 80 L265 80'];
TRACE_STROKES['क्ष'] = [...(TRACE_STROKES['क'] ?? []), 'M160 190 L245 260'];
TRACE_STROKES['त्र'] = [...(TRACE_STROKES['त'] ?? []), 'M180 175 L240 250'];
TRACE_STROKES['ज्ञ'] = [...(TRACE_STROKES['ज'] ?? []), 'M100 195 L160 255'];
export const HINDI_WORDS_TRACE = ["कल", "घर", "नल", "आम", "फल", "बस"] as const;

export type TracingGuideMeta = {
  icon: string;
  wordEn: string;
  wordHi: string;
  spokenEn: string;
  spokenHi: string;
};

const HINDI_LETTER_WORDS: Record<string, { icon: string; word: string; enHint: string }> = {
  "अ": { icon: "🍎", word: "अनार", enHint: "Anar" },
  "आ": { icon: "🥭", word: "आम", enHint: "Aam" },
  "इ": { icon: "🌱", word: "इमली", enHint: "Imli" },
  "ई": { icon: "🎋", word: "ईख", enHint: "Eekh" },
  "उ": { icon: "🦉", word: "उल्लू", enHint: "Ullu" },
  "ऊ": { icon: "🧶", word: "ऊन", enHint: "Oon" },
  "ऋ": { icon: "🧘", word: "ऋषि", enHint: "Rishi" },
  "ए": { icon: "🦶", word: "एड़ी", enHint: "Edi" },
  "ऐ": { icon: "👓", word: "ऐनक", enHint: "Ainak" },
  "ओ": { icon: "🥣", word: "ओखली", enHint: "Okhli" },
  "औ": { icon: "👩", word: "औरत", enHint: "Aurat" },
  "अं": { icon: "🍇", word: "अंगूर", enHint: "Angoor" },
  "अः": { icon: "✨", word: "अः", enHint: "Ah" },
  "क": { icon: "🪷", word: "कमल", enHint: "Kamal" },
  "ख": { icon: "🐇", word: "खरगोश", enHint: "Khargosh" },
  "ग": { icon: "🪴", word: "गमला", enHint: "Gamla" },
  "घ": { icon: "🏠", word: "घर", enHint: "Ghar" },
  "च": { icon: "🥄", word: "चम्मच", enHint: "Chammach" },
  "ज": { icon: "🚢", word: "जहाज़", enHint: "Jahaaz" },
  "ट": { icon: "🍅", word: "टमाटर", enHint: "Tamatar" },
  "ड": { icon: "🥁", word: "डमरू", enHint: "Damroo" },
  "त": { icon: "🍉", word: "तरबूज़", enHint: "Tarbooz" },
  "द": { icon: "🥣", word: "दवात", enHint: "Dawaat" },
  "न": { icon: "🚰", word: "नल", enHint: "Nal" },
  "प": { icon: "🪁", word: "पतंग", enHint: "Patang" },
  "फ": { icon: "🍓", word: "फल", enHint: "Phal" },
  "ब": { icon: "🚌", word: "बस", enHint: "Bus" },
  "म": { icon: "🐟", word: "मछली", enHint: "Machli" },
  "य": { icon: "🔥", word: "यज्ञ", enHint: "Yagya" },
  "र": { icon: "🛞", word: "रथ", enHint: "Rath" },
  "ल": { icon: "🪀", word: "लट्टू", enHint: "Lattu" },
  "व": { icon: "🌳", word: "वन", enHint: "Van" },
  "स": { icon: "☀️", word: "सूरज", enHint: "Sooraj" },
  "ह": { icon: "🐘", word: "हाथी", enHint: "Haathi" },
  "कल": { icon: "🌅", word: "कल", enHint: "Kal" },
  "घर": { icon: "🏡", word: "घर", enHint: "Ghar" },
  "नल": { icon: "🚰", word: "नल", enHint: "Nal" },
  "आम": { icon: "🥭", word: "आम", enHint: "Aam" },
  "फल": { icon: "🍎", word: "फल", enHint: "Phal" },
  "बस": { icon: "🚌", word: "बस", enHint: "Bus" },
};

const ENGLISH_LETTER_WORDS: Record<string, { icon: string; word: string }> = {
  A: { icon: "🍎", word: "Apple" }, B: { icon: "⚽", word: "Ball" }, C: { icon: "🐈", word: "Cat" },
  D: { icon: "🐕", word: "Dog" }, E: { icon: "🐘", word: "Elephant" }, F: { icon: "🐟", word: "Fish" },
  G: { icon: "🍇", word: "Grapes" }, H: { icon: "🏠", word: "House" }, I: { icon: "🍦", word: "Ice cream" },
  J: { icon: "🫙", word: "Jug" }, K: { icon: "🪁", word: "Kite" }, L: { icon: "🦁", word: "Lion" },
  M: { icon: "🥭", word: "Mango" }, N: { icon: "🪺", word: "Nest" }, O: { icon: "🍊", word: "Orange" },
  P: { icon: "🦜", word: "Parrot" }, Q: { icon: "👑", word: "Queen" }, R: { icon: "🌈", word: "Rainbow" },
  S: { icon: "☀️", word: "Sun" }, T: { icon: "🌳", word: "Tree" }, U: { icon: "☂️", word: "Umbrella" },
  V: { icon: "🚐", word: "Van" }, W: { icon: "💧", word: "Water" }, X: { icon: "🎹", word: "Xylophone" },
  Y: { icon: "🪀", word: "Yo-yo" }, Z: { icon: "🦓", word: "Zebra" },
};

export function getTracingGuideMeta(character: string): TracingGuideMeta {
  const clean = character.trim();
  if (isDevanagariText(clean)) {
    const info = HINDI_LETTER_WORDS[clean];
    const hiWord = info?.word ?? clean;
    const isTwoOrMore = Array.from(clean).length >= 2 && clean !== "अं" && clean !== "अः";
    return {
      icon: info?.icon ?? "🔤",
      wordEn: info ? `${clean} · ${info.enHint}` : clean,
      wordHi: isTwoOrMore ? `शब्द: ${clean}` : `${clean} से ${hiWord}`,
      spokenHi: isTwoOrMore
        ? `आओ हिंदी शब्द ${clean} लिखें। हरे बिंदु से शुरू करके अक्षर पर उँगली चलाओ।`
        : `${clean} से ${hiWord}। हरे बिंदु से शुरू करके ${clean} के ऊपर धीरे-धीरे चलाओ।`,
      spokenEn: isTwoOrMore
        ? `आओ हिंदी शब्द ${clean} लिखें।`
        : `${clean} से ${hiWord}।`,
    };
  }
  const upper = clean.toUpperCase();
  const enInfo = ENGLISH_LETTER_WORDS[upper];
  if (enInfo) {
    return {
      icon: enInfo.icon,
      wordEn: `${clean} for ${enInfo.word}`,
      wordHi: `${clean} — ${enInfo.word}`,
      spokenEn: `Letter ${upper}, for ${enInfo.word}. Start at the green dot and trace neatly.`,
      spokenHi: `अक्षर ${clean}, ${enInfo.word}। हरे बिंदु से शुरू करके अक्षर पर चलाओ।`,
    };
  }
  const preWritingMeta: Record<string, { icon: string; en: string; hi: string; spokenEn: string; spokenHi: string }> = {
    standing: {
      icon: "⬇️",
      en: "Standing Line (Top to Bottom)",
      hi: "खड़ी रेखा (ऊपर से नीचे)",
      spokenEn: "Standing line! Start at the top green dot and draw straight down.",
      spokenHi: "खड़ी रेखा! हरे बिंदु से शुरू करके ऊपर से सीधे नीचे आओ।",
    },
    sleeping: {
      icon: "➡️",
      en: "Sleeping Line (Left to Right)",
      hi: "लेटी रेखा (बाएँ से दाएँ)",
      spokenEn: "Sleeping line! Start at the green dot and slide straight across.",
      spokenHi: "लेटी रेखा! हरे बिंदु से शुरू करके बाएँ से दाएँ चलो।",
    },
    slant: {
      icon: "↘️",
      en: "Slanting Line",
      hi: "तिरछी रेखा",
      spokenEn: "Slanting line! Slide neatly downward from top-left to bottom-right.",
      spokenHi: "तिरछी रेखा! ऊपर से धीरे-धीरे नीचे की ओर तिरछी रेखा खींचो।",
    },
    curve: {
      icon: "🌈",
      en: "Rainbow Curve",
      hi: "घुमावदार रेखा",
      spokenEn: "Curve! Trace smoothly up and down like a rainbow.",
      spokenHi: "घुमावदार रेखा! इंद्रधनुष की तरह गोल घुमाओ।",
    },
    zigzag: {
      icon: "⚡",
      en: "Zigzag Mountains",
      hi: "टेढ़ी-मेढ़ी रेखा",
      spokenEn: "Zigzag! Go up, down, up, and down neatly.",
      spokenHi: "टेढ़ी-मेढ़ी रेखा! ऊपर-नीचे पहाड़ की तरह चलो।",
    },
    loop: {
      icon: "〰️",
      en: "Flowing Loops",
      hi: "लहरदार लूप",
      spokenEn: "Loops! Curve smoothly around each wave.",
      spokenHi: "लहरदार रेखा! गोल घुमाते हुए आगे बढ़ो।",
    },
  };
  const preMeta = preWritingMeta[clean];
  if (preMeta) {
    return {
      icon: preMeta.icon,
      wordEn: preMeta.en,
      wordHi: preMeta.hi,
      spokenEn: preMeta.spokenEn,
      spokenHi: preMeta.spokenHi,
    };
  }
  return {
    icon: "✏️",
    wordEn: clean || "Shape",
    wordHi: clean || "आकार",
    spokenEn: `Let us trace ${clean || "this shape"}. Follow the green starting dot.`,
    spokenHi: `आओ ${clean || "यह आकार"} बनाएँ। हरे बिंदु से शुरू करो।`,
  };
}

export function isDevanagariText(value: string): boolean {
  return /[\u0900-\u097F]/u.test(value);
}

export type TraceFailReason = "ok" | "too-short" | "off-path" | "missed-parts";

export function evaluateTrace(guide: TracePoint[], ink: TracePoint[], level: number): {
  coverage: number;
  accuracy: number;
  reason: TraceFailReason;
  accepted: boolean;
} {
  // Densify ink segments so fast mouse/finger swipes never leave false coverage gaps
  const denseInk: TracePoint[] = [];
  for (let i = 0; i < ink.length; i += 1) {
    const curr = ink[i]!;
    const prev = i > 0 ? ink[i - 1]! : curr;
    const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const steps = Math.max(1, Math.min(25, Math.ceil(dist / 6)));
    for (let s = 1; s <= steps; s += 1) {
      denseInk.push({
        x: prev.x + ((curr.x - prev.x) * s) / steps,
        y: prev.y + ((curr.y - prev.y) * s) / steps,
      });
    }
  }

  const tolerance = level === 1 ? 48 : level === 2 ? 36 : 28;
  const near = (a: TracePoint, b: TracePoint) => Math.hypot(a.x - b.x, a.y - b.y) <= tolerance;
  const coverageRatio = guide.length ? guide.filter((p) => denseInk.some((q) => near(p, q))).length / guide.length : 0;
  const accuracyRatio = denseInk.length ? denseInk.filter((p) => guide.some((q) => near(p, q))).length / denseInk.length : 0;
  const minCov = level === 1 ? 0.25 : 0.38;
  const minAcc = level === 1 ? 0.34 : 0.44;

  let reason: TraceFailReason = "ok";
  if (denseInk.length < 8) {
    reason = "too-short";
  } else if (accuracyRatio < minAcc) {
    reason = "off-path";
  } else if (coverageRatio < minCov) {
    reason = "missed-parts";
  }

  return {
    coverage: Math.round(coverageRatio * 100),
    accuracy: Math.round(accuracyRatio * 100),
    reason,
    accepted: reason === "ok",
  };
}
