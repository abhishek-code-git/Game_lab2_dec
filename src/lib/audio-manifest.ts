import type { Language } from "@/lib/i18n";

export type AudioCategory =
  | "animal"
  | "bird"
  | "transport"
  | "household"
  | "en-phonics"
  | "hi-swar"
  | "hi-vyanjan"
  | "colour"
  | "number"
  | "shape-2d"
  | "shape-3d"
  | "rhyme"
  | "instrument"
  | "vocabulary";

/**
 * Distinct acoustic synthesis signature rendered locally through Web Audio API,
 * paired with verified bilingual speechSynthesis prompts + captions so every
 * sound category works offline and cleanly without broken remote audio links.
 */
export type AcousticSignature =
  | "cow-moo"
  | "dog-woof"
  | "cat-meow"
  | "elephant-trumpet"
  | "duck-quack"
  | "bird-chirp"
  | "owl-hoot"
  | "peacock-call"
  | "train-chug"
  | "bus-horn"
  | "auto-beep"
  | "water-splash"
  | "bell-chime"
  | "drum-tabla"
  | "khanjari-shake"
  | "piano-chord"
  | "gentle-tone";

export type AudioManifestEntry = {
  key: string;
  category: AudioCategory;
  spokenEn: string;
  spokenHi: string;
  captionEn: string;
  captionHi: string;
  acoustic?: AcousticSignature | undefined;
  /** Bundled real audio clip path inside /public when available locally. */
  localAudioUrl?: string | undefined;
  /** Phonetic guidance or rhyme beat */
  phonicsHint?: string | undefined;
};

