import type { GameTemplate, GameTheme, SkillDomain } from "./game-categories";

export type CatalogEntry = {
  category: string;
  slug: string;
  en: string;
  hi: string;
  min: number;
  max: number;
  template: GameTemplate;
  icon: string;
  themes: readonly GameTheme[];
  domains?: readonly SkillDomain[];
  featured?: boolean;
  isNew?: boolean;
};

export const CATALOG_DATA: readonly CatalogEntry[] = [
  // Existing 62 games (match-shadow replaced by shadow; healthy-plate replaced by on-my-plate)
  { category: "numbers", slug: "count-objects", en: "Count the Objects", hi: "चीज़ें गिनो", min: 3, max: 6, template: "count-tap", icon: "🍎", themes: ["Maths Intelligence"] },
  { category: "numbers", slug: "number-match", en: "Number Match", hi: "संख्या मिलाओ", min: 3, max: 5, template: "drag-match", icon: "🔢", themes: ["Maths Intelligence"] },
  { category: "numbers", slug: "number-train", en: "Number Train", hi: "संख्या रेल", min: 3, max: 6, template: "sequence-order", icon: "🚂", themes: ["Maths Intelligence", "Patterns"] },
  { category: "numbers", slug: "missing-number", en: "Missing Number", hi: "गायब संख्या", min: 4, max: 6, template: "tap-select", icon: "🔢", themes: ["Maths Intelligence", "Patterns"] },
  { category: "numbers", slug: "more-or-less", en: "More or Less", hi: "ज़्यादा या कम", min: 3, max: 5, template: "tap-select", icon: "🍎", themes: ["Maths Intelligence"] },
  { category: "numbers", slug: "number-bubbles", en: "Number Bubbles", hi: "संख्या बुलबुले", min: 3, max: 5, template: "pop-bubbles", icon: "🔢", themes: ["Maths Intelligence", "Tactile"] },
  { category: "numbers", slug: "fill-the-basket", en: "Fill the Basket", hi: "टोकरी भरो", min: 3, max: 5, template: "drag-match", icon: "🥭", themes: ["Maths Intelligence", "Tactile"] },
  { category: "numbers", slug: "add-apples", en: "Add the Apples", hi: "सेब जोड़ो", min: 5, max: 6, template: "tap-select", icon: "🍎", themes: ["Maths Intelligence"] },
  { category: "numbers", slug: "before-after", en: "Before and After", hi: "पहले और बाद", min: 4, max: 6, template: "tap-select", icon: "🔢", themes: ["Maths Intelligence"] },

  { category: "writing", slug: "pre-writing", en: "Pre-writing Patterns", hi: "लेखन से पहले के पैटर्न", min: 2, max: 4, template: "trace", icon: "🐝", themes: ["Patterns", "Tactile"] },
  { category: "writing", slug: "trace-shapes", en: "Trace the Shapes", hi: "आकार बनाओ", min: 3, max: 5, template: "trace", icon: "⭐", themes: ["Patterns", "Tactile"] },
  { category: "writing", slug: "trace-numbers", en: "Trace Numbers 0–9", hi: "संख्या ०–९ लिखो", min: 3, max: 6, template: "trace", icon: "🔢", themes: ["Maths Intelligence", "Tactile"] },
  { category: "writing", slug: "trace-capitals", en: "Trace Letters A–Z", hi: "बड़े अक्षर लिखो", min: 4, max: 6, template: "trace", icon: "A", themes: ["Language", "Tactile"] },
  { category: "writing", slug: "trace-lowercase", en: "Trace Letters a–z", hi: "छोटे अक्षर लिखो", min: 4, max: 6, template: "trace", icon: "a", themes: ["Language", "Tactile"] },
  { category: "writing", slug: "trace-hindi-swar", en: "Trace Hindi Swar", hi: "हिंदी स्वर लिखो", min: 4, max: 6, template: "trace", icon: "अ", themes: ["Language", "Tactile"] },
  { category: "writing", slug: "trace-hindi-vyanjan", en: "Trace Hindi Vyanjan", hi: "हिंदी व्यंजन लिखो", min: 4, max: 6, template: "trace", icon: "क", themes: ["Language", "Tactile"] },
  { category: "writing", slug: "join-dots", en: "Join the Dots", hi: "बिंदु जोड़ो", min: 3, max: 6, template: "trace", icon: "🦋", themes: ["Patterns", "Tactile"] },
  { category: "writing", slug: "sand-writing", en: "Sand Writing", hi: "रेत में लिखो", min: 3, max: 6, template: "trace", icon: "✏️", themes: ["Language", "Tactile"] },
  { category: "writing", slug: "maze-paths", en: "Maze Paths", hi: "भूलभुलैया का रास्ता", min: 3, max: 6, template: "trace", icon: "🐇", themes: ["Patterns", "Tactile"] },

  { category: "sorting", slug: "sort-colour", en: "Sort by Colour", hi: "रंग से छाँटो", min: 2, max: 4, template: "drag-sort", icon: "🎨", themes: ["Patterns", "Tactile"] },
  { category: "sorting", slug: "big-small", en: "Big and Small", hi: "बड़ा और छोटा", min: 2, max: 4, template: "drag-sort", icon: "🐘", themes: ["Maths Intelligence"] },
  { category: "sorting", slug: "shape-match", en: "Shape Match", hi: "आकार मिलाओ", min: 2, max: 4, template: "drag-match", icon: "🔺", themes: ["Patterns"] },
  { category: "sorting", slug: "fruits-vegetables", en: "Fruits or Vegetables", hi: "फल या सब्ज़ियाँ", min: 3, max: 5, template: "drag-sort", icon: "🥕", themes: ["Health and Hygiene", "Environment"] },
  { category: "sorting", slug: "day-night", en: "Day or Night", hi: "दिन या रात", min: 3, max: 5, template: "drag-sort", icon: "☀️", themes: ["Environment"] },
  { category: "sorting", slug: "tidy-up", en: "Tidy-Up Time", hi: "सामान समेटो", min: 3, max: 5, template: "drag-sort", icon: "🧸", themes: ["Health and Hygiene", "Socio-Emotional"] },

  { category: "language", slug: "find-letter", en: "Find the Letter", hi: "अक्षर खोजो", min: 4, max: 6, template: "tap-select", icon: "A", themes: ["Language"] },
  { category: "language", slug: "letter-bubbles", en: "Letter Bubbles", hi: "अक्षर बुलबुले", min: 4, max: 6, template: "pop-bubbles", icon: "B", themes: ["Language", "Tactile"] },
  { category: "language", slug: "first-letter", en: "First Letter", hi: "पहला अक्षर", min: 4, max: 6, template: "tap-select", icon: "🍎", themes: ["Language"] },
  { category: "language", slug: "picture-word", en: "Picture Word Match", hi: "चित्र शब्द मिलाओ", min: 4, max: 6, template: "drag-match", icon: "📖", themes: ["Language"] },
  { category: "language", slug: "rhyme-time", en: "Rhyme Time", hi: "तुक मिलाओ", min: 4, max: 6, template: "tap-select", icon: "🐈", themes: ["Language", "Patterns"] },
  { category: "language", slug: "opposites", en: "Opposites", hi: "विलोम शब्द", min: 3, max: 6, template: "drag-match", icon: "☀️", themes: ["Language"] },
  { category: "language", slug: "action-words", en: "Action Words", hi: "क्रिया शब्द", min: 3, max: 5, template: "tap-select", icon: "🏃", themes: ["Language"] },
  { category: "language", slug: "hindi-train", en: "Hindi Varnamala Train", hi: "हिंदी वर्णमाला रेल", min: 4, max: 6, template: "sequence-order", icon: "अ", themes: ["Language", "Patterns"] },

  { category: "art", slug: "find-colour", en: "Find the Colour", hi: "रंग खोजो", min: 2, max: 3, template: "tap-select", icon: "🎨", themes: ["Patterns"] },
  { category: "art", slug: "colour-mixing", en: "Colour Mixing", hi: "रंग मिलाओ", min: 3, max: 6, template: "drag-match", icon: "🎨", themes: ["Patterns", "Tactile"] },
  { category: "art", slug: "digital-colouring", en: "Digital Colouring", hi: "डिजिटल रंग भरो", min: 2, max: 6, template: "paint-fill", icon: "🌻", themes: ["Tactile"] },
  { category: "art", slug: "complete-pattern", en: "Complete the Pattern", hi: "पैटर्न पूरा करो", min: 4, max: 6, template: "tap-select", icon: "🧩", themes: ["Patterns"] },
  { category: "art", slug: "bead-patterns", en: "Bead Patterns", hi: "मोती पैटर्न", min: 4, max: 6, template: "drag-match", icon: "📿", themes: ["Patterns", "Tactile"] },
  { category: "art", slug: "sticker-scene", en: "Sticker Scene", hi: "स्टिकर दृश्य", min: 2, max: 6, template: "paint-fill", icon: "🌈", themes: ["Tactile"] },

  { category: "puzzles", slug: "memory-match", en: "Memory Match", hi: "याददाश्त मिलान", min: 4, max: 6, template: "memory-flip", icon: "🦋", themes: ["Memory Building"] },
  { category: "puzzles", slug: "odd-one-out", en: "Odd One Out", hi: "अलग चीज़ खोजो", min: 3, max: 6, template: "odd-one-out", icon: "🍎", themes: ["Patterns"] },
  { category: "puzzles", slug: "spot-it", en: "Spot It", hi: "छिपी चीज़ खोजो", min: 4, max: 6, template: "odd-one-out", icon: "🔍", themes: ["Memory Building"] },
  { category: "puzzles", slug: "jigsaw-friends", en: "Jigsaw Friends", hi: "दोस्तों की पहेली", min: 3, max: 6, template: "jigsaw", icon: "🐘", themes: ["Patterns", "Tactile"] },
  { category: "puzzles", slug: "light-sound", en: "Light and Sound Copy", hi: "रोशनी और ध्वनि दोहराओ", min: 4, max: 6, template: "sound-pad", icon: "✨", themes: ["Memory Building", "Patterns"] },

  { category: "world", slug: "animal-sounds", en: "Animal Sounds", hi: "जानवरों की आवाज़ें", min: 2, max: 3, template: "tap-select", icon: "🐮", themes: ["Environment", "Language"] },
  { category: "world", slug: "animal-homes", en: "Animal Homes", hi: "जानवरों के घर", min: 3, max: 6, template: "drag-match", icon: "🏡", themes: ["Environment"] },
  { category: "world", slug: "plant-growth", en: "Plant Growth", hi: "पौधे की बढ़त", min: 4, max: 6, template: "sequence-order", icon: "🌱", themes: ["Environment", "Patterns"] },
  { category: "world", slug: "five-senses", en: "Five Senses", hi: "पाँच इंद्रियाँ", min: 4, max: 6, template: "tap-select", icon: "👂", themes: ["Health and Hygiene"] },
  { category: "world", slug: "weather-dress", en: "Weather and Dress-Up", hi: "मौसम और कपड़े", min: 3, max: 6, template: "drag-match", icon: "🌧️", themes: ["Environment"] },
  { category: "world", slug: "body-parts", en: "Body Parts", hi: "शरीर के अंग", min: 2, max: 4, template: "tap-select", icon: "🖐️", themes: ["Health and Hygiene"] },
  { category: "world", slug: "transport-time", en: "Transport Time", hi: "यातायात", min: 2, max: 4, template: "drag-sort", icon: "🚗", themes: ["Environment"] },

  { category: "feelings", slug: "wash-hands", en: "Wash Your Hands", hi: "हाथ धोओ", min: 3, max: 6, template: "sequence-order", icon: "🧼", themes: ["Health and Hygiene"] },
  { category: "feelings", slug: "road-safety", en: "Road Safety", hi: "सड़क सुरक्षा", min: 4, max: 6, template: "tap-select", icon: "🚦", themes: ["Health and Hygiene", "Community Helpers"] },
  { category: "feelings", slug: "feelings-faces", en: "Feelings Faces", hi: "भावनाओं के चेहरे", min: 3, max: 6, template: "drag-match", icon: "😊", themes: ["Socio-Emotional"] },
  { category: "feelings", slug: "kind-unkind", en: "Kind or Unkind?", hi: "दयालु या निर्दयी?", min: 4, max: 6, template: "story-branch", icon: "💛", themes: ["Socio-Emotional"] },
  { category: "feelings", slug: "brush-teeth", en: "Brush Your Teeth", hi: "दाँत साफ़ करो", min: 3, max: 5, template: "sequence-order", icon: "🪥", themes: ["Health and Hygiene"] },

  { category: "music", slug: "magic-piano", en: "Magic Piano", hi: "जादुई पियानो", min: 2, max: 6, template: "sound-pad", icon: "🎹", themes: ["Tactile"] },
  { category: "music", slug: "drum-pad", en: "Drum Pad", hi: "ढोल बजाओ", min: 2, max: 6, template: "sound-pad", icon: "🥁", themes: ["Tactile"] },
  { category: "music", slug: "copy-rhythm", en: "Copy the Rhythm", hi: "लय दोहराओ", min: 4, max: 6, template: "sound-pad", icon: "🎵", themes: ["Memory Building", "Patterns"] },
  { category: "music", slug: "instrument-match", en: "Instrument Match", hi: "वाद्य मिलाओ", min: 3, max: 5, template: "tap-select", icon: "🎺", themes: ["Language"] },
  { category: "music", slug: "story-sequence", en: "Story Sequence", hi: "कहानी क्रम", min: 4, max: 6, template: "sequence-order", icon: "📖", themes: ["Language", "Memory Building"] },
  { category: "music", slug: "story-adventures", en: "Story Time Adventures", hi: "रोमांचक कहानियाँ", min: 3, max: 6, template: "story-branch", icon: "🦆", themes: ["Language", "Socio-Emotional"] },

  // Prompt B: 24 New Games (Shadow replaces match-shadow, On My Plate replaces healthy-plate)
  { category: "art", slug: "colour-patterns", en: "Colour Patterns", hi: "रंग पैटर्न", min: 3, max: 6, template: "sequence-order", icon: "📿", themes: ["Patterns"], domains: ["cognitive"], isNew: true },
  { category: "feelings", slug: "knock-knock", en: "Knock Knock", hi: "ठक ठक कौन है?", min: 3, max: 5, template: "tap-select", icon: "🚪", themes: ["Community Helpers", "Language", "Socio-Emotional"], domains: ["language", "social-emotional"], isNew: true },
  { category: "feelings", slug: "walk-to-school", en: "Walk to School", hi: "सुरक्षित स्कूल चलें", min: 3, max: 6, template: "path-guide", icon: "🚦", themes: ["Health and Hygiene", "Socio-Emotional"], domains: ["social-emotional", "cognitive"], isNew: true },
  { category: "feelings", slug: "on-my-plate", en: "On My Plate", hi: "मेरी थाली", min: 3, max: 6, template: "drag-sort", icon: "🍽️", themes: ["Health and Hygiene"], domains: ["cognitive", "physical"], isNew: true },
  { category: "numbers", slug: "numbo-jumbo", en: "Numbo Jumbo", hi: "नंबो जंबो", min: 3, max: 6, template: "drag-match", icon: "🐘", themes: ["Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "numbers", slug: "one-two-twelve", en: "One Two Twelve", hi: "एक से बारह", min: 4, max: 6, template: "sequence-order", icon: "🕛", themes: ["Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "sorting", slug: "shadow", en: "Shadow", hi: "परछाईं", min: 2, max: 5, template: "drag-match", icon: "🐘", themes: ["Patterns"], domains: ["cognitive"], isNew: true },
  { category: "numbers", slug: "pyramid-rush", en: "Pyramid Rush", hi: "पिरामिड बनाओ", min: 4, max: 6, template: "sequence-order", icon: "🔺", themes: ["Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "numbers", slug: "little-shopper", en: "Little Shopper", hi: "छोटा दुकानदार", min: 4, max: 6, template: "shop", icon: "🍌", themes: ["Community Helpers", "Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "world", slug: "food-match", en: "Food Match", hi: "भोजन मिलान", min: 2, max: 5, template: "drag-match", icon: "🥛", themes: ["Health and Hygiene", "Environment"], domains: ["cognitive", "language"], isNew: true },
  { category: "music", slug: "body-rhyme", en: "Body Rhyme", hi: "शरीर की कविता", min: 2, max: 5, template: "tap-select", icon: "🖐️", themes: ["Language", "Tactile"], domains: ["physical", "language"], isNew: true },
  { category: "world", slug: "take-me-home", en: "Take Me Home", hi: "घर पहुँचाओ", min: 2, max: 5, template: "path-guide", icon: "🐥", themes: ["Environment"], domains: ["cognitive", "physical"], isNew: true },
  { category: "world", slug: "where-do-i-live", en: "Where Do I Live", hi: "मैं कहाँ रहता हूँ", min: 3, max: 6, template: "drag-match", icon: "🐟", themes: ["Environment"], domains: ["cognitive"], isNew: true },
  { category: "world", slug: "my-green-thumb", en: "My Green Thumb", hi: "नन्हा माली", min: 3, max: 6, template: "grow", icon: "🌻", themes: ["Environment"], domains: ["cognitive", "creative"], featured: true, isNew: true },
  { category: "world", slug: "my-happy-seasons", en: "My Happy Seasons", hi: "मेरे प्यारे मौसम", min: 3, max: 6, template: "drag-sort", icon: "🌧️", themes: ["Environment"], domains: ["cognitive", "creative"], isNew: true },
  { category: "art", slug: "out-of-the-box", en: "Out of the Box", hi: "डिब्बे का जादू", min: 4, max: 6, template: "open-ended", icon: "📦", themes: ["Environment", "Language"], domains: ["creative"], isNew: true },
  { category: "world", slug: "its-a-trip", en: "It's a Trip", hi: "चलो घूमने चलें", min: 4, max: 6, template: "travel", icon: "✈️", themes: ["Language", "Socio-Emotional"], domains: ["language", "creative"], featured: true, isNew: true },
  { category: "puzzles", slug: "match-my-side", en: "Match My Side", hi: "मेरा आधा हिस्सा", min: 3, max: 5, template: "mirror", icon: "🦋", themes: ["Patterns"], domains: ["cognitive", "physical"], isNew: true },
  { category: "art", slug: "fashion-factory", en: "Fashion Factory", hi: "फ़ैशन फ़ैक्टरी", min: 3, max: 6, template: "dressup", icon: "👕", themes: ["Patterns", "Language"], domains: ["creative", "cognitive"], featured: true, isNew: true },
  { category: "sorting", slug: "heavy-or-light", en: "Heavy or Light", hi: "भारी या हल्का", min: 3, max: 6, template: "scale", icon: "🐘", themes: ["Maths Intelligence", "Tactile"], domains: ["cognitive"], isNew: true },
  { category: "world", slug: "metal-or-not", en: "Metal or Not?", hi: "धातु या नहीं?", min: 4, max: 6, template: "magnet", icon: "🧲", themes: ["Environment", "Tactile"], domains: ["cognitive"], isNew: true },
  { category: "feelings", slug: "tippy-tippy-tap", en: "Tippy Tippy Tap", hi: "टिप टिप नल", min: 2, max: 6, template: "sequence-order", icon: "🚰", themes: ["Environment", "Health and Hygiene"], domains: ["cognitive", "physical"], isNew: true },
  { category: "art", slug: "stick-it", en: "Stick It!", hi: "सही जगह चिपकाओ", min: 2, max: 6, template: "drag-match", icon: "⭐", themes: ["Patterns", "Tactile"], domains: ["physical", "creative"], isNew: true },
  { category: "feelings", slug: "festival-friends", en: "Festival Friends", hi: "त्योहारों के दोस्त", min: 3, max: 6, template: "tap-select", icon: "🪔", themes: ["Socio-Emotional", "Language"], domains: ["social-emotional"], isNew: true },

  // Master Upgrade: Rebuilt Colour, 2D & 3D Shape, and Complete Preschool-I Theme A–F Games
  { category: "art", slug: "match-same-colour", en: "Match Same Colours", hi: "समान रंग मिलाओ", min: 2, max: 5, template: "drag-match", icon: "🎨", themes: ["Patterns", "Tactile"], domains: ["creative", "cognitive"], isNew: true },
  { category: "art", slug: "find-all-colour", en: "Colour Hunt", hi: "रंगों की खोज", min: 2, max: 5, template: "tap-select", icon: "🥭", themes: ["Patterns"], domains: ["cognitive", "creative"], isNew: true },
  { category: "art", slug: "colour-name-listen", en: "Listen & Pick Colour", hi: "सुनकर रंग चुनें", min: 2, max: 6, template: "tap-select", icon: "🔊", themes: ["Language", "Patterns"], domains: ["language", "creative"], isNew: true },
  { category: "art", slug: "shapes-everyday-2d", en: "2D Shapes Around Us", hi: "आसपास की 2D आकृतियाँ", min: 3, max: 6, template: "drag-match", icon: "🔺", themes: ["Patterns", "Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "sorting", slug: "sort-shapes-2d", en: "Sort 2D Shapes", hi: "2D आकार छाँटो", min: 3, max: 5, template: "drag-sort", icon: "🟦", themes: ["Patterns", "Maths Intelligence"], domains: ["cognitive"], isNew: true },
  { category: "puzzles", slug: "assemble-shape-scene", en: "Build with Shapes", hi: "आकृतियों से चित्र बनाओ", min: 3, max: 6, template: "jigsaw", icon: "🧱", themes: ["Patterns", "Tactile"], domains: ["creative", "cognitive"], isNew: true },
  { category: "art", slug: "explore-3d-shapes", en: "3D Shapes Lab", hi: "3D ठोस आकार खोज", min: 4, max: 6, template: "drag-match", icon: "🎲", themes: ["Maths Intelligence", "Tactile"], domains: ["cognitive"], featured: true, isNew: true },
  { category: "feelings", slug: "myself-family", en: "Myself & My Family", hi: "मैं और मेरा परिवार", min: 2, max: 5, template: "tap-select", icon: "🏡", themes: ["Socio-Emotional", "Language"], domains: ["social-emotional", "language"], isNew: true },
  { category: "sorting", slug: "my-home-school", en: "Home & School Corners", hi: "घर और स्कूल के कोने", min: 3, max: 6, template: "drag-sort", icon: "🎒", themes: ["Community Helpers", "Socio-Emotional"], domains: ["cognitive", "social-emotional"], isNew: true },
  { category: "world", slug: "birds-garden", en: "Meet Our Birds", hi: "हमारे प्यारे पक्षी", min: 3, max: 6, template: "tap-select", icon: "🦚", themes: ["Environment", "Language"], domains: ["cognitive", "creative"], isNew: true },
  { category: "world", slug: "solar-system-explorer", en: "Solar System Explorer", hi: "सौरमंडल की सैर", min: 4, max: 6, template: "tap-select", icon: "🪐", themes: ["Environment"], domains: ["cognitive"], featured: true, isNew: true },
  { category: "language", slug: "english-phonics-pop", en: "English Phonics Pop", hi: "अंग्रेज़ी ध्वनि बुलबुले", min: 3, max: 6, template: "pop-bubbles", icon: "A", themes: ["Language"], domains: ["language"], isNew: true },
  { category: "language", slug: "hindi-swar-vyanjan", en: "Hindi Swar & Vyanjan", hi: "हिंदी स्वर और व्यंजन", min: 3, max: 6, template: "drag-match", icon: "अ", themes: ["Language"], domains: ["language"], featured: true, isNew: true },
  { category: "puzzles", slug: "spatial-concepts", en: "In, On, Under & Near", hi: "अंदर, ऊपर, नीचे और पास", min: 3, max: 6, template: "tap-select", icon: "🧭", themes: ["Maths Intelligence", "Language"], domains: ["cognitive", "language"], isNew: true },
  { category: "feelings", slug: "empathy-sharing", en: "Sharing & Empathy", hi: "बाँटना और सहानुभूति", min: 3, max: 6, template: "story-branch", icon: "❤️", themes: ["Socio-Emotional"], domains: ["social-emotional"], isNew: true },
  { category: "feelings", slug: "fireless-cooking", en: "Fireless Kitchen Fun", hi: "बिना आग के सुरक्षित व्यंजन", min: 3, max: 6, template: "sequence-order", icon: "🥣", themes: ["Health and Hygiene"], domains: ["physical", "cognitive"], isNew: true },
  { category: "world", slug: "transport-explorer", en: "Indian Transport Explorer", hi: "यातायात के साधन", min: 3, max: 6, template: "drag-sort", icon: "🛺", themes: ["Environment", "Community Helpers"], domains: ["cognitive", "language"], isNew: true },
  { category: "world", slug: "sink-or-float", en: "Sink or Float Lab", hi: "डूबेगा या तैरेगा?", min: 4, max: 6, template: "drag-sort", icon: "⛵", themes: ["Environment", "Tactile"], domains: ["cognitive"], isNew: true },
  { category: "music", slug: "poetry-rhymes-fun", en: "Rhyme & Poetry Beats", hi: "कविता और तुकबंदी", min: 3, max: 6, template: "tap-select", icon: "🎵", themes: ["Language", "Patterns"], domains: ["language", "creative"], isNew: true },
] as const;
