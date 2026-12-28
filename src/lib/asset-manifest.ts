import type { Language } from "@/lib/i18n";

export type AssetCategory =
  | "fruit"
  | "vegetable"
  | "food"
  | "animal"
  | "bird"
  | "nature"
  | "space"
  | "transport"
  | "shape-2d"
  | "shape-3d"
  | "colour"
  | "body"
  | "home-school"
  | "helper"
  | "music"
  | "feeling"
  | "everyday"
  | "festival";

export type LearningAsset = {
  key: string;
  en: string;
  hi: string;
  altEn: string;
  altHi: string;
  vectorKey: string;
  category: AssetCategory;
  themes: readonly string[];
  audioKey: string;
  /** Secondary non-colour cue for colour-blind accessibility (badge symbol or shape). */
  visualBadge?: string | undefined;
  accentHex?: string | undefined;
};

export const LEARNING_ASSETS: Record<string, LearningAsset> = {
  // Fruits
  apple: {
    key: "apple",
    en: "Apple",
    hi: "सेब",
    altEn: "Red apple fruit with green leaf",
    altHi: "हरे पत्ते वाला लाल सेब",
    vectorKey: "apple",
    category: "fruit",
    themes: ["fruits", "healthy-food", "colours"],
    audioKey: "vocab-apple",
    accentHex: "#EF4444",
  },
  mango: {
    key: "mango",
    en: "Mango",
    hi: "आम",
    altEn: "Ripe golden Indian mango",
    altHi: "पका हुआ पीला आम",
    vectorKey: "mango",
    category: "fruit",
    themes: ["fruits", "healthy-food", "colours"],
    audioKey: "vocab-mango",
    accentHex: "#F59E0B",
  },
  banana: {
    key: "banana",
    en: "Banana",
    hi: "केला",
    altEn: "Curved yellow banana",
    altHi: "पीला केला",
    vectorKey: "banana",
    category: "fruit",
    themes: ["fruits", "healthy-food", "colours"],
    audioKey: "vocab-banana",
    accentHex: "#FACC15",
  },
  orange: {
    key: "orange",
    en: "Orange",
    hi: "संतरा",
    altEn: "Round bright orange fruit",
    altHi: "गोल संतरा",
    vectorKey: "orange",
    category: "fruit",
    themes: ["fruits", "healthy-food", "colours"],
    audioKey: "vocab-orange",
    accentHex: "#F97316",
  },
  grapes: {
    key: "grapes",
    en: "Grapes",
    hi: "अंगूर",
    altEn: "Bunch of sweet purple-green grapes",
    altHi: "मीठे अंगूरों का गुच्छा",
    vectorKey: "grapes",
    category: "fruit",
    themes: ["fruits", "healthy-food"],
    audioKey: "vocab-grapes",
    accentHex: "#8B5CF6",
  },

  // Vegetables
  carrot: {
    key: "carrot",
    en: "Carrot",
    hi: "गाजर",
    altEn: "Crunchy orange carrot with green top",
    altHi: "हरी पत्तियों वाली गाजर",
    vectorKey: "carrot",
    category: "vegetable",
    themes: ["vegetables", "healthy-eating"],
    audioKey: "vocab-carrot",
    accentHex: "#F97316",
  },
  tomato: {
    key: "tomato",
    en: "Tomato",
    hi: "टमाटर",
    altEn: "Juicy red tomato",
    altHi: "लाल टमाटर",
    vectorKey: "tomato",
    category: "vegetable",
    themes: ["vegetables", "healthy-eating"],
    audioKey: "vocab-tomato",
    accentHex: "#EF4444",
  },
  broccoli: {
    key: "broccoli",
    en: "Green Veggies",
    hi: "हरी सब्ज़ी",
    altEn: "Fresh green floret vegetable",
    altHi: "ताज़ी हरी सब्ज़ी",
    vectorKey: "broccoli",
    category: "vegetable",
    themes: ["vegetables", "healthy-food"],
    audioKey: "vocab-veggies",
    accentHex: "#22C55E",
  },

  // Indian Everyday Foods
  plate: {
    key: "plate",
    en: "Healthy Plate",
    hi: "पौष्टिक थाली",
    altEn: "Clean Indian thali plate with bowls",
    altHi: "पौष्टिक भारतीय थाली",
    vectorKey: "plate",
    category: "food",
    themes: ["healthy-food", "healthy-eating"],
    audioKey: "vocab-plate",
    accentHex: "#10B981",
  },
  bowl: {
    key: "bowl",
    en: "Mixing Bowl",
    hi: "कटोरा",
    altEn: "Bowl for fireless fruit salad mixing",
    altHi: "फल मिलाने का कटोरा",
    vectorKey: "pot",
    category: "food",
    themes: ["fireless-cooking", "everyday-objects"],
    audioKey: "vocab-bowl",
    accentHex: "#F59E0B",
  },
  milk: {
    key: "milk",
    en: "Milk",
    hi: "दूध",
    altEn: "Warm glass of fresh milk",
    altHi: "ताज़े दूध का गिलास",
    vectorKey: "milk",
    category: "food",
    themes: ["healthy-food", "healthy-eating"],
    audioKey: "vocab-milk",
    accentHex: "#E0F2FE",
  },

  // Animals & Birds
  cow: {
    key: "cow",
    en: "Cow",
    hi: "गाय",
    altEn: "Gentle white and brown farm cow",
    altHi: "प्यारी गाय",
    vectorKey: "cow",
    category: "animal",
    themes: ["animals", "healthy-food"],
    audioKey: "animal-cow",
  },
  elephant: {
    key: "elephant",
    en: "Elephant",
    hi: "हाथी",
    altEn: "Friendly grey elephant with curved trunk",
    altHi: "सूँड़ वाला दोस्ताना हाथी",
    vectorKey: "elephant",
    category: "animal",
    themes: ["animals", "numbers-counting"],
    audioKey: "animal-elephant",
  },
  dog: {
    key: "dog",
    en: "Dog",
    hi: "कुत्ता",
    altEn: "Playful brown puppy",
    altHi: "प्यारा कुत्ता",
    vectorKey: "dog",
    category: "animal",
    themes: ["animals"],
    audioKey: "animal-dog",
  },
  cat: {
    key: "cat",
    en: "Cat",
    hi: "बिल्ली",
    altEn: "Cute striped cat",
    altHi: "प्यारी बिल्ली",
    vectorKey: "cat",
    category: "animal",
    themes: ["animals"],
    audioKey: "animal-cat",
  },
  fish: {
    key: "fish",
    en: "Fish",
    hi: "मछली",
    altEn: "Bright orange pond fish",
    altHi: "सुनहरी मछली",
    vectorKey: "fish",
    category: "animal",
    themes: ["animals", "shape-2d-3d"],
    audioKey: "animal-fish",
  },
  duck: {
    key: "duck",
    en: "Duck",
    hi: "बत्तख",
    altEn: "Yellow pond duckling",
    altHi: "तालाब की बत्तख",
    vectorKey: "duck",
    category: "bird",
    themes: ["birds", "animals"],
    audioKey: "bird-duck",
  },
  owl: {
    key: "owl",
    en: "Owl (Centennial)",
    hi: "उल्लू (सेंटेंनियल)",
    altEn: "Friendly Centennial Owl mascot",
    altHi: "सेंटेंनियल उल्लू मित्र",
    vectorKey: "owl",
    category: "bird",
    themes: ["birds", "myself"],
    audioKey: "bird-owl",
  },
  peacock: {
    key: "peacock",
    en: "Peacock",
    hi: "मोर",
    altEn: "Blue-green peacock with feather fan",
    altHi: "रंग-बिरंगे पंखों वाला मोर",
    vectorKey: "peacock",
    category: "bird",
    themes: ["birds", "weather-seasons"],
    audioKey: "bird-peacock",
  },
  parrot: {
    key: "parrot",
    en: "Parrot",
    hi: "तोता",
    altEn: "Green parrot with red beak",
    altHi: "लाल चोंच वाला हरा तोता",
    vectorKey: "parrot",
    category: "bird",
    themes: ["birds", "colours"],
    audioKey: "bird-parrot",
  },

  // Nature & Space (Solar System)
  sun: {
    key: "sun",
    en: "Sun",
    hi: "सूर्य",
    altEn: "Warm glowing golden Sun",
    altHi: "चमकता सुनहरा सूर्य",
    vectorKey: "sun",
    category: "space",
    themes: ["solar-system", "weather-seasons", "plants-trees"],
    audioKey: "space-sun",
    accentHex: "#FACC15",
  },
  moon: {
    key: "moon",
    en: "Moon",
    hi: "चंद्रमा",
    altEn: "Gentle glowing crescent Moon",
    altHi: "रात का चमकता चाँद",
    vectorKey: "moon",
    category: "space",
    themes: ["solar-system", "daily-routine"],
    audioKey: "space-moon",
    accentHex: "#FDE68A",
  },
  earth: {
    key: "earth",
    en: "Planet Earth",
    hi: "पृथ्वी",
    altEn: "Blue and green Earth — our home planet",
    altHi: "हमारी नीली-हरी पृथ्वी",
    vectorKey: "earth",
    category: "space",
    themes: ["solar-system", "my-surroundings"],
    audioKey: "space-earth",
    accentHex: "#0EA5E9",
  },
  mars: {
    key: "mars",
    en: "Mars",
    hi: "मंगल ग्रह",
    altEn: "Rust-red planet Mars",
    altHi: "लाल मंगल ग्रह",
    vectorKey: "mars",
    category: "space",
    themes: ["solar-system"],
    audioKey: "space-mars",
    accentHex: "#EA580C",
  },
  saturn: {
    key: "saturn",
    en: "Saturn",
    hi: "शनि ग्रह",
    altEn: "Golden ringed planet Saturn",
    altHi: "छल्ले वाला शनि ग्रह",
    vectorKey: "saturn",
    category: "space",
    themes: ["solar-system"],
    audioKey: "space-saturn",
    accentHex: "#EAB308",
  },
  star: {
    key: "star",
    en: "Star",
    hi: "तारा",
    altEn: "Bright five-pointed star",
    altHi: "चमकता तारा",
    vectorKey: "star",
    category: "space",
    themes: ["solar-system", "shapes-2d-3d"],
    audioKey: "space-star",
    accentHex: "#FACC15",
  },
  sprout: {
    key: "sprout",
    en: "Sprout",
    hi: "अंकुर",
    altEn: "Young green sprout emerging from soil",
    altHi: "मिट्टी से निकलता छोटा पौधा",
    vectorKey: "sprout",
    category: "nature",
    themes: ["plants-trees", "cause-and-effect"],
    audioKey: "nature-plant",
  },

  // Transport (including Indian context)
  bus: {
    key: "bus",
    en: "School Bus",
    hi: "स्कूल बस",
    altEn: "Yellow school bus",
    altHi: "पीली स्कूल बस",
    vectorKey: "bus",
    category: "transport",
    themes: ["transport", "my-school", "personal-safety"],
    audioKey: "transport-bus",
  },
  auto: {
    key: "auto",
    en: "Auto-Rickshaw",
    hi: "ऑटो रिक्शा",
    altEn: "Green and yellow Indian three-wheeler auto-rickshaw",
    altHi: "हरा-पीला भारतीय ऑटो रिक्शा",
    vectorKey: "auto",
    category: "transport",
    themes: ["transport", "neighbourhood"],
    audioKey: "transport-auto",
  },
  train: {
    key: "train",
    en: "Train",
    hi: "रेलगाड़ी",
    altEn: "Colourful passenger train",
    altHi: "रेलगाड़ी",
    vectorKey: "train",
    category: "transport",
    themes: ["transport"],
    audioKey: "transport-train",
  },
  boat: {
    key: "boat",
    en: "Boat",
    hi: "नाव",
    altEn: "Sailboat gliding on calm water",
    altHi: "पानी पर चलती नाव",
    vectorKey: "boat",
    category: "transport",
    themes: ["transport", "cause-and-effect"],
    audioKey: "transport-boat",
  },
  plane: {
    key: "plane",
    en: "Airplane",
    hi: "हवाई जहाज़",
    altEn: "Sky-blue airplane flying over clouds",
    altHi: "आकाश में उड़ता हवाई जहाज़",
    vectorKey: "plane",
    category: "transport",
    themes: ["transport", "kindness-respect"],
    audioKey: "transport-plane",
  },

  // 2D Shapes
  circle: {
    key: "circle",
    en: "Circle (2D)",
    hi: "गोला / वृत्त (2D)",
    altEn: "Flat 2D circle shape like a wheel or roti",
    altHi: "रोटी या पहिए जैसा समतल वृत्त",
    vectorKey: "circle",
    category: "shape-2d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-circle",
    visualBadge: "●",
    accentHex: "#EF4444",
  },
  square: {
    key: "square",
    en: "Square (2D)",
    hi: "वर्ग (2D)",
    altEn: "Flat 2D square with 4 equal sides",
    altHi: "चार बराबर भुजाओं वाला वर्ग",
    vectorKey: "square",
    category: "shape-2d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-square",
    visualBadge: "■",
    accentHex: "#3B82F6",
  },
  triangle: {
    key: "triangle",
    en: "Triangle (2D)",
    hi: "त्रिभुज (2D)",
    altEn: "Flat 2D triangle with 3 sides",
    altHi: "तीन कोनों वाला त्रिभुज",
    vectorKey: "triangle",
    category: "shape-2d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-triangle",
    visualBadge: "▲",
    accentHex: "#22C55E",
  },
  rectangle: {
    key: "rectangle",
    en: "Rectangle (2D)",
    hi: "आयत (2D)",
    altEn: "Flat 2D rectangle like a slate or door",
    altHi: "दरवाज़े या स्लेट जैसा आयत",
    vectorKey: "rectangle",
    category: "shape-2d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-rectangle",
    visualBadge: "▬",
    accentHex: "#F59E0B",
  },

  // 3D Solid Shapes
  cube: {
    key: "cube",
    en: "Cube (3D)",
    hi: "घन / पासा आकार (3D)",
    altEn: "3D solid cube with shaded top and side faces like a dice or gift box",
    altHi: "पासे या डिब्बे जैसा ठोस घन आकार",
    vectorKey: "cube",
    category: "shape-3d",
    themes: ["shapes-2d-3d", "building-construction"],
    audioKey: "shape-cube",
    accentHex: "#3B82F6",
  },
  sphere: {
    key: "sphere",
    en: "Sphere (3D)",
    hi: "गेंद / गोलाकार ठोस (3D)",
    altEn: "3D round sphere with highlight like a football or orange",
    altHi: "गेंद या संतरे जैसा ठोस गोला",
    vectorKey: "sphere",
    category: "shape-3d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-sphere",
    accentHex: "#EF4444",
  },
  cylinder: {
    key: "cylinder",
    en: "Cylinder (3D)",
    hi: "बेलनाकार (3D)",
    altEn: "3D cylinder solid like a drum or water bottle",
    altHi: "ड्रम या बोतल जैसा बेलनाकार ठोस",
    vectorKey: "cylinder",
    category: "shape-3d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-cylinder",
    accentHex: "#10B981",
  },
  cone: {
    key: "cone",
    en: "Cone (3D)",
    hi: "शंकु (3D)",
    altEn: "3D cone with pointed top and round base like a birthday cap",
    altHi: "जन्मदिन टोपी जैसा शंकु आकार",
    vectorKey: "cone",
    category: "shape-3d",
    themes: ["shapes-2d-3d"],
    audioKey: "shape-cone",
    accentHex: "#A855F7",
  },

  // Colours with visual cues for colour-vision accessibility
  red: {
    key: "red",
    en: "Red",
    hi: "लाल",
    altEn: "Bright Red colour swatch labelled Red (लाल)",
    altHi: "लाल रंग का नमूना",
    vectorKey: "red",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-red",
    visualBadge: "♥",
    accentHex: "#EF4444",
  },
  blue: {
    key: "blue",
    en: "Blue",
    hi: "नीला",
    altEn: "Sky Blue colour swatch labelled Blue (नीला)",
    altHi: "नीला रंग का नमूना",
    vectorKey: "blue",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-blue",
    visualBadge: "●",
    accentHex: "#3B82F6",
  },
  yellow: {
    key: "yellow",
    en: "Yellow",
    hi: "पीला",
    altEn: "Sunny Yellow colour swatch labelled Yellow (पीला)",
    altHi: "पीला रंग का नमूना",
    vectorKey: "yellow",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-yellow",
    visualBadge: "★",
    accentHex: "#FACC15",
  },
  green: {
    key: "green",
    en: "Green",
    hi: "हरा",
    altEn: "Leaf Green colour swatch labelled Green (हरा)",
    altHi: "हरा रंग का नमूना",
    vectorKey: "green",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-green",
    visualBadge: "♣",
    accentHex: "#22C55E",
  },
  purple: {
    key: "purple",
    en: "Purple",
    hi: "बैंगनी",
    altEn: "Violet Purple colour swatch labelled Purple (बैंगनी)",
    altHi: "बैंगनी रंग का नमूना",
    vectorKey: "purple",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-purple",
    visualBadge: "◆",
    accentHex: "#A855F7",
  },
  orange_colour: {
    key: "orange_colour",
    en: "Orange",
    hi: "नारंगी",
    altEn: "Tangerine Orange colour swatch labelled Orange (नारंगी)",
    altHi: "नारंगी रंग का नमूना",
    vectorKey: "orange-dot",
    category: "colour",
    themes: ["colours", "art-colouring"],
    audioKey: "colour-orange",
    visualBadge: "▲",
    accentHex: "#F97316",
  },

  // Music & Instruments (including Indian Preschool-I rhythm tools)
  drum: {
    key: "drum",
    en: "Tabla & Drum",
    hi: "तबला और ढोल",
    altEn: "Rhythmic drum / tabla",
    altHi: "लयबद्ध तबला और ढोल",
    vectorKey: "drum",
    category: "music",
    themes: ["music-rhythm"],
    audioKey: "instrument-drum",
  },
  khanjari: {
    key: "khanjari",
    en: "Khanjari (Tambourine)",
    hi: "खंजरी",
    altEn: "Hand-held Indian khanjari tambourine with jingles",
    altHi: "झुनझुनी वाली खंजरी",
    vectorKey: "khanjari",
    category: "music",
    themes: ["music-rhythm"],
    audioKey: "instrument-khanjari",
  },
  piano: {
    key: "piano",
    en: "Melody Keys",
    hi: "सुर पियानो",
    altEn: "Bright rainbow keyboard keys",
    altHi: "मधुर सुर वाला पियानो",
    vectorKey: "piano",
    category: "music",
    themes: ["music-rhythm"],
    audioKey: "instrument-piano",
  },

  // Home, School & Helpers
  book: {
    key: "book",
    en: "Picture Book",
    hi: "चित्र पुस्तक",
    altEn: "Open colourful storybook",
    altHi: "रंगीन चित्रों वाली किताब",
    vectorKey: "book",
    category: "home-school",
    themes: ["my-school", "stories-rhymes", "vocabulary"],
    audioKey: "vocab-book",
  },
  diya: {
    key: "diya",
    en: "Earthen Diya",
    hi: "मिट्टी का दीया",
    altEn: "Warm lit clay festival diya",
    altHi: "जलता हुआ सुंदर दीया",
    vectorKey: "diya",
    category: "festival",
    themes: ["kindness-respect", "art-colouring"],
    audioKey: "vocab-diya",
  },
};