export const AUDIO_MANIFEST: Record<string, AudioManifestEntry> = {
  // Animal sounds
  "animal-cow": {
    key: "animal-cow",
    category: "animal",
    spokenEn: "Moo! This is a cow.",
    spokenHi: "माँ! यह गाय है।",
    captionEn: "Cow — Moo!",
    captionHi: "गाय — माँ!",
    acoustic: "cow-moo",
    localAudioUrl: "/audio/animals/cow.ogg",
  },
  "animal-dog": {
    key: "animal-dog",
    category: "animal",
    spokenEn: "Woof woof! A friendly puppy.",
    spokenHi: "भौं भौं! यह प्यारा कुत्ता है।",
    captionEn: "Dog — Woof woof!",
    captionHi: "कुत्ता — भौं भौं!",
    acoustic: "dog-woof",
    localAudioUrl: "/audio/animals/dog.ogg",
  },
  "animal-cat": {
    key: "animal-cat",
    category: "animal",
    spokenEn: "Meow! Soft little cat.",
    spokenHi: "म्याऊँ! यह प्यारी बिल्ली है।",
    captionEn: "Cat — Meow!",
    captionHi: "बिल्ली — म्याऊँ!",
    acoustic: "cat-meow",
    localAudioUrl: "/audio/animals/cat.ogg",
  },
  "animal-elephant": {
    key: "animal-elephant",
    category: "animal",
    spokenEn: "Pawoo! Friendly Numbo the elephant.",
    spokenHi: "पाऊँ! यह दोस्ताना हाथी है।",
    captionEn: "Elephant — Trumpet!",
    captionHi: "हाथी — पाऊँ!",
    acoustic: "elephant-trumpet",
    localAudioUrl: "/audio/animals/elephant.ogg",
  },
  "animal-bird": {
    key: "animal-bird",
    category: "bird",
    spokenEn: "Chirp chirp! Sweet garden bird.",
    spokenHi: "चीं चीं! बगीचे की प्यारी चिड़िया।",
    captionEn: "Bird — Chirp chirp!",
    captionHi: "पक्षी — चीं चीं!",
    acoustic: "bird-chirp",
    localAudioUrl: "/audio/animals/bird.ogg",
  },
  "animal-bee": {
    key: "animal-bee",
    category: "animal",
    spokenEn: "Bzzzz! Busy honey bee.",
    spokenHi: "भिन भिन! मेहनती मधुमक्खी।",
    captionEn: "Bee — Buzz!",
    captionHi: "मधुमक्खी — भिन भिन!",
    acoustic: "gentle-tone",
    localAudioUrl: "/audio/animals/bee.ogg",
  },
  "animal-mouse": {
    key: "animal-mouse",
    category: "animal",
    spokenEn: "Squeak squeak! Tiny little mouse.",
    spokenHi: "चूँ चूँ! नन्हा सा चूहा।",
    captionEn: "Mouse — Squeak!",
    captionHi: "चूहा — चूँ चूँ!",
    acoustic: "bird-chirp",
    localAudioUrl: "/audio/animals/mouse.ogg",
  },
  "animal-fish": {
    key: "animal-fish",
    category: "animal",
    spokenEn: "Splash splash! A pond fish swims calmly.",
    spokenHi: "छप-छप! तालाब में मछली तैर रही है।",
    captionEn: "Fish — Splash!",
    captionHi: "मछली — छप-छप!",
    acoustic: "water-splash",
  },
  "animal-lion": {
    key: "animal-lion",
    category: "animal",
    spokenEn: "Roar! Mighty jungle lion.",
    spokenHi: "दहाड़! जंगल का राजा शेर।",
    captionEn: "Lion — Roar!",
    captionHi: "शेर — दहाड़!",
    localAudioUrl: "/audio/animals/lion.ogg",
  },
  "animal-frog": {
    key: "animal-frog",
    category: "animal",
    spokenEn: "Ribbit! A jumping pond frog.",
    spokenHi: "टर्र-टर्र! तालाब का मेंढक।",
    captionEn: "Frog — Ribbit!",
    captionHi: "मेंढक — टर्र-टर्र!",
    localAudioUrl: "/audio/animals/frog.ogg",
  },
  "animal-goat": {
    key: "animal-goat",
    category: "animal",
    spokenEn: "Meh! A friendly farm goat.",
    spokenHi: "मैं-मैं! खेत की बकरी।",
    captionEn: "Goat — Bleat!",
    captionHi: "बकरी — मैं-मैं!",
    localAudioUrl: "/audio/animals/goat.ogg",
  },
  "animal-sheep": {
    key: "animal-sheep",
    category: "animal",
    spokenEn: "Baa baa! Woolly white sheep.",
    spokenHi: "बैं-बैं! रूई जैसी भेड़।",
    captionEn: "Sheep — Baa!",
    captionHi: "भेड़ — बैं-बैं!",
    localAudioUrl: "/audio/animals/sheep.ogg",
  },
  "animal-horse": {
    key: "animal-horse",
    category: "animal",
    spokenEn: "Neigh! A fast brown horse.",
    spokenHi: "हिनहिनाहट! तेज़ घोड़ा।",
    captionEn: "Horse — Neigh!",
    captionHi: "घोड़ा — हिन-हिन!",
    localAudioUrl: "/audio/animals/horse.ogg",
  },

  // Bird calls
  "bird-duck": {
    key: "bird-duck",
    category: "bird",
    spokenEn: "Quack quack! Little pond duck.",
    spokenHi: "क्वैक क्वैक! छोटी बत्तख।",
    captionEn: "Duck — Quack quack!",
    captionHi: "बत्तख — क्वैक क्वैक!",
    acoustic: "duck-quack",
    localAudioUrl: "/audio/animals/duck.ogg",
  },
  "bird-sparrow": {
    key: "bird-sparrow",
    category: "bird",
    spokenEn: "Cheep cheep! Sweet garden sparrow.",
    spokenHi: "चीं चीं! बगीचे की गौरैया।",
    captionEn: "Sparrow — Cheep cheep!",
    captionHi: "गौरैया — चीं चीं!",
    acoustic: "bird-chirp",
    localAudioUrl: "/audio/animals/bird.ogg",
  },
  "bird-bird": {
    key: "bird-bird",
    category: "bird",
    spokenEn: "Cheep cheep! Garden songbird.",
    spokenHi: "चीं चीं! बगीचे का पक्षी।",
    captionEn: "Bird — Cheep cheep!",
    captionHi: "पक्षी — चीं चीं!",
    acoustic: "bird-chirp",
    localAudioUrl: "/audio/animals/bird.ogg",
  },
  "bird-crow": {
    key: "bird-crow",
    category: "bird",
    spokenEn: "Caw caw! Clever black crow.",
    spokenHi: "काँव काँव! चतुर कौआ।",
    captionEn: "Crow — Caw!",
    captionHi: "कौआ — काँव काँव!",
    acoustic: "owl-hoot",
    localAudioUrl: "/audio/animals/crow.ogg",
  },
  "bird-owl": {
    key: "bird-owl",
    category: "bird",
    spokenEn: "Hoo hoo! Hello from Centennial Owl at The Centennial School.",
    spokenHi: "हू हू! द सेंटेंनियल स्कूल के मित्र उल्लू की नमस्ते।",
    captionEn: "Owl — Hoo hoo!",
    captionHi: "उल्लू — हू हू!",
    acoustic: "owl-hoot",
    localAudioUrl: "/audio/animals/owl.ogg",
  },
  "bird-peacock": {
    key: "bird-peacock",
    category: "bird",
    spokenEn: "Mee-ow! Proud peacock dancing in rain.",
    spokenHi: "म्याऊँ! बारिश में नाचता मोर।",
    captionEn: "Peacock",
    captionHi: "मोर",
    acoustic: "peacock-call",
    localAudioUrl: "/audio/animals/peacock.ogg",
  },
  "bird-parrot": {
    key: "bird-parrot",
    category: "bird",
    spokenEn: "Mitthu mithu! Green parrot.",
    spokenHi: "मिट्ठू मिट्ठू! हरा तोता।",
    captionEn: "Parrot — Chirp!",
    captionHi: "तोता — मिट्ठू!",
    acoustic: "bird-chirp",
    localAudioUrl: "/audio/animals/parrot.ogg",
  },
  "bird-rooster": {
    key: "bird-rooster",
    category: "bird",
    spokenEn: "Cock-a-doodle-doo! Morning rooster.",
    spokenHi: "कुकड़ू-कूँ! सुबह का मुर्गा।",
    captionEn: "Rooster — Crow!",
    captionHi: "मुर्गा — कुकड़ू-कूँ!",
    localAudioUrl: "/audio/animals/rooster.wav",
  },
  "bird-hen": {
    key: "bird-hen",
    category: "bird",
    spokenEn: "Cluck cluck! Farm hen.",
    spokenHi: "कुक-कुक! खेत की मुर्गी।",
    captionEn: "Hen — Cluck!",
    captionHi: "मुर्गी — कुक-कुक!",
    localAudioUrl: "/audio/animals/rooster.wav",
  },

  // Transport sounds
  "transport-bus": {
    key: "transport-bus",
    category: "transport",
    spokenEn: "Pom pom! Yellow school bus.",
    spokenHi: "पों पों! पीली स्कूल बस।",
    captionEn: "School Bus — Pom pom!",
    captionHi: "स्कूल बस — पों पों!",
    acoustic: "bus-horn",
  },
  "transport-auto": {
    key: "transport-auto",
    category: "transport",
    spokenEn: "Beep beep! Three-wheel auto-rickshaw.",
    spokenHi: "पीं पीं! तिपहिया ऑटो रिक्शा।",
    captionEn: "Auto-Rickshaw — Beep beep!",
    captionHi: "ऑटो रिक्शा — पीं पीं!",
    acoustic: "auto-beep",
  },
  "transport-train": {
    key: "transport-train",
    category: "transport",
    spokenEn: "Chuk chuk choo! Passenger train.",
    spokenHi: "छुक छुक छुक! रेलगाड़ी चली।",
    captionEn: "Train — Chuk chuk!",
    captionHi: "रेलगाड़ी — छुक छुक!",
    acoustic: "train-chug",
  },
  "transport-boat": {
    key: "transport-boat",
    category: "transport",
    spokenEn: "Row gently across calm blue water.",
    spokenHi: "शांत पानी पर चलती नाव।",
    captionEn: "Boat — Water ripple",
    captionHi: "नाव — पानी की लहर",
    acoustic: "water-splash",
  },
  "transport-plane": {
    key: "transport-plane",
    category: "transport",
    spokenEn: "Zoom! High in the clouds!",
    spokenHi: "ज़ूम! बादलों के ऊपर हवाई जहाज़!",
    captionEn: "Airplane — Cloud soar",
    captionHi: "हवाई जहाज़ — आकाश की सैर",
    acoustic: "gentle-tone",
  },

  // Instruments & Household
  "instrument-drum": {
    key: "instrument-drum",
    category: "instrument",
    spokenEn: "Dha dhin dhin dha! Tabla beat.",
    spokenHi: "धा धिं धिं धा! तबले की ताल।",
    captionEn: "Tabla & Drum",
    captionHi: "तबला और ढोल",
    acoustic: "drum-tabla",
  },
  "instrument-khanjari": {
    key: "instrument-khanjari",
    category: "instrument",
    spokenEn: "Chan chan! Khanjari jingle beat.",
    spokenHi: "छन छन! खंजरी की लय।",
    captionEn: "Khanjari tambourine",
    captionHi: "खंजरी",
    acoustic: "khanjari-shake",
  },
  "instrument-piano": {
    key: "instrument-piano",
    category: "instrument",
    spokenEn: "Sa re ga ma! Sweet musical notes.",
    spokenHi: "सा रे ग म! मधुर सुर।",
    captionEn: "Melody Keys",
    captionHi: "सुर पियानो",
    acoustic: "piano-chord",
  },
  "household-tap": {
    key: "household-tap",
    category: "household",
    spokenEn: "Drip drop! Remember to turn off the tap.",
    spokenHi: "टप टप! पानी के बाद नल बंद करें।",
    captionEn: "Water tap — Drip drop",
    captionHi: "नल — टप टप",
    acoustic: "water-splash",
  },
  "household-bell": {
    key: "household-bell",
    category: "household",
    spokenEn: "Ting tong! Someone friendly is at the door.",
    spokenHi: "टिंग टॉन्ग! दरवाज़े पर कोई आया है।",
    captionEn: "Doorbell — Ting tong!",
    captionHi: "घंटी — टिंग टॉन्ग!",
    acoustic: "bell-chime",
  },

  // English Phonics
  "phonics-a": { key: "phonics-a", category: "en-phonics", spokenEn: "A says /a/ as in Apple!", spokenHi: "A की ध्वनि 'ऐ' — Apple (सेब)!", captionEn: "A — /a/ Apple", captionHi: "A — ऐ सेब", phonicsHint: "æ" },
  "phonics-b": { key: "phonics-b", category: "en-phonics", spokenEn: "B says /b/ as in Ball!", spokenHi: "B की ध्वनि 'ब' — Ball (गेंद)!", captionEn: "B — /b/ Ball", captionHi: "B — ब गेंद", phonicsHint: "b" },
  "phonics-c": { key: "phonics-c", category: "en-phonics", spokenEn: "C says /k/ as in Cat!", spokenHi: "C की ध्वनि 'क' — Cat (बिल्ली)!", captionEn: "C — /k/ Cat", captionHi: "C — क बिल्ली", phonicsHint: "k" },
  "phonics-d": { key: "phonics-d", category: "en-phonics", spokenEn: "D says /d/ as in Duck!", spokenHi: "D की ध्वनि 'ड' — Duck (बत्तख)!", captionEn: "D — /d/ Duck", captionHi: "D — ड बत्तख", phonicsHint: "d" },
  "phonics-m": { key: "phonics-m", category: "en-phonics", spokenEn: "M says /m/ as in Mango!", spokenHi: "M की ध्वनि 'म' — Mango (आम)!", captionEn: "M — /m/ Mango", captionHi: "M — म आम", phonicsHint: "m" },
  "phonics-s": { key: "phonics-s", category: "en-phonics", spokenEn: "S says /s/ as in Sun!", spokenHi: "S की ध्वनि 'स' — Sun (सूर्य)!", captionEn: "S — /s/ Sun", captionHi: "S — स सूर्य", phonicsHint: "s" },

  // Hindi Swar & Vyanjan (Preschool-I CG-10)
  "swar-a": { key: "swar-a", category: "hi-swar", spokenEn: "Hindi vowel A — अनार (Anaar, Pomegranate)", spokenHi: "अ से अनार — मीठा लाल अनार!", captionEn: "अ — अनार", captionHi: "अ — अनार" },
  "swar-aa": { key: "swar-aa", category: "hi-swar", spokenEn: "Hindi vowel Aa — आम (Aam, Mango)", spokenHi: "आ से आम — रसीला पीला आम!", captionEn: "आ — आम", captionHi: "आ — आम" },
  "swar-i": { key: "swar-i", category: "hi-swar", spokenEn: "Hindi vowel I — इमली (Imli, Tamarind)", spokenHi: "इ से इमली — खट्टी-मीठी इमली!", captionEn: "इ — इमली", captionHi: "इ — इमली" },
  "swar-ee": { key: "swar-ee", category: "hi-swar", spokenEn: "Hindi vowel Ee — ईख (Eekh, Sugarcane)", spokenHi: "ई से ईख — मीठी ईख!", captionEn: "ई — ईख", captionHi: "ई — ईख" },
  "swar-u": { key: "swar-u", category: "hi-swar", spokenEn: "Hindi vowel U — उल्लू (Ullu, Owl)", spokenHi: "उ से उल्लू — हमारा सेंटेंनियल मित्र उल्लू!", captionEn: "उ — उल्लू", captionHi: "उ — उल्लू" },
  "vyanjan-ka": { key: "vyanjan-ka", category: "hi-vyanjan", spokenEn: "Hindi letter Ka — कमल (Kamal, Lotus)", spokenHi: "क से कमल — सुंदर गुलाबी कमल!", captionEn: "क — कमल", captionHi: "क — कमल" },
  "vyanjan-ga": { key: "vyanjan-ga", category: "hi-vyanjan", spokenEn: "Hindi letter Ga — गाय (Gaay, Cow)", spokenHi: "ग से गाय — प्यारी गाय!", captionEn: "ग — गाय", captionHi: "ग — गाय" },
  "vyanjan-ma": { key: "vyanjan-ma", category: "hi-vyanjan", spokenEn: "Hindi letter Ma — मछली (Machhli, Fish)", spokenHi: "म से मछली — पानी की रानी मछली!", captionEn: "म — मछली", captionHi: "म — मछली" },

  // Colours & Shapes (with non-colour reinforcement)
  "colour-red": { key: "colour-red", category: "colour", spokenEn: "Red, like a crisp red apple.", spokenHi: "लाल रंग — लाल सेब जैसा।", captionEn: "Red", captionHi: "लाल" },
  "colour-blue": { key: "colour-blue", category: "colour", spokenEn: "Blue, like clear daytime sky.", spokenHi: "नीला रंग — खुले आकाश जैसा।", captionEn: "Blue", captionHi: "नीला" },
  "colour-yellow": { key: "colour-yellow", category: "colour", spokenEn: "Yellow, like a bright mango and sun.", spokenHi: "पीला रंग — पके आम और सूरज जैसा।", captionEn: "Yellow", captionHi: "पीला" },
  "colour-green": { key: "colour-green", category: "colour", spokenEn: "Green, like fresh garden leaves.", spokenHi: "हरा रंग — ताज़ी पत्तियों जैसा।", captionEn: "Green", captionHi: "हरा" },
  "colour-purple": { key: "colour-purple", category: "colour", spokenEn: "Purple, like sweet purple grapes.", spokenHi: "बैंगनी रंग — मीठे अंगूरों जैसा।", captionEn: "Purple", captionHi: "बैंगनी" },
  "colour-orange": { key: "colour-orange", category: "colour", spokenEn: "Orange, like a juicy orange and carrot.", spokenHi: "नारंगी रंग — संतरे और गाजर जैसा।", captionEn: "Orange", captionHi: "नारंगी" },

  "shape-circle": { key: "shape-circle", category: "shape-2d", spokenEn: "Circle — smooth and round with no corners!", spokenHi: "वृत्त / गोला — गोल-मटोल बिना कोनों वाला!", captionEn: "Circle (2D)", captionHi: "गोला (2D)" },
  "shape-square": { key: "shape-square", category: "shape-2d", spokenEn: "Square — four equal flat sides and four corners!", spokenHi: "वर्ग — चार बराबर भुजाओं वाला समतल आकार!", captionEn: "Square (2D)", captionHi: "वर्ग (2D)" },
  "shape-triangle": { key: "shape-triangle", category: "shape-2d", spokenEn: "Triangle — three straight sides like a samosa slice!", spokenHi: "त्रिभुज — तीन कोनों और तीन रेखाओं वाला आकार!", captionEn: "Triangle (2D)", captionHi: "त्रिभुज (2D)" },
  "shape-rectangle": { key: "shape-rectangle", category: "shape-2d", spokenEn: "Rectangle — two long sides and two short sides!", spokenHi: "आयत — दो लंबी और दो छोटी भुजाओं वाला आकार!", captionEn: "Rectangle (2D)", captionHi: "आयत (2D)" },
  "shape-cube": { key: "shape-cube", category: "shape-3d", spokenEn: "Cube — a solid box with six square faces like a dice!", spokenHi: "घन (3D) — पासे और डिब्बे जैसा ठोस आकार!", captionEn: "Cube (3D)", captionHi: "घन (3D)" },
  "shape-sphere": { key: "shape-sphere", category: "shape-3d", spokenEn: "Sphere — a solid 3D ball you can roll in your hands!", spokenHi: "गेंद-गोला (3D) — हाथ में लुढ़कने वाला ठोस गोला!", captionEn: "Sphere (3D)", captionHi: "ठोस गोला (3D)" },
  "shape-cylinder": { key: "shape-cylinder", category: "shape-3d", spokenEn: "Cylinder — a solid tube with flat circle ends like a drum!", spokenHi: "बेलनाकार (3D) — ड्रम और बोतल जैसा गोल ठोस आकार!", captionEn: "Cylinder (3D)", captionHi: "बेलन (3D)" },
  "shape-cone": { key: "shape-cone", category: "shape-3d", spokenEn: "Cone — round at the bottom and pointed at the top like a party cap!", spokenHi: "शंकु (3D) — जन्मदिन टोपी जैसा नुकीला ठोस आकार!", captionEn: "Cone (3D)", captionHi: "शंकु (3D)" },

  // Space & Vocabulary
  "space-sun": { key: "space-sun", category: "vocabulary", spokenEn: "The Sun shines brightly in the day sky and warms Earth.", spokenHi: "सूर्य दिन के आकाश में चमकता है और धरती को प्रकाश देता है।", captionEn: "Sun", captionHi: "सूर्य" },
  "space-moon": { key: "space-moon", category: "vocabulary", spokenEn: "The Moon glows softly in the night sky.", spokenHi: "चंद्रमा रात के आकाश में शांत चमकता है।", captionEn: "Moon", captionHi: "चंद्रमा" },
  "space-earth": { key: "space-earth", category: "vocabulary", spokenEn: "Earth is our blue and green home planet.", spokenHi: "पृथ्वी हमारा सुंदर नीला और हरा घर-ग्रह है।", captionEn: "Earth", captionHi: "पृथ्वी" },
  "space-mars": { key: "space-mars", category: "vocabulary", spokenEn: "Mars is the friendly red planet!", spokenHi: "मंगल लाल रंग का पड़ोसी ग्रह है!", captionEn: "Mars", captionHi: "मंगल ग्रह" },
  "space-saturn": { key: "space-saturn", category: "vocabulary", spokenEn: "Saturn has bright icy rings around it!", spokenHi: "शनि ग्रह के चारों ओर चमकते छल्ले हैं!", captionEn: "Saturn", captionHi: "शनि ग्रह" },
  "vocab-apple": { key: "vocab-apple", category: "vocabulary", spokenEn: "Apple — सेब", spokenHi: "सेब — Apple", captionEn: "Apple", captionHi: "सेब" },
  "vocab-mango": { key: "vocab-mango", category: "vocabulary", spokenEn: "Mango — आम", spokenHi: "आम — Mango", captionEn: "Mango", captionHi: "आम" },
  "vocab-banana": { key: "vocab-banana", category: "vocabulary", spokenEn: "Banana — केला", spokenHi: "केला — Banana", captionEn: "Banana", captionHi: "केला" },
  "vocab-orange": { key: "vocab-orange", category: "vocabulary", spokenEn: "Orange — संतरा", spokenHi: "संतरा — Orange", captionEn: "Orange", captionHi: "संतरा" },
  "vocab-grapes": { key: "vocab-grapes", category: "vocabulary", spokenEn: "Grapes — अंगूर", spokenHi: "अंगूर — Grapes", captionEn: "Grapes", captionHi: "अंगूर" },
  "vocab-carrot": { key: "vocab-carrot", category: "vocabulary", spokenEn: "Carrot — गाजर", spokenHi: "गाजर — Carrot", captionEn: "Carrot", captionHi: "गाजर" },
  "vocab-tomato": { key: "vocab-tomato", category: "vocabulary", spokenEn: "Tomato — टमाटर", spokenHi: "टमाटर — Tomato", captionEn: "Tomato", captionHi: "टमाटर" },
};

export function getAudioEntry(key: string): AudioManifestEntry | undefined {
  return AUDIO_MANIFEST[key];
}

export function getSpokenLine(entry: AudioManifestEntry, language: Language): string {
  return language === "hi" ? entry.spokenHi : entry.spokenEn;
}