export function getLearningAsset(key: string): LearningAsset | undefined {
  return LEARNING_ASSETS[key.toLowerCase()];
}

export type AssetAvailabilityStatus =
  | "bundled-vector-and-audio"
  | "bundled-vector-tts-audio";

export type ResolvedAssetManifestRecord = LearningAsset & {
  assetId: string;
  imageLocation: string;
  audioLocation: string;
  license: string;
  availabilityStatus: AssetAvailabilityStatus;
};

const BUNDLED_ANIMAL_AUDIO_KEYS = new Map<string, string>([
  ["bee", "/audio/animals/bee.ogg"],
  ["bird", "/audio/animals/bird.ogg"],
  ["cat", "/audio/animals/cat.ogg"],
  ["cow", "/audio/animals/cow.ogg"],
  ["crow", "/audio/animals/crow.ogg"],
  ["dog", "/audio/animals/dog.ogg"],
  ["duck", "/audio/animals/duck.ogg"],
  ["elephant", "/audio/animals/elephant.ogg"],
  ["frog", "/audio/animals/frog.ogg"],
  ["goat", "/audio/animals/goat.ogg"],
  ["horse", "/audio/animals/horse.ogg"],
  ["lion", "/audio/animals/lion.ogg"],
  ["mouse", "/audio/animals/mouse.ogg"],
  ["owl", "/audio/animals/owl.ogg"],
  ["parrot", "/audio/animals/parrot.ogg"],
  ["peacock", "/audio/animals/peacock.ogg"],
  ["rooster", "/audio/animals/rooster.wav"],
  ["sheep", "/audio/animals/sheep.ogg"],
]);

/**
 * Returns full audit-compliant asset metadata (ID, EN/HI label, image path, audio location,
 * license/source, themes, and availability status) as required by Part 10.
 */
export function resolveLearningAssetRecord(key: string): ResolvedAssetManifestRecord | null {
  const asset = getLearningAsset(key);
  if (!asset) return null;
  const bundledAudioUrl = BUNDLED_ANIMAL_AUDIO_KEYS.get(asset.key);
  const hasRealAudio = Boolean(bundledAudioUrl);
  return {
    ...asset,
    assetId: `cgl-asset-${asset.key}`,
    imageLocation: `src/components/games/visual-kit/icons.tsx#${asset.vectorKey}`,
    audioLocation: bundledAudioUrl ?? `audio-manifest#${asset.audioKey}`,
    license: hasRealAudio
      ? "Original bundled SVG vector + Wikimedia/CC0-BY-SA bundled audio recording"
      : "Original Centennial Game Lab bundled SVG vector + WebAudio/Bilingual Speech",
    availabilityStatus: hasRealAudio ? "bundled-vector-and-audio" : "bundled-vector-tts-audio",
  };
}

export function listAllAssetRecords(): ResolvedAssetManifestRecord[] {
  return Object.keys(LEARNING_ASSETS)
    .map((k) => resolveLearningAssetRecord(k))
    .filter((v): v is ResolvedAssetManifestRecord => v !== null);
}

export function getAssetDisplayName(key: string, language: Language): string {
  const asset = getLearningAsset(key);
  if (!asset) return key;
  return language === "hi" ? asset.hi : asset.en;
}

export function listAssetsByCategory(category: AssetCategory): LearningAsset[] {
  return Object.values(LEARNING_ASSETS).filter((a) => a.category === category);
}
