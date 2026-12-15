import type { SkillDomain } from "@/lib/game-categories";

export type PanchakoshaId =
  | "annamaya"
  | "pranamaya"
  | "manomaya"
  | "vijnanamaya"
  | "anandamaya";

export type NepAreaId =
  | "physical-motor"
  | "cognitive-intellectual"
  | "socio-emotional-ethical"
  | "cultural-artistic"
  | "language-literacy-numeracy";

export type PanchakoshaPillar = {
  id: PanchakoshaId;
  sanskrit: string;
  en: string;
  hi: string;
  descriptionEn: string;
  descriptionHi: string;
  nepArea: NepAreaId;
};

export const PANCHAKOSHA_DOMAINS: readonly PanchakoshaPillar[] = [
  {
    id: "annamaya",
    sanskrit: "Annamaya Kosha",
    en: "Physical Development (Sharirik Vikas)",
    hi: "शारीरिक विकास (अन्नमय कोश)",
    descriptionEn: "Nutrition, hygiene, safety, sensory awareness, and fine & gross motor coordination.",
    descriptionHi: "पोषण, स्वच्छता, सुरक्षा, संवेदी समझ और सूक्ष्म व स्थूल गत्यात्मक कौशल।",
    nepArea: "physical-motor",
  },
  {
    id: "pranamaya",
    sanskrit: "Pranamaya Kosha",
    en: "Life Energy & Wellbeing (Pranik Vikas)",
    hi: "प्राणिक विकास (प्राणमय कोश)",
    descriptionEn: "Breathing, energetic movement, healthy daily routines, and calm transitions.",
    descriptionHi: "श्वास, ऊर्जावान गतिविधि, स्वस्थ दिनचर्या और शांत बदलाव।",
    nepArea: "physical-motor",
  },
  {
    id: "manomaya",
    sanskrit: "Manomaya Kosha",
    en: "Socio-Emotional & Ethical (Manasik Vikas)",
    hi: "मानसिक एवं सामाजिक-भावनात्मक विकास (मनोमय कोश)",
    descriptionEn: "Self-identity, emotions, empathy, sharing, respect, and care for nature.",
    descriptionHi: "आत्म-पहचान, भावनाएँ, सहानुभूति, मिल-बाँटकर खेलना, सम्मान और प्रकृति से लगाव।",
    nepArea: "socio-emotional-ethical",
  },
  {
    id: "vijnanamaya",
    sanskrit: "Vijnanamaya Kosha",
    en: "Intellectual Development (Bauddhik Vikas)",
    hi: "बौद्धिक विकास (विज्ञानमय कोश)",
    descriptionEn: "Observation, enquiry, classification, numeracy (ELPS), and language & literacy.",
    descriptionHi: "अवलोकन, जिज्ञासा, वर्गीकरण, प्रारंभिक गणित और भाषा एवं साक्षरता।",
    nepArea: "cognitive-intellectual",
  },
  {
    id: "anandamaya",
    sanskrit: "Anandamaya Kosha",
    en: "Aesthetic & Spiritual Joy (Chaitsik Vikas)",
    hi: "चैत्सिक एवं कलात्मक आनंद (आनंदमय कोश)",
    descriptionEn: "Art, music, rhythm, storytelling, cultural festivals, and joyful discovery.",
    descriptionHi: "कला, संगीत, लय, कहानियाँ, सांस्कृतिक पर्व और आनंदमयी खोज।",
    nepArea: "cultural-artistic",
  },
] as const;

export const NEP_DEVELOPMENT_AREAS: readonly {
  id: NepAreaId;
  en: string;
  hi: string;
  mappedDomains: readonly SkillDomain[];
  focusEn: string;
  focusHi: string;
}[] = [
  {
    id: "physical-motor",
    en: "Physical and Motor Development",
    hi: "शारीरिक एवं गत्यात्मक विकास",
    mappedDomains: ["physical"],
    focusEn: "Health habits, safe choices, sensory exploration, tracing, and object manipulation.",
    focusHi: "स्वास्थ्य आदतें, सुरक्षित व्यवहार, संवेदी खोज, रेखांकन और हस्त कौशल।",
  },
  {
    id: "cognitive-intellectual",
    en: "Cognitive and Intellectual Development",
    hi: "संज्ञानात्मक एवं बौद्धिक विकास",
    mappedDomains: ["cognitive"],
    focusEn: "Observation, sorting, patterns, spatial awareness, puzzles, and cause-and-effect curiosity.",
    focusHi: "अवलोकन, वर्गीकरण, पैटर्न, स्थानिक समझ, पहेलियाँ और कारण-प्रभाव खोज।",
  },
  {
    id: "socio-emotional-ethical",
    en: "Socio-Emotional and Ethical Development",
    hi: "सामाजिक-भावनात्मक एवं नैतिक विकास",
    mappedDomains: ["social-emotional"],
    focusEn: "Identity, feelings, empathy, sharing, community helpers, and caring for plants/animals.",
    focusHi: "पहचान, भावनाएँ, सहानुभूति, सहयोग, सामुदायिक सहायक और जीव-दया।",
  },
  {
    id: "cultural-artistic",
    en: "Cultural and Artistic Development",
    hi: "सांस्कृतिक एवं कलात्मक विकास",
    mappedDomains: ["creative"],
    focusEn: "Colouring, music, rhythm, stories, role-play, construction, and cultural traditions.",
    focusHi: "रंग भरना, संगीत, लय, कहानियाँ, अभिनय, निर्माण और सांस्कृतिक परंपराएँ।",
  },
  {
    id: "language-literacy-numeracy",
    en: "Communication, Language, Literacy & Numeracy",
    hi: "संप्रेषण, भाषा, साक्षरता एवं प्रारंभिक गणित",
    mappedDomains: ["language", "cognitive"],
    focusEn: "Four-block literacy, English phonics, Hindi swar/vyanjan, vocabulary, and ELPS maths.",
    focusHi: "मौखिक भाषा, ध्वनि पहचान, अंग्रेज़ी व हिंदी अक्षर, शब्दावली और प्रारंभिक संख्या ज्ञान।",
  },
] as const;

export const PEDAGOGICAL_FRAMEWORKS = {
  fourBlockLiteracy: {
    id: "four-block-literacy",
    en: "Four-Block Literacy Approach",
    hi: "चार-खंड साक्षरता पद्धति",
    blocks: [
      { id: "oral", en: "Oral Language Development", hi: "मौखिक भाषा विकास" },
      { id: "word-recognition", en: "Word & Letter Recognition", hi: "शब्द व अक्षर पहचान" },
      { id: "reading", en: "Shared & Picture Reading", hi: "साझा एवं चित्र पठन" },
      { id: "writing", en: "Guided Drawing & Tracing", hi: "चित्रांकन व प्रारंभिक लेखन" },
    ],
  },
  elpsMaths: {
    id: "elps-maths",
    en: "ELPS Concrete-to-Symbolic Mathematics",
    hi: "ELPS अनुभव-से-प्रतीक गणित पद्धति",
    stages: [
      { id: "E", en: "Experience with real objects", hi: "ठोस वस्तुओं के साथ अनुभव" },
      { id: "L", en: "Spoken Language description", hi: "मौखिक भाषा में वर्णन" },
      { id: "P", en: "Picture representation", hi: "चित्रों द्वारा समझ" },
      { id: "S", en: "Written Symbols (numerals)", hi: "संख्या प्रतीकों की पहचान" },
    ],
  },
} as const;

export type CurricularGoalCode =
  | "CG-1"
  | "CG-2"
  | "CG-3"
  | "CG-4"
  | "CG-5"
  | "CG-6"
  | "CG-7"
  | "CG-8"
  | "CG-9"
  | "CG-10"
  | "CG-11"
  | "CG-12"
  | "CG-13";

export type CurricularGoal = {
  code: CurricularGoalCode;
  area: NepAreaId;
  en: string;
  hi: string;
};

export const CURRICULAR_GOALS: Record<CurricularGoalCode, CurricularGoal> = {
  "CG-1": {
    code: "CG-1",
    area: "physical-motor",
    en: "Develops habits that keep children healthy and safe",
    hi: "बच्चों को स्वस्थ और सुरक्षित रखने वाली आदतों का विकास",
  },
  "CG-2": {
    code: "CG-2",
    area: "physical-motor",
    en: "Develops sharpness in sensorial perceptions",
    hi: "संवेदी अनुभवों और पहचान की तीक्ष्णता का विकास",
  },
  "CG-3": {
    code: "CG-3",
    area: "physical-motor",
    en: "Develops a fit, flexible, and coordinated body",
    hi: "संतुलित, लचीले और समन्वित शरीर एवं सूक्ष्म कौशल का विकास",
  },
  "CG-4": {
    code: "CG-4",
    area: "socio-emotional-ethical",
    en: "Develops emotional intelligence, positive attitude, and empathy",
    hi: "भावनात्मक समझ, सकारात्मक दृष्टिकोण और सहानुभूति का विकास",
  },
  "CG-5": {
    code: "CG-5",
    area: "socio-emotional-ethical",
    en: "Develops a positive attitude towards productive work and service (Seva)",
    hi: "रचनात्मक कार्य और सहयोग (सेवा) के प्रति सकारात्मक दृष्टिकोण",
  },
  "CG-6": {
    code: "CG-6",
    area: "socio-emotional-ethical",
    en: "Develops a positive regard for the natural environment around them",
    hi: "आसपास के प्राकृतिक पर्यावरण के प्रति स्नेह और सम्मान",
  },
  "CG-7": {
    code: "CG-7",
    area: "cognitive-intellectual",
    en: "Makes sense of the world around through observation and logical thinking",
    hi: "अवलोकन और तार्किक सोच से आसपास की दुनिया को समझना",
  },
  "CG-8": {
    code: "CG-8",
    area: "language-literacy-numeracy",
    en: "Develops mathematical understanding and abilities to recognise patterns and quantities",
    hi: "गणितीय समझ, गिनती, आकार और पैटर्न पहचानने की क्षमता",
  },
  "CG-9": {
    code: "CG-9",
    area: "language-literacy-numeracy",
    en: "Develops effective communication skills for day-to-day interactions",
    hi: "दैनिक संवाद के लिए प्रभावी संप्रेषण कौशल का विकास",
  },
  "CG-10": {
    code: "CG-10",
    area: "language-literacy-numeracy",
    en: "Develops fluency in reading and writing in home language (Hindi / L1)",
    hi: "मातृभाषा (हिंदी) में प्रारंभिक पठन और लेखन की सहजता",
  },
  "CG-11": {
    code: "CG-11",
    area: "language-literacy-numeracy",
    en: "Begins to read and write in second language (English / L2)",
    hi: "द्वितीय भाषा (अंग्रेज़ी) में प्रारंभिक पठन और लेखन की शुरुआत",
  },
  "CG-12": {
    code: "CG-12",
    area: "cultural-artistic",
    en: "Develops abilities and sensibilities in visual and performing arts",
    hi: "दृश्य और प्रदर्शन कलाओं में रचनात्मक अभिव्यक्ति और रुचि",
  },
  "CG-13": {
    code: "CG-13",
    area: "cognitive-intellectual",
    en: "Develops habits of learning, focus, memory, and joyful curiosity",
    hi: "सीखने की अच्छी आदतें, एकाग्रता, स्मृति और जिज्ञासा का विकास",
  },
};

export type CompetencyRecord = {
  code: string;
  goal: CurricularGoalCode;
  en: string;
  hi: string;
};

/**
 * Verified competencies referenced in SCERT UT Chandigarh Preschool-1 Curriculum.
 */
export const PRESCHOOL_COMPETENCIES: Record<string, CompetencyRecord> = {
  "C-1.1": { code: "C-1.1", goal: "CG-1", en: "Shows liking for nutritious food and avoids wasting food", hi: "पौष्टिक भोजन पसंद करता/करती है और भोजन बर्बाद नहीं करता/करती" },
  "C-1.2": { code: "C-1.2", goal: "CG-1", en: "Practises basic self-care and personal hygiene routines", hi: "व्यक्तिगत स्वच्छता और दैनिक देखभाल की आदतें अपनाता/अपनाती है" },
  "C-1.3": { code: "C-1.3", goal: "CG-1", en: "Keeps classroom and surroundings tidy and uses dustbins", hi: "कक्षा और आसपास को स्वच्छ रखता/रखती है व कूड़ेदान का उपयोग करता/करती है" },
  "C-1.4": { code: "C-1.4", goal: "CG-1", en: "Handles everyday tools safely and stays clear of hazards", hi: "साधारण वस्तुओं का सुरक्षित उपयोग करता/करती है" },
  "C-1.5": { code: "C-1.5", goal: "CG-1", en: "Shows awareness of road safety and safe movement", hi: "सड़क सुरक्षा और सुरक्षित चलने के नियमों को समझता/समझती है" },
  "C-1.6": { code: "C-1.6", goal: "CG-1", en: "Recognises safe vs unsafe situations and seeks trusted adult help", hi: "सुरक्षित व असुरक्षित स्थिति पहचानकर बड़ों से मदद माँगता/माँगती है" },
  "C-2.1": { code: "C-2.1", goal: "CG-2", en: "Differentiates shapes, colours, and colour shades", hi: "आकार, रंग और रंगों के हल्के-गहरे रूपों की पहचान करता/करती है" },
  "C-2.2": { code: "C-2.2", goal: "CG-2", en: "Develops visual memory for pictures, symbols, and spots missing details", hi: "चित्रों व प्रतीकों की दृश्य स्मृति और अंतर पहचान विकसित करता/करती है" },
  "C-2.3": { code: "C-2.3", goal: "CG-2", en: "Differentiates sounds by source, loudness, pitch, and rhythm", hi: "ध्वनियों को स्रोत, तीव्रता और लय के आधार पर पहचानता/पहचानती है" },
  "C-2.4": { code: "C-2.4", goal: "CG-2", en: "Identifies familiar smells and tastes in everyday foods", hi: "रोज़मर्रा के खाद्य पदार्थों के स्वाद और गंध को पहचानता/पहचानती है" },
  "C-2.5": { code: "C-2.5", goal: "CG-2", en: "Identifies tactile textures and sensations (soft/hard, hot/cold, smooth/rough)", hi: "छूकर मुलायम-कठोर, गर्म-ठंडा, चिकना-खुरदुरा पहचानता/पहचानती है" },
  "C-2.6": { code: "C-2.6", goal: "CG-2", en: "Integrates multiple senses during exploration and sorting", hi: "खोज व वर्गीकरण में विभिन्न इंद्रियों का साथ उपयोग करता/करती है" },
  "C-3.3": { code: "C-3.3", goal: "CG-3", en: "Demonstrates precision in fine-motor tasks such as tracing, pasting, and fitting pieces", hi: "रेखांकन, चिपकाने और पहेली जोड़ने में सूक्ष्म हस्त कौशल दिखाता/दिखाती है" },
  "C-4.1": { code: "C-4.1", goal: "CG-4", en: "Identifies self, family members, school, and neighbourhood helpers", hi: "स्वयं, परिवार, स्कूल और पड़ोस के सहायकों की पहचान बताता/बताती है" },
  "C-4.2": { code: "C-4.2", goal: "CG-4", en: "Recognises and expresses emotions and calming strategies respectfully", hi: "भावनाओं को पहचानता/पहचानती है और शांत होने के तरीके अपनाता/अपनाती है" },
  "C-4.4": { code: "C-4.4", goal: "CG-4", en: "Shows willingness to share, take turns, and cooperate in group play", hi: "मिल-बाँटकर खेलने, बारी का इंतज़ार करने और सहयोग करने की भावना दिखाता/दिखाती है" },
  "C-4.6": { code: "C-4.6", goal: "CG-4", en: "Shows kindness and polite behaviour toward people, animals, and plants", hi: "लोगों, पशु-पक्षियों और पौधों के प्रति दया व विनम्रता दिखाता/दिखाती है" },
  "C-4.7": { code: "C-4.7", goal: "CG-4", en: "Recognises different feelings and needs in everyday stories and scenes", hi: "कहानियों और दैनिक स्थितियों में दूसरों की भावनाएँ समझता/समझती है" },
  "C-5.1": { code: "C-5.1", goal: "CG-5", en: "Helps keep toys and materials in order and participates in helpful tasks", hi: "खिलौने व सामान जगह पर रखने और छोटे कामों में मदद करता/करती है" },
  "C-6.1": { code: "C-6.1", goal: "CG-6", en: "Shows curiosity, care, and joy in plants, birds, animals, and seasons", hi: "पौधों, पक्षियों, पशुओं और मौसम के प्रति देखभाल और उत्साह दिखाता/दिखाती है" },
  "C-7.1": { code: "C-7.1", goal: "CG-7", en: "Classifies everyday objects, spots missing parts, and explains their uses", hi: "दैनिक वस्तुओं का वर्गीकरण, अधूरे हिस्से की पहचान व उपयोग बताता/बताती है" },
  "C-7.2": { code: "C-7.2", goal: "CG-7", en: "Predicts and observes simple cause-and-effect, sink/float, day/night, and water care", hi: "सरल कारण-प्रभाव, डूबने-तैरने, दिन-रात और जल संरक्षण का अवलोकन करता/करती है" },
  "C-7.3": { code: "C-7.3", goal: "CG-7", en: "Explores simple tools, magnets, balances, and sky/Earth observations", hi: "सरल उपकरणों, चुंबक, तराज़ू और आकाश/पृथ्वी के बारे में खोजबीन करता/करती है" },
  "C-8.1": { code: "C-8.1", goal: "CG-8", en: "Sorts and groups objects by colour, size, length, height, and weight", hi: "रंग, आकार, लंबाई, ऊँचाई और भार के आधार पर वस्तुओं को छाँटता/छाँटती है" },
  "C-8.2": { code: "C-8.2", goal: "CG-8", en: "Identifies, completes, and creates simple repeating patterns", hi: "सरल दोहराए जाने वाले पैटर्न पहचानता, पूरा करता और बनाता/बनाती है" },
  "C-8.3": { code: "C-8.3", goal: "CG-8", en: "Counts objects accurately with one-to-one correspondence and subitizes small sets", hi: "एक-एक करके सही गिनती करता/करती है और छोटे समूह तुरंत पहचानता/पहचानती है" },
  "C-8.4": { code: "C-8.4", goal: "CG-8", en: "Sequences daily routines, story events, and sizes in order", hi: "दैनिक दिनचर्या, कहानी के चरणों और आकारों को क्रम में लगाता/लगाती है" },
  "C-8.5": { code: "C-8.5", goal: "CG-8", en: "Compares quantities (more, less, equal) visually and by counting", hi: "मात्राओं (ज़्यादा, कम, बराबर) की तुलना करता/करती है" },
  "C-8.8": { code: "C-8.8", goal: "CG-8", en: "Recognises 2D and 3D shapes and spatial relationships in the environment", hi: "2D और 3D आकृतियों तथा स्थानिक संबंधों को पहचानता/पहचानती है" },
  "C-8.10": { code: "C-8.10", goal: "CG-8", en: "Understands parts of the day (morning, afternoon, evening, night) and seasons", hi: "दिन के समय (सुबह, दोपहर, शाम, रात) और ऋतुओं को समझता/समझती है" },
  "C-8.11": { code: "C-8.11", goal: "CG-8", en: "Recognises familiar Indian coins/rupee values in playful shopping scenarios", hi: "खेल-खेल में खरीदारी के माध्यम से भारतीय सिक्कों की पहचान करता/करती है" },
  "C-8.12": { code: "C-8.12", goal: "CG-8", en: "Uses spatial concepts (in/out, on/under, near/far, up/down) accurately", hi: "अंदर-बाहर, ऊपर-नीचे, पास-दूर जैसी स्थानिक अवधारणाओं का उपयोग करता/करती है" },
  "C-8.13": { code: "C-8.13", goal: "CG-8", en: "Completes inset, shadow, mirror, and jigsaw puzzles systematically", hi: "इनसेट, परछाईं, सममिति और जिगसॉ पहेलियाँ हल करता/करती है" },
  "C-9.1": { code: "C-9.1", goal: "CG-9", en: "Listens attentively to songs, rhymes, and stories and responds warmly", hi: "गीत, कविता और कहानी ध्यान से सुनकर उत्साहपूर्वक प्रतिक्रिया देता/देती है" },
  "C-9.3": { code: "C-9.3", goal: "CG-9", en: "Follows two-step spoken instructions in familiar contexts", hi: "परिचित संदर्भों में दो-चरणीय मौखिक निर्देशों का पालन करता/करती है" },
  "C-9.5": { code: "C-9.5", goal: "CG-9", en: "Builds everyday vocabulary across home, food, nature, and helpers", hi: "घर, भोजन, प्रकृति और सहायकों से जुड़े दैनिक शब्दों का भंडार बढ़ाता/बढ़ाती है" },
  "C-10.1": { code: "C-10.1", goal: "CG-10", en: "Identifies beginning sounds, rhyming words, and Hindi Swar vowels (अ–ऋ)", hi: "प्रारंभिक ध्वनियाँ, तुकांत शब्द और हिंदी स्वर (अ–ऋ) पहचानता/पहचानती है" },
  "C-10.2": { code: "C-10.2", goal: "CG-10", en: "Recognises picture symbols and connects spoken Hindi words to print", hi: "चित्र-प्रतीकों और बोले गए हिंदी शब्दों को अक्षरों से जोड़ता/जोड़ती है" },
  "C-10.3": { code: "C-10.3", goal: "CG-10", en: "Recognises Hindi aksharas (Swar and common Vyanjan) with picture clues", hi: "चित्र संकेतों के साथ हिंदी स्वर और प्रारंभिक व्यंजन पहचानता/पहचानती है" },
  "C-10.8": { code: "C-10.8", goal: "CG-10", en: "Practises guided tracing, pre-writing strokes, and expressive drawing", hi: "रेखाओं का अनुसरण, प्रारंभिक लेखन और स्वतंत्र चित्रांकन का अभ्यास करता/करती है" },
  "C-11.1": { code: "C-11.1", goal: "CG-11", en: "Recognises English alphabet letters and matches them to phonics sounds", hi: "अंग्रेज़ी अक्षरों को उनकी प्रारंभिक ध्वनि (फोनिक्स) से जोड़ता/जोड़ती है" },
  "C-11.2": { code: "C-11.2", goal: "CG-11", en: "Matches familiar English sight pictures to spoken and written words", hi: "परिचित अंग्रेज़ी शब्दों को चित्र और ध्वनि से जोड़कर पहचानता/पहचानती है" },
  "C-12.1": { code: "C-12.1", goal: "CG-12", en: "Explores colour mixing, painting, collage, and constructive pattern building", hi: "रंग मिश्रण, चित्रकारी, कोलाज और रचनात्मक निर्माण का आनंद लेता/लेती है" },
  "C-12.2": { code: "C-12.2", goal: "CG-12", en: "Participates in rhythm, beat, song, and sound exploration", hi: "लय, ताल, गीत और ध्वनि पहचान की गतिविधियों में भाग लेता/लेती है" },
  "C-12.3": { code: "C-12.3", goal: "CG-12", en: "Appreciates Indian festivals, traditional outfits, and community diversity", hi: "भारतीय त्योहारों, पारंपरिक परिधानों और विविधता का सम्मान करता/करती है" },
  "C-13.1": { code: "C-13.1", goal: "CG-13", en: "Sustains attention and completes playful tasks calmly without hurry", hi: "धैर्य और एकाग्रता के साथ खेल-खेल में गतिविधि पूरी करता/करती है" },
  "C-13.2": { code: "C-13.2", goal: "CG-13", en: "Uses working memory, recall, and turn-taking during paired/group games", hi: "स्मृति, अनुक्रम और बारी लेने के नियमों का उपयोग करता/करती है" },
  "C-13.3": { code: "C-13.3", goal: "CG-13", en: "Asks questions and explores vehicles, sky, nature, and science curiously", hi: "वाहन, आकाश, प्रकृति और सरल विज्ञान के बारे में जिज्ञासा से खोज करता/करती है" },
};

export type ThemeCurriculumMapping = {
  themeId: string;
  learningObjectiveEn: string;
  learningObjectiveHi: string;
  curricularGoal: CurricularGoalCode;
  competencyCode: string;
  additionalCompetencies?: readonly string[] | undefined;
  activityTypes: readonly string[];
  expectedOutcomeEn: string;
  expectedOutcomeHi: string;
  languages: readonly ("en" | "hi")[];
  suggestedAge: string;
  developmentAreas: readonly NepAreaId[];
  observationCriteriaEn: string;
  observationCriteriaHi: string;
  quarterFocus: "Q1" | "Q2" | "Q3" | "All Quarters";
};

export const THEME_CURRICULUM_MAPPINGS: Record<string, ThemeCurriculumMapping> = {
  // Section A — Me and My World
  "myself": {
    themeId: "myself",
    learningObjectiveEn: "Recognise own name, age group, personal belongings, and uniqueness with confidence.",
    learningObjectiveHi: "अपना नाम, पसंद और व्यक्तिगत पहचान आत्मविश्वास के साथ बताना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.1",
    additionalCompetencies: ["C-9.5", "C-13.1"],
    activityTypes: ["Tap-select", "Picture recognition", "Interactive choice"],
    expectedOutcomeEn: "Child names personal traits and makes confident personal choices in prompts.",
    expectedOutcomeHi: "बच्चा स्वयं से जुड़ी पहचान व पसंद के चित्र सहजता से चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["socio-emotional-ethical", "language-literacy-numeracy"],
    observationCriteriaEn: "Responds cheerfully when identifying personal items, name cues, or favourites.",
    observationCriteriaHi: "स्वयं की वस्तुएँ व पसंद चुनते समय प्रसन्नता और आत्मविश्वास दिखाता है।",
    quarterFocus: "Q1",
  },
  "personal-identity": {
    themeId: "personal-identity",
    learningObjectiveEn: "Build positive self-identity, likes/dislikes awareness, and pride in one's belongings.",
    learningObjectiveHi: "सकारात्मक आत्म-पहचान, अपनी पसंद और वस्तुओं के प्रति सजगता विकसित करना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.1",
    additionalCompetencies: ["C-4.2"],
    activityTypes: ["Story branch", "Open-ended choice", "Tap-select"],
    expectedOutcomeEn: "Child expresses personal preferences respectfully and selects what fits them.",
    expectedOutcomeHi: "बच्चा अपनी पसंद और पहचान से जुड़े विकल्प स्पष्ट रूप से चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cultural-artistic"],
    observationCriteriaEn: "Selects personal preference options smoothly without hesitation.",
    observationCriteriaHi: "बिना संकोच अपनी पसंद के विकल्प चुनता/चुनती है।",
    quarterFocus: "Q1",
  },
  "my-family": {
    themeId: "my-family",
    learningObjectiveEn: "Identify family members and caring roles in home life.",
    learningObjectiveHi: "परिवार के सदस्यों और घर में उनके स्नेहपूर्ण भूमिकाओं को पहचानना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.1",
    additionalCompetencies: ["C-12.3", "C-9.5"],
    activityTypes: ["Image-to-image matching", "Tap-select", "Picture matching"],
    expectedOutcomeEn: "Child matches family roles and describes who helps at home.",
    expectedOutcomeHi: "बच्चा माता-पिता, दादा-दादी व भाई-बहन के चित्र सही पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["socio-emotional-ethical", "language-literacy-numeracy"],
    observationCriteriaEn: "Names family members in home language or English during prompts.",
    observationCriteriaHi: "संकेत मिलने पर परिवार के सदस्यों को सही पहचानता है।",
    quarterFocus: "Q1",
  },
  "friends": {
    themeId: "friends",
    learningObjectiveEn: "Practise greeting friends, taking turns, and inviting peers warmly.",
    learningObjectiveHi: "दोस्तों का अभिवादन करना, मिल-बाँटकर खेलना और बारी का ध्यान रखना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.4",
    additionalCompetencies: ["C-4.6"],
    activityTypes: ["Scenario choice", "Interactive storytelling"],
    expectedOutcomeEn: "Child selects friendly turn-taking and inclusive play responses.",
    expectedOutcomeHi: "बच्चा दोस्ती व सहयोग वाले व्यवहार को सही चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical"],
    observationCriteriaEn: "Identifies kind greetings and turn-taking actions consistently.",
    observationCriteriaHi: "मित्रता और सहयोग से जुड़े सही विकल्प चुनता है।",
    quarterFocus: "Q1",
  },
  "my-school": {
    themeId: "my-school",
    learningObjectiveEn: "Familiarise with classroom corners, school bag items, and tidying up.",
    learningObjectiveHi: "स्कूल, कक्षा की वस्तुओं और सामान व्यवस्थित रखने की आदत से परिचित होना।",
    curricularGoal: "CG-5",
    competencyCode: "C-5.1",
    additionalCompetencies: ["C-1.3", "C-4.1"],
    activityTypes: ["Drag-and-drop sorting", "Path guide", "Object classification"],
    expectedOutcomeEn: "Child sorts school objects into classroom shelves and follows arrival routines.",
    expectedOutcomeHi: "बच्चा कक्षा के सामान को सही स्थान पर रखता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Matches crayons, books, lunchboxes, and tidy-up routines accurately.",
    observationCriteriaHi: "स्कूल की वस्तुओं और स्वच्छता आदतों का सही मिलान करता है।",
    quarterFocus: "Q1",
  },
  "home-rooms": {
    themeId: "home-rooms",
    learningObjectiveEn: "Connect everyday objects to rooms at home (kitchen, bedroom, bathroom, living room).",
    learningObjectiveHi: "घर के विभिन्न कमरों (रसोई, शयनकक्ष, स्नानघर, बैठक) से जुड़ी वस्तुओं को मिलाना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.1",
    additionalCompetencies: ["C-9.5"],
    activityTypes: ["Drag-and-drop sorting", "Image-to-image matching"],
    expectedOutcomeEn: "Child classifies household items into their appropriate home rooms.",
    expectedOutcomeHi: "बच्चा घर की वस्तुओं को सही कमरे से जोड़ता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Places kitchen, sleeping, and bath items accurately with oral prompts.",
    observationCriteriaHi: "वस्तु का उपयोग समझकर सही कमरे का चुनाव करता है।",
    quarterFocus: "Q2",
  },
  "neighbourhood": {
    themeId: "neighbourhood",
    learningObjectiveEn: "Recognise familiar places around us such as market, park, post office, clinic, and school.",
    learningObjectiveHi: "पड़ोस के प्रमुख स्थानों जैसे बाज़ार, पार्क, डाकघर और अस्पताल को पहचानना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.1",
    additionalCompetencies: ["C-9.5"],
    activityTypes: ["Picture recognition", "Listen and identify", "Map travel"],
    expectedOutcomeEn: "Child identifies community places and matches errands to places.",
    expectedOutcomeHi: "बच्चा आसपास के स्थानों और उनके उपयोग को पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Selects park, shop, clinic, or post office appropriately from spoken cues.",
    observationCriteriaHi: "संकेत सुनकर सही पड़ोस स्थान पहचानता है।",
    quarterFocus: "Q2",
  },
  "community-helpers": {
    themeId: "community-helpers",
    learningObjectiveEn: "Respect everyday helpers (doctor, teacher, farmer, postman, firefighter, nurse) and match their tools.",
    learningObjectiveHi: "समुदाय के सहायकों (डॉक्टर, शिक्षक, किसान, डाकिया, नर्स) और उनके उपकरणों का सम्मान व पहचान।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.1",
    additionalCompetencies: ["C-5.1", "C-9.5"],
    activityTypes: ["Tap-select", "Drag-match", "Community helper quiz"],
    expectedOutcomeEn: "Child identifies helpers from role clues and pairs them with the right tool.",
    expectedOutcomeHi: "बच्चा सहायक के कार्य को समझकर उसका सही उपकरण मिलाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "language-literacy-numeracy"],
    observationCriteriaEn: "Identifies helper without prompts by Q2/Q3 and speaks politely about helpers.",
    observationCriteriaHi: "सहायकों के नाम और कार्य उत्साह से पहचानता है।",
    quarterFocus: "All Quarters",
  },
  "body-parts": {
    themeId: "body-parts",
    learningObjectiveEn: "Name major external body parts and five senses through movement rhymes and matching.",
    learningObjectiveHi: "शरीर के प्रमुख अंगों और इंद्रियों के नाम गीत व गतिविधि से पहचानना।",
    curricularGoal: "CG-2",
    competencyCode: "C-2.6",
    additionalCompetencies: ["C-1.2", "C-9.1"],
    activityTypes: ["Rhythm tap", "Interactive rhyme", "Drag-match"],
    expectedOutcomeEn: "Child locates head, eyes, ears, hands, tummy, and feet on cue.",
    expectedOutcomeHi: "बच्चा सिर, आँख, कान, हाथ, पेट और पैर सही दर्शाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-5",
    developmentAreas: ["physical-motor", "language-literacy-numeracy"],
    observationCriteriaEn: "Participates actively in rhyme cues and selects named body parts accurately.",
    observationCriteriaHi: "कविता के साथ सही अंग पर स्पर्श करता है।",
    quarterFocus: "Q1",
  },
  "my-favorites": {
    themeId: "my-favorites",
    learningObjectiveEn: "Share personal favourite fruit, colour, animal, and game respectfully.",
    learningObjectiveHi: "अपना पसंदीदा फल, रंग, जानवर और खेल साझा करना व दूसरों की पसंद का सम्मान करना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.7",
    additionalCompetencies: ["C-9.5"],
    activityTypes: ["Open-ended exploration", "Interactive card builder"],
    expectedOutcomeEn: "Child selects favourites confidently and creates a calm visual board.",
    expectedOutcomeHi: "बच्चा अपनी पसंद चुनकर सुंदर चित्र-पट बनाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["socio-emotional-ethical", "cultural-artistic"],
    observationCriteriaEn: "Expresses favourite items with spoken encouragement.",
    observationCriteriaHi: "अपनी पसंद की वस्तु चुनने में रुचि दिखाता है।",
    quarterFocus: "Q1",
  },

  // Section B — Nature and the Environment
  "fruits": {
    themeId: "fruits",
    learningObjectiveEn: "Identify familiar local fruits (mango, banana, apple, orange, grapes, watermelon) and their colours.",
    learningObjectiveHi: "परिचित फलों (आम, केला, सेब, संतरा, अंगूर, तरबूज) और उनके रंगों की पहचान।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.1",
    additionalCompetencies: ["C-1.1", "C-9.5"],
    activityTypes: ["Listen and identify", "Object classification", "Counting objects"],
    expectedOutcomeEn: "Child identifies named fruits in English and Hindi across clear visual choices.",
    expectedOutcomeHi: "बच्चा अंग्रेज़ी और हिंदी दोनों में फलों को सही पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-5",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Distinguishes at least 5 common fruits reliably across picture tasks.",
    observationCriteriaHi: "कम से कम 5 प्रमुख फलों को चित्र देखकर पहचानता है।",
    quarterFocus: "Q1",
  },
  "vegetables": {
    themeId: "vegetables",
    learningObjectiveEn: "Recognise everyday Indian vegetables (potato, tomato, carrot, peas, brinjal, spinach) and appreciate eating them.",
    learningObjectiveHi: "सब्ज़ियों (आलू, टमाटर, गाजर, मटर, बैंगन, पालक) को पहचानना व पौष्टिक भोजन समझना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.1",
    additionalCompetencies: ["C-7.1", "C-9.5"],
    activityTypes: ["Drag-and-drop sorting", "Tap-select", "Memory card matching"],
    expectedOutcomeEn: "Child differentiates vegetables from fruits and names common vegetables.",
    expectedOutcomeHi: "बच्चा सब्ज़ियों और फलों में अंतर कर पाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-5",
    developmentAreas: ["physical-motor", "cognitive-intellectual"],
    observationCriteriaEn: "Sorts vegetables accurately and listens for bilingual names.",
    observationCriteriaHi: "सब्ज़ियों को टोकरी में सही छाँटता है।",
    quarterFocus: "Q2",
  },
  "healthy-food": {
    themeId: "healthy-food",
    learningObjectiveEn: "Compose a balanced Indian thali with grains, vegetables, fruits, protein, and dairy.",
    learningObjectiveHi: "अनाज, सब्ज़ी, फल, दाल/पनीर और दूध से संतुलित पौष्टिक थाली बनाना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.1",
    additionalCompetencies: ["C-7.1"],
    activityTypes: ["Drag-and-drop sorting", "Object classification"],
    expectedOutcomeEn: "Child chooses nutritious everyday foods respectfully alongside 'sometimes foods'.",
    expectedOutcomeHi: "बच्चा पौष्टिक आहार और भोजन के स्रोतों को पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "cognitive-intellectual"],
    observationCriteriaEn: "Identifies balanced plate foods and matches food to plant/animal sources.",
    observationCriteriaHi: "थाली में पौष्टिक व्यंजन सही चुनता है।",
    quarterFocus: "All Quarters",
  },
  "animals": {
    themeId: "animals",
    learningObjectiveEn: "Identify wild, farm, and water animals, their sounds, and their habitats.",
    learningObjectiveHi: "पालतू, जंगली और जलीय जीवों, उनकी आवाज़ों और आवास को पहचानना।",
    curricularGoal: "CG-6",
    competencyCode: "C-6.1",
    additionalCompetencies: ["C-2.3", "C-4.6"],
    activityTypes: ["Picture-to-sound matching", "Habitat matching", "Memory cards"],
    expectedOutcomeEn: "Child matches animals to sounds and homes (farm, jungle, pond, ocean).",
    expectedOutcomeHi: "बच्चा जानवरों को उनकी आवाज़ और घर से मिलाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Shows warmth toward animals and identifies domestic vs wild habitats.",
    observationCriteriaHi: "पशुओं के आवास और आवाज़ सही पहचानता है।",
    quarterFocus: "Q2",
  },
  "birds": {
    themeId: "birds",
    learningObjectiveEn: "Recognise common birds (sparrow, crow, peacock, parrot, duck, owl), their calls, and gentle care.",
    learningObjectiveHi: "पक्षियों (गौरैया, कौआ, मोर, तोता, बत्तख, उल्लू), उनकी बोली और देखभाल की समझ।",
    curricularGoal: "CG-6",
    competencyCode: "C-6.1",
    additionalCompetencies: ["C-2.3"],
    activityTypes: ["Listen and identify", "Tap-select", "Memory card matching"],
    expectedOutcomeEn: "Child distinguishes familiar birds by plumage and calls.",
    expectedOutcomeHi: "बच्चा प्रमुख पक्षियों और उनकी आवाज़ों को पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cultural-artistic"],
    observationCriteriaEn: "Identifies national/local birds including peacock, parrot, crow, and duck.",
    observationCriteriaHi: "मोर, तोता, कौआ और बत्तख को चित्र व ध्वनि से पहचानता है।",
    quarterFocus: "Q2",
  },
  "plants-trees": {
    themeId: "plants-trees",
    learningObjectiveEn: "Discover how seeds grow with soil, water, and sunlight, and name plant parts.",
    learningObjectiveHi: "बीज, मिट्टी, पानी और धूप से पौधा उगाने की प्रक्रिया और पौधे के भागों को जानना।",
    curricularGoal: "CG-6",
    competencyCode: "C-6.1",
    additionalCompetencies: ["C-7.2", "C-8.4"],
    activityTypes: ["Plant growth simulation", "Sequence steps", "Cause and effect"],
    expectedOutcomeEn: "Child sequences planting steps and explains what helps a sprout grow.",
    expectedOutcomeHi: "बच्चा बीज बोने से फूल खिलने तक के क्रम को समझता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Watered and sunlit plants carefully without overwatering during simulation.",
    observationCriteriaHi: "पौधे को सही मात्रा में पानी व धूप देने का ध्यान रखता है।",
    quarterFocus: "Q3",
  },
  "solar-system": {
    themeId: "solar-system",
    learningObjectiveEn: "Spark joyful wonder about the Sun, Moon, Earth, stars, and neighbouring planets.",
    learningObjectiveHi: "सूर्य, चंद्रमा, पृथ्वी, तारे और सौरमंडल के ग्रहों के प्रति रोचक जिज्ञासा जगाना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.2",
    additionalCompetencies: ["C-7.3", "C-13.3"],
    activityTypes: ["Tap-select", "Sequence order", "Observation & discovery"],
    expectedOutcomeEn: "Child distinguishes day sky (Sun) from night sky (Moon, stars) and Earth among space bodies.",
    expectedOutcomeHi: "बच्चा दिन-रात के आकाश, सूर्य, चंद्रमा और पृथ्वी की पहचान करता है।",
    languages: ["en", "hi"],
    suggestedAge: "4-6",
    developmentAreas: ["cognitive-intellectual"],
    observationCriteriaEn: "Recognises Earth as our home planet, the bright Sun, and craters/phases of the Moon.",
    observationCriteriaHi: "सूर्य, पृथ्वी और चंद्रमा के चित्र देखकर सही नाम बताता है।",
    quarterFocus: "Q3",
  },
  "weather-seasons": {
    themeId: "weather-seasons",
    learningObjectiveEn: "Observe Sunny Summer, Rainy Monsoon, Cool Winter, and Spring and match suitable clothes.",
    learningObjectiveHi: "गर्मी, बरसात, सर्दी और बसंत ऋतु के लक्षण व उनके अनुसार कपड़े पहचानना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.10",
    additionalCompetencies: ["C-6.1", "C-7.2"],
    activityTypes: ["Drag-and-drop sorting", "Dress-up scenario"],
    expectedOutcomeEn: "Child matches umbrella/raincoat to rainy weather, woollens to winter, and cotton to summer.",
    expectedOutcomeHi: "बच्चा मौसम के अनुरूप वस्त्र और वस्तुएँ चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "physical-motor"],
    observationCriteriaEn: "Selects weather-appropriate attire across seasonal changes.",
    observationCriteriaHi: "मौसम बदलते ही सही कपड़े और साधन चुनता है।",
    quarterFocus: "All Quarters",
  },

  // Section C — Early Academic Learning
  "colours": {
    themeId: "colours",
    learningObjectiveEn: "Identify primary and everyday colours, sort by shade, explore mixing, and read/hear colour labels.",
    learningObjectiveHi: "रंगों की पहचान, समान रंग छाँटना, रंग मिलाना और हिंदी-अंग्रेज़ी नाम जानना।",
    curricularGoal: "CG-2",
    competencyCode: "C-2.1",
    additionalCompetencies: ["C-8.1", "C-8.2", "C-12.1"],
    activityTypes: ["Colour recognition", "Colour sorting", "Colouring & mixing", "Pattern completion"],
    expectedOutcomeEn: "Child matches colours with multi-sensory labels (spoken name, printed word, and shape cues).",
    expectedOutcomeHi: "बच्चा ध्वनि और शब्द संकेत की मदद से रंग पहचानता और मिलाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["physical-motor", "cultural-artistic", "cognitive-intellectual"],
    observationCriteriaEn: "Uses colour names accurately during sorting, pattern, and mixing games.",
    observationCriteriaHi: "छाँटने और पैटर्न पूरा करने में रंगों की सही पहचान करता है।",
    quarterFocus: "Q1",
  },
  "shapes-2d-3d": {
    themeId: "shapes-2d-3d",
    learningObjectiveEn: "Explore flat 2D shapes (circle, square, triangle, rectangle) and solid 3D shapes (cube, sphere, cylinder, cone) via real objects.",
    learningObjectiveHi: "समतल 2D आकृतियों (गोला, वर्ग, त्रिभुज, आयत) और ठोस 3D आकृतियों (घन, गोला/गेंद, बेलन, शंकु) को वास्तविक वस्तुओं से जोड़ना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.8",
    additionalCompetencies: ["C-2.1", "C-8.13"],
    activityTypes: ["Shape recognition", "2D picture assembly", "3D-to-real-object match", "Shape sorting"],
    expectedOutcomeEn: "Child matches 2D outlines and distinguishes 3D solids (ball-sphere, dice-cube, drum-cylinder, birthday cap-cone).",
    expectedOutcomeHi: "बच्चा गेंद, पासा, बोतल और जोकर टोपी जैसी वस्तुओं को 3D आकृति से मिलाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Differentiates flat shapes from solid 3D objects in match prompts.",
    observationCriteriaHi: "2D और 3D आकृतियों में स्पष्ट अंतर पहचानता है।",
    quarterFocus: "Q2",
  },
  "numbers-counting": {
    themeId: "numbers-counting",
    learningObjectiveEn: "Practise ELPS counting (1–12), one-to-one correspondence, subitizing, and numeral matching.",
    learningObjectiveHi: "1 से 12 तक एक-एक करके सही गिनती, अंक पहचान और मात्रा मिलान करना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.3",
    additionalCompetencies: ["C-8.5", "C-10.8"],
    activityTypes: ["Counting objects", "Number matching", "Number tracing"],
    expectedOutcomeEn: "Child counts objects up to target accurately without double counting.",
    expectedOutcomeHi: "बच्चा हर वस्तु को एक बार गिनकर सही संख्या चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["language-literacy-numeracy", "cognitive-intellectual"],
    observationCriteriaEn: "Counts with 1-to-1 correspondence and matches numerals reliably.",
    observationCriteriaHi: "बिना दोहराए सटीक गिनती करता/करती है।",
    quarterFocus: "All Quarters",
  },
  "early-maths": {
    themeId: "early-maths",
    learningObjectiveEn: "Compare more/less, explore heavy/light balance, equal sharing, and simple coin values (₹1–₹10).",
    learningObjectiveHi: "कम-ज़्यादा की तुलना, भारी-हल्का तराज़ू, बराबर बाँटना और भारतीय सिक्कों की समझ।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.5",
    additionalCompetencies: ["C-8.9", "C-8.7", "C-8.11"],
    activityTypes: ["Scale balance", "Play shop", "Quantity comparison"],
    expectedOutcomeEn: "Child reasons about heavy vs light, more vs less, and simple coins.",
    expectedOutcomeHi: "बच्चा तराज़ू, तुलना और छोटे सिक्कों से सरल गणितीय तर्क करता है।",
    languages: ["en", "hi"],
    suggestedAge: "4-6",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Compares quantities and weights thoughtfully across 3 difficulty levels.",
    observationCriteriaHi: "भार और संख्या की तुलना कर सही निष्कर्ष निकालता है।",
    quarterFocus: "Q2",
  },
  "english-letters": {
    themeId: "english-letters",
    learningObjectiveEn: "Connect uppercase/lowercase English letters to initial phonics sounds and tracing strokes.",
    learningObjectiveHi: "अंग्रेज़ी अक्षरों को उनकी प्रारंभिक ध्वनि (फोनिक्स) और लेखन दिशा से जोड़ना।",
    curricularGoal: "CG-11",
    competencyCode: "C-11.1",
    additionalCompetencies: ["C-10.8", "C-11.2"],
    activityTypes: ["Letter & sound recognition", "Phonics pop", "Trace letters"],
    expectedOutcomeEn: "Child identifies letter sounds (/æ/, /b/, /k/, /s/, etc.) and traces guided letters.",
    expectedOutcomeHi: "बच्चा अंग्रेज़ी अक्षरों की ध्वनि पहचानकर सही चित्र व अक्षर चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["language-literacy-numeracy", "physical-motor"],
    observationCriteriaEn: "Matches letter sound cues accurately before tracing or matching word cards.",
    observationCriteriaHi: "ध्वनि सुनकर सही अंग्रेज़ी अक्षर चुनता है।",
    quarterFocus: "Q2",
  },
  "hindi-letters": {
    themeId: "hindi-letters",
    learningObjectiveEn: "Recognise Hindi Swar (अ से ऋ, अं, अः) and familiar Vyanjan (क, ख, ग, म, न, र, ल, स) with joyful picture words.",
    learningObjectiveHi: "हिंदी स्वर (अ–अः) और परिचित व्यंजनों को चित्रों व शुद्ध उच्चारण के साथ पहचानना।",
    curricularGoal: "CG-10",
    competencyCode: "C-10.1",
    additionalCompetencies: ["C-10.3", "C-10.8"],
    activityTypes: ["Hindi letter recognition", "Listen and identify", "Guided tracing"],
    expectedOutcomeEn: "Child hears clear Hindi letter pronunciation and matches swar/vyanjan to pictured words (अ–अनार, क–कमल).",
    expectedOutcomeHi: "बच्चा शुद्ध उच्चारण सुनकर सही स्वर और व्यंजन पहचानता है।",
    languages: ["hi", "en"],
    suggestedAge: "3-6",
    developmentAreas: ["language-literacy-numeracy", "physical-motor"],
    observationCriteriaEn: "Distinguishes target swar/vyanjan visually and orally with Hindi prompts.",
    observationCriteriaHi: "हिंदी अक्षर और उससे शुरू होने वाले चित्र को सही मिलाता है।",
    quarterFocus: "Q2",
  },
  "vocabulary": {
    themeId: "vocabulary",
    learningObjectiveEn: "Expand everyday bilingual naming vocabulary across home, food, transport, and nature.",
    learningObjectiveHi: "घर, भोजन, यातायात और प्रकृति के शब्दों का द्विभाषी शब्द-भंडार बढ़ाना।",
    curricularGoal: "CG-9",
    competencyCode: "C-9.5",
    additionalCompetencies: ["C-11.2"],
    activityTypes: ["Picture-to-word matching", "Listen in both languages"],
    expectedOutcomeEn: "Child explores objects in both English and Hindi and connects pictures to labels.",
    expectedOutcomeHi: "बच्चा चित्र का नाम हिंदी और अंग्रेज़ी दोनों में सुनकर पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["language-literacy-numeracy"],
    observationCriteriaEn: "Listens attentively to bilingual word pairs and selects matching picture cards.",
    observationCriteriaHi: "दोनों भाषाओं में शब्द सुनकर सही चित्र चुनता है।",
    quarterFocus: "All Quarters",
  },
  "listening-speaking": {
    themeId: "listening-speaking",
    learningObjectiveEn: "Follow calm 1-step and 2-step oral instructions and discriminate real-world sounds.",
    learningObjectiveHi: "शांत मौखिक निर्देशों का पालन करना और विभिन्न ध्वनियों में अंतर पहचानना।",
    curricularGoal: "CG-9",
    competencyCode: "C-9.3",
    additionalCompetencies: ["C-2.3"],
    activityTypes: ["Listen and identify", "Picture-to-sound matching"],
    expectedOutcomeEn: "Child listens attentively to voice instructions and identifies sound sources.",
    expectedOutcomeHi: "बच्चा निर्देश सुनकर सही कार्य या ध्वनि स्रोत चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["language-literacy-numeracy", "physical-motor"],
    observationCriteriaEn: "Responds to multi-word oral cues without needing visual-only guessing.",
    observationCriteriaHi: "मौखिक निर्देश सुनकर पहला व दूसरा चरण सही समझता है।",
    quarterFocus: "Q1",
  },
  "picture-recognition": {
    themeId: "picture-recognition",
    learningObjectiveEn: "Spot details, shadows, missing pieces, and differences across high-contrast visuals.",
    learningObjectiveHi: "चित्रों में बारीकियां, परछाईं, अधूरा हिस्सा और छोटे अंतर पहचानना।",
    curricularGoal: "CG-2",
    competencyCode: "C-2.2",
    additionalCompetencies: ["C-7.1"],
    activityTypes: ["Find the correct object", "Shadow matching", "Spot difference"],
    expectedOutcomeEn: "Child scans options systematically and identifies matching pictures or outlines.",
    expectedOutcomeHi: "बच्चा चित्रों को ध्यान से देखकर सही परछाईं या अंतर खोजता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-5",
    developmentAreas: ["physical-motor", "cognitive-intellectual"],
    observationCriteriaEn: "Recognises silhouettes and missing attributes quickly.",
    observationCriteriaHi: "समान आकृति और गायब हिस्से की सही पहचान करता है।",
    quarterFocus: "Q1",
  },
  "matching-sorting": {
    themeId: "matching-sorting",
    learningObjectiveEn: "Classify objects into meaningful groups by attribute, habitat, size, and category.",
    learningObjectiveHi: "वस्तुओं को गुण, उपयोग, आकार और श्रेणी के आधार पर मिलाना व छाँटना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.1",
    additionalCompetencies: ["C-7.1"],
    activityTypes: ["Drag-and-drop sorting", "Image-to-image matching"],
    expectedOutcomeEn: "Child sorts mixed collections cleanly into labelled categories.",
    expectedOutcomeHi: "बच्चा मिश्रित वस्तुओं को दो-तीन समूहों में सही छाँटता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["cognitive-intellectual"],
    observationCriteriaEn: "Justifies sorting rule visually by grouping matching items consistently.",
    observationCriteriaHi: "वस्तुओं को सही समूह में रखता/रखती है।",
    quarterFocus: "All Quarters",
  },
  "patterns-sequencing": {
    themeId: "patterns-sequencing",
    learningObjectiveEn: "Identify, extend, and invent repeating patterns (AB, AAB, ABC) and size/routine sequences.",
    learningObjectiveHi: "दोहराए जाने वाले पैटर्न (AB, AAB, ABC) और आकार/घटनाओं का क्रम पूरा करना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.2",
    additionalCompetencies: ["C-8.4", "C-8.13"],
    activityTypes: ["Pattern building", "Sequence order", "Mirror symmetry"],
    expectedOutcomeEn: "Child predicts the missing bead/tile and builds own repeating pattern in Challenge mode.",
    expectedOutcomeHi: "बच्चा माला व रंगोली पैटर्न का अगला क्रम सही चुनता और बनाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "cultural-artistic"],
    observationCriteriaEn: "Extends alternating and 3-element patterns accurately.",
    observationCriteriaHi: "पैटर्न की इकाई समझकर आगे की कड़ी सही जोड़ता है।",
    quarterFocus: "Q2",
  },
  "spatial-concepts": {
    themeId: "spatial-concepts",
    learningObjectiveEn: "Understand basic spatial positions: In / Out, On / Under, Near / Far, Up / Down, Front / Behind.",
    learningObjectiveHi: "बुनियादी स्थानिक अवधारणाएँ: अंदर-बाहर, ऊपर-नीचे, पास-दूर, आगे-पीछे समझना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.12",
    additionalCompetencies: ["C-8.9"],
    activityTypes: ["Position placement", "Tap-select", "Path guide"],
    expectedOutcomeEn: "Child places or picks objects according to spatial relation prompts.",
    expectedOutcomeHi: "बच्चा ‘टोकरी के अंदर’, ‘मेज़ के नीचे’, ‘पेड़ के पास’ जैसे निर्देश समझता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Differentiates inside/outside and above/below across scenes reliably.",
    observationCriteriaHi: "स्थानिक शब्दों के अनुसार सही स्थान चुनता है।",
    quarterFocus: "Q2",
  },

  // Section D — Social and Emotional Learning
  "emotions": {
    themeId: "emotions",
    learningObjectiveEn: "Recognise happy, calm, sad, surprised, worried, and angry faces gently.",
    learningObjectiveHi: "खुशी, शांति, उदासी, आश्चर्य और क्रोध जैसी भावनाओं को चेहरे के भावों से पहचानना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.2",
    additionalCompetencies: ["C-4.7"],
    activityTypes: ["Emotion recognition", "Tap-select", "Mirror face match"],
    expectedOutcomeEn: "Child identifies basic feelings and matches gentle comforting actions.",
    expectedOutcomeHi: "बच्चा चेहरे के भाव देखकर भावना का सही नाम चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical"],
    observationCriteriaEn: "Distinguishes emotional expressions calmly without judgement.",
    observationCriteriaHi: "विभिन्न भावों को पहचानकर सहानुभूतिपूर्ण प्रतिक्रिया देता है।",
    quarterFocus: "Q1",
  },
  "empathy-feelings": {
    themeId: "empathy-feelings",
    learningObjectiveEn: "Notice how a friend or animal might feel and choose helpful comforting actions.",
    learningObjectiveHi: "दूसरों की भावनाओं को महसूस करना और मददगार व्यवहार चुनना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.7",
    additionalCompetencies: ["C-4.2", "C-4.6"],
    activityTypes: ["Scenario-based choice", "Interactive storytelling"],
    expectedOutcomeEn: "Child selects empathetic responses (listening, helping a fallen friend, soothing).",
    expectedOutcomeHi: "बच्चा किसी साथी के उदास होने पर मदद का विकल्प चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical"],
    observationCriteriaEn: "Chooses caring responses consistently across everyday vignettes.",
    observationCriteriaHi: "संवेदनशील कहानियों में सहयोगी विकल्प चुनता है।",
    quarterFocus: "Q2",
  },
  "friendship-sharing": {
    themeId: "friendship-sharing",
    learningObjectiveEn: "Practise equal sharing (halves/shares) and welcoming classmates with kindness.",
    learningObjectiveHi: "बराबर बाँटना, खिलौने साझा करना और नए मित्र का स्वागत करना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.4",
    additionalCompetencies: ["C-8.7"],
    activityTypes: ["Fair share activity", "Scenario choice"],
    expectedOutcomeEn: "Child divides snacks/toys fairly and chooses sharing actions.",
    expectedOutcomeHi: "बच्चा वस्तुओं को दोस्तों के बीच बराबर बाँटता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Demonstrates equal sharing and cooperative choices during play.",
    observationCriteriaHi: "समान बँटवारे और साझेदारी की समझ दिखाता है।",
    quarterFocus: "Q2",
  },
  "cooperation-turns": {
    themeId: "cooperation-turns",
    learningObjectiveEn: "Wait calmly for a turn, tidy up together, and celebrate team efforts.",
    learningObjectiveHi: "अपनी बारी का धैर्य से इंतज़ार करना और मिलकर काम पूरा करना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.4",
    additionalCompetencies: ["C-5.1", "C-13.2"],
    activityTypes: ["Classroom turn-taking game", "Sequence steps"],
    expectedOutcomeEn: "Child identifies fair turn order in swing, slide, and classroom circle games.",
    expectedOutcomeHi: "बच्चा बारी-बारी खेलने के सही क्रम को चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical"],
    observationCriteriaEn: "Applies wait-your-turn and help-together choices smoothly.",
    observationCriteriaHi: "समूह खेल के नियमों और बारी का सम्मान करता है।",
    quarterFocus: "Q2",
  },
  "kindness-respect": {
    themeId: "kindness-respect",
    learningObjectiveEn: "Greet elders politely, appreciate cultural festivals together, and treat all living things kindly.",
    learningObjectiveHi: "बड़ों का सम्मान, त्योहारों में सबके प्रति आदर और जीवों के प्रति दया।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.6",
    additionalCompetencies: ["C-12.3"],
    activityTypes: ["Festival greeting match", "Polite response scenario"],
    expectedOutcomeEn: "Child uses polite words (Namaste, Thank you, Sorry, Please) and values festival traditions.",
    expectedOutcomeHi: "बच्चा नमस्ते, धन्यवाद और विनम्र व्यवहार के अवसर पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cultural-artistic"],
    observationCriteriaEn: "Selects respectful cultural greetings and kind acts warmly.",
    observationCriteriaHi: "सभी पर्वों व सहायकों के प्रति आदर दिखाता है।",
    quarterFocus: "All Quarters",
  },
  "self-confidence": {
    themeId: "self-confidence",
    learningObjectiveEn: "Encourage 'I can try again!' growth mindset through gentle, non-punitive puzzles.",
    learningObjectiveHi: "‘मैं फिर प्रयास कर सकता/सकती हूँ’ की सकारात्मक सोच और आत्मविश्वास बढ़ाना।",
    curricularGoal: "CG-13",
    competencyCode: "C-13.1",
    additionalCompetencies: ["C-4.1", "C-4.2"],
    activityTypes: ["Gentle encouragement story", "Dress-up / creative build"],
    expectedOutcomeEn: "Child persists calmly after a gentle retry prompt without frustration.",
    expectedOutcomeHi: "बच्चा दोबारा प्रयास करते समय शांत और उत्साही रहता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "cognitive-intellectual"],
    observationCriteriaEn: "Uses hints positively and completes multi-step activities with pride.",
    observationCriteriaHi: "सहायता संकेत लेकर भी गतिविधि खुशी से पूरी करता है।",
    quarterFocus: "All Quarters",
  },
  "everyday-feelings": {
    themeId: "everyday-feelings",
    learningObjectiveEn: "Link everyday preschool moments (first day at school, dropped toy, rainy puddle, shared snack) to feelings.",
    learningObjectiveHi: "दैनिक घटनाओं (स्कूल का पहला दिन, खिलौना गिरना, बारिश, साथ खाना) में छिपी भावनाओं को समझना।",
    curricularGoal: "CG-4",
    competencyCode: "C-4.7",
    additionalCompetencies: ["C-4.2"],
    activityTypes: ["Scenario choice", "Emotion story cards"],
    expectedOutcomeEn: "Child connects situational pictures to likely emotions and kind solutions.",
    expectedOutcomeHi: "बच्चा परिस्थिति के अनुसार सही भावना व हल चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["socio-emotional-ethical", "language-literacy-numeracy"],
    observationCriteriaEn: "Explains or chooses realistic feelings for daily scenarios.",
    observationCriteriaHi: "रोज़मर्रा की घटनाओं के सही भाव पहचानता है।",
    quarterFocus: "Q3",
  },

  // Section E — Life Skills and Everyday Learning
  "daily-routine": {
    themeId: "daily-routine",
    learningObjectiveEn: "Sequence morning-to-night daily habits in healthy order.",
    learningObjectiveHi: "सुबह उठने से रात को सोने तक की स्वस्थ दिनचर्या को सही क्रम में लगाना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.4",
    additionalCompetencies: ["C-1.2", "C-8.10"],
    activityTypes: ["Sequence steps of a routine"],
    expectedOutcomeEn: "Child puts wake-up, brushing, bath, school, play, and sleep steps in logical order.",
    expectedOutcomeHi: "बच्चा दिनचर्या के चित्रों को सही समय-क्रम में सजाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "physical-motor"],
    observationCriteriaEn: "Orders 3–5 routine steps accurately across morning and night scenes.",
    observationCriteriaHi: "दैनिक कार्यों का सही क्रम पहचानता है।",
    quarterFocus: "Q1",
  },
  "good-habits-hygiene": {
    themeId: "good-habits-hygiene",
    learningObjectiveEn: "Practise handwashing steps, turning off taps, using dustbins, and covering sneezes.",
    learningObjectiveHi: "हाथ धोने के चरण, नल बंद करना, कूड़ेदान का उपयोग और स्वच्छता की आदतें अपनाना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.2",
    additionalCompetencies: ["C-1.3", "C-7.2"],
    activityTypes: ["Sequence routine", "Interactive hygiene choice", "Tap-select"],
    expectedOutcomeEn: "Child orders the 5 steps of handwashing and spots water-saving choices.",
    expectedOutcomeHi: "बच्चा हाथ धोने का सही तरीका और पानी बचाने की आदत समझता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["physical-motor"],
    observationCriteriaEn: "Identifies soap, rinse, towel, dustbin, and tap-off actions consistently.",
    observationCriteriaHi: "स्वच्छता और जल-बचत से जुड़े सही विकल्प चुनता है।",
    quarterFocus: "All Quarters",
  },
  "healthy-eating": {
    themeId: "healthy-eating",
    learningObjectiveEn: "Build habits of eating seasonal fruits, drinking clean water, chewing calmly, and not wasting food.",
    learningObjectiveHi: "ताज़े फल खाने, स्वच्छ पानी पीने, चबाकर खाने और खाना न बर्बाद करने की आदत।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.1",
    additionalCompetencies: ["C-5.1"],
    activityTypes: ["Meal sorting", "Food source match"],
    expectedOutcomeEn: "Child picks balanced lunchbox foods and connects foods to farm sources.",
    expectedOutcomeHi: "बच्चा टिफ़िन के लिए पौष्टिक भोजन और जल चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "socio-emotional-ethical"],
    observationCriteriaEn: "Shows preference for fruits, vegetables, and dairy without shaming treats.",
    observationCriteriaHi: "पौष्टिक भोजन का महत्व समझकर सही चुनाव करता है।",
    quarterFocus: "Q2",
  },
  "personal-safety": {
    themeId: "personal-safety",
    learningObjectiveEn: "Practise zebra crossing safety, adult hand-holding, sharp-object care, and asking trusted adults for help.",
    learningObjectiveHi: "ज़ेबरा क्रॉसिंग, बड़ों का हाथ पकड़कर चलना, सुरक्षित उपकरण व मदद माँगना सीखना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.5",
    additionalCompetencies: ["C-1.4", "C-1.6"],
    activityTypes: ["Path guide safety walk", "Scenario choice"],
    expectedOutcomeEn: "Child chooses safe footpath/signal steps and avoids touching hot/sharp hazards.",
    expectedOutcomeHi: "बच्चा सड़क पार करते समय हरी बत्ती और सुरक्षित विकल्प चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "socio-emotional-ethical"],
    observationCriteriaEn: "Selects safe road-crossing and home-safety choices consistently.",
    observationCriteriaHi: "खतरनाक वस्तुओं से दूर रहने का सही निर्णय लेता है।",
    quarterFocus: "All Quarters",
  },
  "transport": {
    themeId: "transport",
    learningObjectiveEn: "Classify land, water, and air vehicles (bus, auto-rickshaw, train, boat, airplane) and recognise sounds.",
    learningObjectiveHi: "सड़क, पानी और हवा में चलने वाले वाहनों (बस, ऑटो, रेलगाड़ी, नाव, हवाई जहाज़) की पहचान।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.1",
    additionalCompetencies: ["C-2.3", "C-13.3"],
    activityTypes: ["Vehicle sorting", "Picture-to-sound match", "Travel route"],
    expectedOutcomeEn: "Child sorts vehicles to road, track, water, or sky and matches familiar sounds.",
    expectedOutcomeHi: "बच्चा वाहनों को सड़क, पटरी, पानी या आकाश से मिलाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Identifies Indian transport (bus, auto, train, boat, bicycle) accurately.",
    observationCriteriaHi: "वाहन की आवाज़ व मार्ग की सही पहचान करता है।",
    quarterFocus: "Q2",
  },
  "my-surroundings": {
    themeId: "my-surroundings",
    learningObjectiveEn: "Observe our classroom, garden, street, market, and care for clean shared spaces.",
    learningObjectiveHi: "स्कूल, बगीचा, गली और बाज़ार जैसे परिवेश को जानना व स्वच्छ रखना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.3",
    additionalCompetencies: ["C-6.1"],
    activityTypes: ["Find the object", "Reuse/recycle sort", "Travel exploration"],
    expectedOutcomeEn: "Child sorts recyclables and connects everyday surroundings with respectful care.",
    expectedOutcomeHi: "बच्चा कचरा अलग करने व आसपास को साफ रखने की समझ दिखाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "socio-emotional-ethical"],
    observationCriteriaEn: "Identifies bins, trees, benches, and neighbourhood care reliably.",
    observationCriteriaHi: "स्वच्छ परिवेश से जुड़े सही विकल्प चुनता है।",
    quarterFocus: "Q2",
  },
  "everyday-objects": {
    themeId: "everyday-objects",
    learningObjectiveEn: "Recognise uses of common objects, pair go-together items (lock-key, brush-paste, cup-saucer), and spot shadows.",
    learningObjectiveHi: "दैनिक वस्तुओं के उपयोग, जोड़ियाँ (ताला-चाबी, ब्रश-पेस्ट, कप-प्लेट) और परछाईं पहचानना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.1",
    additionalCompetencies: ["C-2.2", "C-8.13"],
    activityTypes: ["Drag-match", "Object classification", "Picture-to-word matching"],
    expectedOutcomeEn: "Child pairs related objects logically and explains what goes together.",
    expectedOutcomeHi: "बच्चा साथ उपयोग होने वाली वस्तुओं के सही जोड़े बनाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-5",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Matches 4–6 familiar object pairs easily.",
    observationCriteriaHi: "दैनिक वस्तुओं के उपयोग समझकर जोड़ी मिलाता है।",
    quarterFocus: "Q1",
  },
  "fireless-cooking": {
    themeId: "fireless-cooking",
    learningObjectiveEn: "Sequence safe no-fire classroom snacks (sprout chaat, fruit salad, nimbu paani, sandwich) and notice tastes.",
    learningObjectiveHi: "बिना आग के सुरक्षित व्यंजन (फल सलाद, नींबू पानी, सैंडविच) बनाने का क्रम व स्वाद जानना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.1",
    additionalCompetencies: ["C-2.4", "C-8.4"],
    activityTypes: ["Sequence routine", "Taste/ingredient selection"],
    expectedOutcomeEn: "Child sequences wash-chop/peel-mix-serve steps safely and washes hands first.",
    expectedOutcomeHi: "बच्चा बिना गैस के व्यंजन बनाने के सुरक्षित चरण क्रम में लगाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "cognitive-intellectual"],
    observationCriteriaEn: "Places 'wash hands/fruit first' and mixing steps in sensible order.",
    observationCriteriaHi: "फल धोने से परोसने तक का सही क्रम चुनता है।",
    quarterFocus: "Q3",
  },
  "independence-selfcare": {
    themeId: "independence-selfcare",
    learningObjectiveEn: "Practise packing one's school bag, dressing for weather, drinking water, and zipping/buttoning.",
    learningObjectiveHi: "अपना बस्ता पैक करना, मौसम के अनुसार कपड़े पहनना और आत्मनिर्भर आदतें अपनाना।",
    curricularGoal: "CG-1",
    competencyCode: "C-1.2",
    additionalCompetencies: ["C-5.1"],
    activityTypes: ["Dress-up conveyor", "Suitcase/bag pack"],
    expectedOutcomeEn: "Child selects appropriate clothes/items independently for daily goals.",
    expectedOutcomeHi: "बच्चा अवसर व मौसम देखकर आवश्यक सामान स्वयं चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["physical-motor", "socio-emotional-ethical"],
    observationCriteriaEn: "Completes bag-packing and dressing tasks independently.",
    observationCriteriaHi: "दैनिक आत्म-देखभाल के कदम सही चुनता है।",
    quarterFocus: "All Quarters",
  },

  // Section F — Exploration and Creative Development
  "science-experiments": {
    themeId: "science-experiments",
    learningObjectiveEn: "Make simple predictions about magnets, sinking vs floating, heavy vs light, and shadow/light.",
    learningObjectiveHi: "चुंबक, डूबने-तैरने, भारी-हल्का और प्रकाश-छाया के सरल प्रयोगों का अनुमान लगाना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.2",
    additionalCompetencies: ["C-7.3"],
    activityTypes: ["Magnet lab", "Scale physics", "Sink or float prediction"],
    expectedOutcomeEn: "Child predicts whether objects sink/float or attract to a magnet and observes results.",
    expectedOutcomeHi: "बच्चा प्रयोग से पहले अनुमान लगाता है और परिणाम देखकर सीखता है।",
    languages: ["en", "hi"],
    suggestedAge: "4-6",
    developmentAreas: ["cognitive-intellectual"],
    observationCriteriaEn: "Tests hypotheses joyfully and explains what floated or stuck to the magnet.",
    observationCriteriaHi: "प्रयोग में जिज्ञासा दिखाकर सही वर्गीकरण करता है।",
    quarterFocus: "Q3",
  },
  "brain-development": {
    themeId: "brain-development",
    learningObjectiveEn: "Strengthen working memory, visual scanning, symmetry, and logical sequencing.",
    learningObjectiveHi: "कार्यशील स्मृति, एकाग्रता, सममिति और तार्किक सोच को मज़बूत करना।",
    curricularGoal: "CG-13",
    competencyCode: "C-13.2",
    additionalCompetencies: ["C-8.13", "C-2.2"],
    activityTypes: ["Memory cards", "Mirror symmetry", "Path maze"],
    expectedOutcomeEn: "Child recalls hidden card positions and matches visual patterns systematically.",
    expectedOutcomeHi: "बच्चा कार्डों की जगह याद रखकर जोड़ी व सममिति पूरा करता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual"],
    observationCriteriaEn: "Uses calm recall strategies rather than random rapid tapping.",
    observationCriteriaHi: "सोच-समझकर कार्ड पलटता और मिलान करता है।",
    quarterFocus: "All Quarters",
  },
  "observation-discovery": {
    themeId: "observation-discovery",
    learningObjectiveEn: "Notice subtle visual clues, animal footprints, textures, and missing parts in nature.",
    learningObjectiveHi: "प्रकृति और चित्रों में छोटे-छोटे संकेत, पैरों के निशान और अधूरे हिस्से खोजना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.1",
    additionalCompetencies: ["C-2.2", "C-13.3"],
    activityTypes: ["Spot the clue", "Inset / silhouette match"],
    expectedOutcomeEn: "Child examines illustrations closely to detect missing pieces or subtle matches.",
    expectedOutcomeHi: "बच्चा ध्यान से देखकर सही मिलान या अंतर खोजता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "physical-motor"],
    observationCriteriaEn: "Demonstrates careful visual observation across detailed scenes.",
    observationCriteriaHi: "चित्र का सूक्ष्म निरीक्षण कर सही उत्तर चुनता है।",
    quarterFocus: "Q2",
  },
  "cause-and-effect": {
    themeId: "cause-and-effect",
    learningObjectiveEn: "Discover everyday cause-and-effect: watering a seed, mixing colours, heavy tilting a balance, turning off a tap.",
    learningObjectiveHi: "दैनिक कारण-प्रभाव समझना: बीज को पानी देना, रंग मिलाना, तराज़ू झुकना, नल बंद करना।",
    curricularGoal: "CG-7",
    competencyCode: "C-7.2",
    additionalCompetencies: ["C-13.3"],
    activityTypes: ["Scientific prediction & discovery", "Scale / grow / colour mixing"],
    expectedOutcomeEn: "Child connects actions (adding sun/water, mixing yellow+blue, placing heavier weight) to outcomes.",
    expectedOutcomeHi: "बच्चा क्रिया और उसके परिणाम का सही संबंध पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual"],
    observationCriteriaEn: "Anticipates results of simple cause-and-effect prompts accurately.",
    observationCriteriaHi: "‘अगर ऐसा करें तो क्या होगा?’ प्रश्न का सही अनुमान लगाता है।",
    quarterFocus: "Q3",
  },
  "puzzles-logic": {
    themeId: "puzzles-logic",
    learningObjectiveEn: "Solve picture puzzles, jigsaw piece fits, mirror halves, and path mazes cleanly.",
    learningObjectiveHi: "चित्र पहेलियाँ, जिगसॉ टुकड़े, दर्पण सममिति और रास्ता खोजने वाली पहेलियाँ हल करना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.13",
    additionalCompetencies: ["C-13.1"],
    activityTypes: ["Jigsaw puzzles", "Picture puzzles", "Path guide"],
    expectedOutcomeEn: "Child rotates/places puzzle parts into silhouettes and navigates paths smoothly.",
    expectedOutcomeHi: "बच्चा टुकड़ों को सही खाँचे में बैठाकर पहेली पूरी करता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "physical-motor"],
    observationCriteriaEn: "Persists calmly until multi-piece puzzles click into place.",
    observationCriteriaHi: "पहेली के सभी टुकड़े धैर्यपूर्वक सही जोड़ता है।",
    quarterFocus: "All Quarters",
  },
  "art-colouring": {
    themeId: "art-colouring",
    learningObjectiveEn: "Colour pictures neatly, explore primary-to-secondary colour mixing, and paint freely.",
    learningObjectiveHi: "चित्रों में सुंदर रंग भरना, प्राथमिक रंगों को मिलाना और स्वतंत्र चित्रकारी करना।",
    curricularGoal: "CG-12",
    competencyCode: "C-12.1",
    additionalCompetencies: ["C-2.1", "C-3.3"],
    activityTypes: ["Colouring & painting", "Creative drawing & free exploration"],
    expectedOutcomeEn: "Child experiments joyously with palette fills, mixing, and free-draw expression.",
    expectedOutcomeHi: "बच्चा रंगों के मेल और चित्र सजाने में रचनात्मकता दिखाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["cultural-artistic", "physical-motor"],
    observationCriteriaEn: "Explores multiple colours and finishes open-ended art pieces with joy.",
    observationCriteriaHi: "विभिन्न रंगों के साथ प्रसन्नतापूर्वक चित्र पूरा करता है।",
    quarterFocus: "All Quarters",
  },
  "music-rhythm": {
    themeId: "music-rhythm",
    learningObjectiveEn: "Keep steady beat, listen to folk instruments (tabla, khanjari, manjira, flute), and repeat rhythmic patterns.",
    learningObjectiveHi: "ताल-लय का आनंद लेना, भारतीय वाद्ययंत्र (तबला, खंजरी, मंजीरा, बाँसुरी) पहचानना और लय दोहराना।",
    curricularGoal: "CG-12",
    competencyCode: "C-12.2",
    additionalCompetencies: ["C-2.3"],
    activityTypes: ["Rhythm & sound recognition", "Free music play"],
    expectedOutcomeEn: "Child claps/taps along to beats and distinguishes loud/soft and instrument timbres.",
    expectedOutcomeHi: "बच्चा लय के साथ ताल मिलाता है और वाद्य की ध्वनि पहचानता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["cultural-artistic", "physical-motor"],
    observationCriteriaEn: "Follows visual + audio beat cues with steady rhythm.",
    observationCriteriaHi: "संकेत देखकर ताल पर सही टैप करता है।",
    quarterFocus: "All Quarters",
  },
  "stories-rhymes": {
    themeId: "stories-rhymes",
    learningObjectiveEn: "Enjoy illustrated bilingual stories, sequence beginning-middle-end, and sing action rhymes.",
    learningObjectiveHi: "सचित्र हिंदी-अंग्रेज़ी कहानियाँ सुनना, क्रम समझना और बालगीत गुनगुनाना।",
    curricularGoal: "CG-9",
    competencyCode: "C-9.1",
    additionalCompetencies: ["C-8.4", "C-10.5"],
    activityTypes: ["Interactive storytelling", "Story sequencing", "Action rhyme"],
    expectedOutcomeEn: "Child tracks word highlights, recalls story order, and answers gentle comprehension prompts.",
    expectedOutcomeHi: "बच्चा कहानी सुनकर घटनाओं को सही क्रम में लगाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["language-literacy-numeracy", "cultural-artistic"],
    observationCriteriaEn: "Recalls key characters and story sequence after listening.",
    observationCriteriaHi: "कहानी की मुख्य घटनाएँ और पात्र सही पहचानता है।",
    quarterFocus: "All Quarters",
  },
  "poetry-concepts": {
    themeId: "poetry-concepts",
    learningObjectiveEn: "Notice rhyming words (tukbandi) and rhythm in cheerful English & Hindi poems.",
    learningObjectiveHi: "बाल कविताओं में तुकबंदी (एक जैसी अंतिम ध्वनि) और लय का आनंद लेना।",
    curricularGoal: "CG-10",
    competencyCode: "C-10.1",
    additionalCompetencies: ["C-9.1", "C-12.2"],
    activityTypes: ["Rhyme-word match", "Highlighted poetry sing-along"],
    expectedOutcomeEn: "Child identifies words that rhyme (cat–hat, तारा–प्यारा) and completes poetic lines.",
    expectedOutcomeHi: "बच्चा तुकांत शब्दों को सुनकर सही जोड़ी चुनता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["language-literacy-numeracy", "cultural-artistic"],
    observationCriteriaEn: "Matches spoken/pictured rhyming word pairs reliably.",
    observationCriteriaHi: "समान लय वाले तुकांत शब्द सही चुनता है।",
    quarterFocus: "Q3",
  },
  "drawing-expression": {
    themeId: "drawing-expression",
    learningObjectiveEn: "Express ideas freely through scribbling, curved strokes, stickers, and imaginative box-building.",
    learningObjectiveHi: "रेखाओं, स्टिकर और कल्पनाशील चित्रों द्वारा स्वतंत्र रचनात्मक अभिव्यक्ति करना।",
    curricularGoal: "CG-12",
    competencyCode: "C-12.1",
    additionalCompetencies: ["C-10.8", "C-3.3"],
    activityTypes: ["Creative drawing", "Open-ended scene studio"],
    expectedOutcomeEn: "Child explores free drawing, sticker placement, and creative transformations with zero judgement.",
    expectedOutcomeHi: "बच्चा बिना किसी डर के कल्पनाशील आकृतियाँ और चित्र बनाता है।",
    languages: ["en", "hi"],
    suggestedAge: "2-6",
    developmentAreas: ["cultural-artistic", "physical-motor"],
    observationCriteriaEn: "Draws or arranges stickers expressively and describes their creation.",
    observationCriteriaHi: "अपनी रचना को उत्साह से सजाता व दिखाता है।",
    quarterFocus: "All Quarters",
  },
  "building-construction": {
    themeId: "building-construction",
    learningObjectiveEn: "Assemble shapes, blocks, pyramids, and patterns to construct rockets, houses, and bridges.",
    learningObjectiveHi: "आकृतियों और ब्लॉक्स से पिरामिड, घर, रॉकेट और पैटर्न का निर्माण करना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.8",
    additionalCompetencies: ["C-8.13", "C-12.1"],
    activityTypes: ["Shape construction", "Pyramid stacking", "Pattern assembly"],
    expectedOutcomeEn: "Child combines geometric parts from base to top to construct whole structures.",
    expectedOutcomeHi: "बच्चा छोटे-बड़े टुकड़ों को सही स्थान पर रखकर मजबूत आकृति बनाता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cognitive-intellectual", "cultural-artistic"],
    observationCriteriaEn: "Builds balanced pyramids and shape scenes neatly.",
    observationCriteriaHi: "आधार से शीर्ष तक सही आकार जोड़कर निर्माण पूरा करता है।",
    quarterFocus: "Q2",
  },
  "me-and-senses": {
    themeId: "me-and-senses",
    learningObjectiveEn: "Use sight, hearing, smell, taste, and touch purposefully to observe everyday objects.",
    learningObjectiveHi: "देखने, सुनने, सूँघने, चखने और छूने की पाँच इंद्रियों से वस्तुओं की पहचान करना।",
    curricularGoal: "CG-2",
    competencyCode: "C-2.6",
    additionalCompetencies: ["C-2.3", "C-2.4", "C-2.5"],
    activityTypes: ["Audio guessing", "Sensory exploration", "Picture sorting"],
    expectedOutcomeEn: "Child connects body sense organs to the correct sensory experience.",
    expectedOutcomeHi: "बच्चा पाँचों इंद्रियों को संबंधित ध्वनि, स्वाद, स्पर्श व चित्र से जोड़ता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["physical-motor", "cognitive-intellectual"],
    observationCriteriaEn: "Names which sense organ helps notice a smell, sound, or texture.",
    observationCriteriaHi: "सही इंद्री का नाम और उसका कार्य सरल शब्दों में बताता है।",
    quarterFocus: "Q1",
  },
  "pre-number-concepts": {
    themeId: "pre-number-concepts",
    learningObjectiveEn: "Compare size (Big/Small, Tall/Short), quantity (More/Less), and weight (Heavy/Light) before symbols.",
    learningObjectiveHi: "प्रतीक सीखने से पहले बड़ा-छोटा, कम-ज़्यादा और भारी-हल्का की तुलना करना।",
    curricularGoal: "CG-8",
    competencyCode: "C-8.1",
    additionalCompetencies: ["C-8.5", "C-8.12"],
    activityTypes: ["Balance scale", "Visual comparison", "Size sorting"],
    expectedOutcomeEn: "Child uses accurate comparative vocabulary prior to abstract arithmetic.",
    expectedOutcomeHi: "बच्चा वस्तुओं की तुलना कर बड़ा-छोटा व भारी-हल्का सही बताता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-5",
    developmentAreas: ["cognitive-intellectual", "language-literacy-numeracy"],
    observationCriteriaEn: "Explains why one group has more or which object tips the balance down.",
    observationCriteriaHi: "बताता है कि कौन-सी वस्तु भारी या बड़ी है।",
    quarterFocus: "Q1",
  },
  "festivals": {
    themeId: "festivals",
    learningObjectiveEn: "Appreciate diverse Indian festivals, symbols, foods, and polite greetings respectfully.",
    learningObjectiveHi: "दीवाली, होली, ईद, क्रिसमस, राखी, पोंगल आदि त्योहारों व अभिवादनों का सम्मान करना।",
    curricularGoal: "CG-12",
    competencyCode: "C-12.3",
    additionalCompetencies: ["C-4.6", "C-9.1"],
    activityTypes: ["Festival match", "Story greetings", "Cultural collage"],
    expectedOutcomeEn: "Child recognises festival symbols cheerfully and greets classmates warmly.",
    expectedOutcomeHi: "बच्चा विभिन्न त्योहारों के प्रतीक व विनम्र अभिवादन खुशी से साझा करता है।",
    languages: ["en", "hi"],
    suggestedAge: "3-6",
    developmentAreas: ["cultural-artistic", "socio-emotional-ethical"],
    observationCriteriaEn: "Shows warmth and curiosity toward all community celebrations.",
    observationCriteriaHi: "सभी त्योहारों के प्रति सम्मान और उत्साह दिखाता है।",
    quarterFocus: "Q2",
  },
};

export const THEME_ALIASES_TO_CURRICULUM: Record<string, string> = {
  "Environment": "plants-trees",
  "Patterns": "patterns-sequencing",
  "Health and Hygiene": "good-habits-hygiene",
  "Language": "listening-speaking",
  "Socio-Emotional": "emotions",
  "Maths Intelligence": "numbers-counting",
  "Memory Building": "brain-development",
  "Tactile": "shapes-2d-3d",
  "Community Helpers": "community-helpers",
};

export function getCurriculumForTheme(themeId: string): ThemeCurriculumMapping {
  const normalized = THEME_ALIASES_TO_CURRICULUM[themeId] ?? themeId;
  const direct = THEME_CURRICULUM_MAPPINGS[normalized];
  if (direct) return direct;
  return THEME_CURRICULUM_MAPPINGS["myself"]!;
}

export function getCurricularGoal(code: CurricularGoalCode): CurricularGoal {
  return CURRICULAR_GOALS[code];
}

export function getCompetency(code: string): CompetencyRecord | null {
  return PRESCHOOL_COMPETENCIES[code] ?? null;
}

export type CategoryFallbackCurriculum = Record<string, string>;

const CATEGORY_TO_THEME: CategoryFallbackCurriculum = {
  numbers: "numbers-counting",
  writing: "english-letters",
  sorting: "matching-sorting",
  language: "vocabulary",
  art: "colours",
  puzzles: "brain-development",
  world: "plants-trees",
  feelings: "emotions",
  music: "music-rhythm",
};

const SLUG_KEYWORD_TO_THEME: readonly [string, string][] = [
  ["festival", "festivals"],
  ["sense", "me-and-senses"],
  ["pre-number", "pre-number-concepts"],
  ["big-medium-small", "pre-number-concepts"],
  ["heavy", "pre-number-concepts"],
  ["shape", "shapes-2d-3d"],
  ["3d", "shapes-2d-3d"],
  ["hindi", "hindi-letters"],
  ["swar", "hindi-letters"],
  ["phonics", "english-letters"],
  ["letter", "english-letters"],
  ["solar", "solar-system"],
  ["bird", "birds"],
  ["fruit", "fruits"],
  ["vegetable", "vegetables"],
  ["plate", "healthy-food"],
  ["food", "healthy-food"],
  ["fireless", "fireless-cooking"],
  ["transport", "transport"],
  ["sink", "science-experiments"],
  ["magnet", "science-experiments"],
  ["spatial", "spatial-concepts"],
  ["empathy", "empathy-feelings"],
  ["wash", "good-habits-hygiene"],
  ["tap", "good-habits-hygiene"],
  ["road", "personal-safety"],
  ["walk-to-school", "personal-safety"],
  ["shop", "early-maths"],
  ["heavy", "early-maths"],
  ["pyramid", "early-maths"],
  ["count", "numbers-counting"],
  ["number", "numbers-counting"],
  ["numbo", "numbers-counting"],
  ["poetry", "poetry-concepts"],
  ["rhyme", "stories-rhymes"],
  ["story", "stories-rhymes"],
  ["knock", "community-helpers"],
  ["season", "weather-seasons"],
  ["weather", "weather-seasons"],
  ["plant", "plants-trees"],
  ["green-thumb", "plants-trees"],
  ["shadow", "picture-recognition"],
  ["myself", "myself"],
  ["home-school", "home-rooms"],
  ["colour", "colours"],
];

export function inferCurriculumForGame(params: {
  slug: string;
  category: string;
  themes?: readonly string[] | undefined;
  curriculumThemeId?: string | undefined;
}): ThemeCurriculumMapping {
  if (params.curriculumThemeId && THEME_CURRICULUM_MAPPINGS[params.curriculumThemeId]) {
    return THEME_CURRICULUM_MAPPINGS[params.curriculumThemeId]!;
  }
  const lowerSlug = params.slug.toLowerCase();
  for (const [kw, themeId] of SLUG_KEYWORD_TO_THEME) {
    if (lowerSlug.includes(kw) && THEME_CURRICULUM_MAPPINGS[themeId]) {
      return THEME_CURRICULUM_MAPPINGS[themeId]!;
    }
  }
  if (params.themes) {
    for (const t of params.themes) {
      const mappedId = THEME_ALIASES_TO_CURRICULUM[t] ?? t;
      if (THEME_CURRICULUM_MAPPINGS[mappedId]) {
        return THEME_CURRICULUM_MAPPINGS[mappedId]!;
      }
    }
  }
  const fallbackTheme = CATEGORY_TO_THEME[params.category] ?? "myself";
  return getCurriculumForTheme(fallbackTheme);
}

/**
 * Quarter 1 / 2 / 3 Teacher Observation Checklist (Preschool-I pp. 13-14).
 * Non-punitive developmental indicators aligned with HPC.
 */
export const PRESCHOOL_OBSERVATION_CHECKLIST = [
  { id: "chk-hygiene", competency: "C-1.2", quarter: "Q1", en: "Identifies handwashing & daily hygiene steps comfortably", hi: "हाथ धोने और स्वच्छता के चरण सहजता से पहचानता है" },
  { id: "chk-colours", competency: "C-2.1", quarter: "Q1", en: "Names and groups familiar primary & secondary colours", hi: "प्रमुख रंगों के नाम बताकर उन्हें समूह में रखता है" },
  { id: "chk-count", competency: "C-8.3", quarter: "Q1", en: "Counts 1–5 concrete items accurately with 1-to-1 touch", hi: "1 से 5 वस्तुओं की एक-एक करके सही गिनती करता है" },
  { id: "chk-shapes", competency: "C-8.8", quarter: "Q2", en: "Matches basic 2D shapes & explores 3D objects in surroundings", hi: "2D व 3D आकृतियों को आसपास की वस्तुओं से मिलाता है" },
  { id: "chk-swar", competency: "C-10.1", quarter: "Q2", en: "Recognises initial Hindi Swar sounds & picture words", hi: "हिंदी स्वरों की ध्वनि और चित्र पहचानता है" },
  { id: "chk-phonics", competency: "C-11.1", quarter: "Q2", en: "Matches English letters to spoken phonics cues", hi: "अंग्रेज़ी अक्षरों को उनकी ध्वनि से मिलाता है" },
  { id: "chk-empathy", competency: "C-4.7", quarter: "Q3", en: "Notices feelings in stories and selects kind responses", hi: "कहानी की भावना समझकर दयालु विकल्प चुनता है" },
  { id: "chk-science", competency: "C-7.2", quarter: "Q3", en: "Makes predictions in simple plant, water, and magnet discovery", hi: "पौधे, पानी व चुंबक के सरल प्रयोगों का अनुमान लगाता है" },
] as const;

export type EvidenceStatus =
  | "demonstrated-consistently"
  | "skills-practised"
  | "needs-more-opportunities";

export type EvidenceSkillItem = {
  competencyCode: string;
  goalCode: CurricularGoalCode;
  labelEn: string;
  labelHi: string;
  sessionsCount: number;
  completedCount: number;
  observationsCount: number;
  positiveObservationsCount: number;
  averageAccuracy: number;
  status: EvidenceStatus;
};

export type ChildEvidenceSummary = {
  demonstrated: EvidenceSkillItem[];
  practised: EvidenceSkillItem[];
  moreOpportunities: EvidenceSkillItem[];
  totalSessions: number;
  totalObservations: number;
};

/**
 * Supportive multi-evidence child assessment calculator (Phase 11 rule):
 * Never marks a child competent from a single game or score alone!
 * Requires >= 2 completed sessions OR >= 1 session + >= 1 teacher observation with positive progress (>=75% accuracy).
 * Never uses negative/punitive labels.
 */
export function computeChildCurriculumProgress(input: {
  sessions: readonly {
    gameCategory: string;
    gameSlug?: string | undefined;
    themes?: readonly string[] | undefined;
    completed: boolean;
    accuracyPct: number;
    hintsUsed: number;
  }[];
  observations: readonly {
    domain: string;
    competencyCode?: string | undefined;
    rating?: "emerging" | "developing" | "consistent" | undefined;
    note?: string | undefined;
  }[];
}): ChildEvidenceSummary {
  const buckets = new Map<
    string,
    {
      competencyCode: string;
      sessionsCount: number;
      completedCount: number;
      accuracySum: number;
      observationsCount: number;
      positiveObsCount: number;
    }
  >();

  for (const s of input.sessions) {
    const mapping = inferCurriculumForGame({
      slug: s.gameSlug ?? "",
      category: s.gameCategory,
      themes: s.themes,
    });
    const code = mapping.competencyCode;
    const prev = buckets.get(code) ?? {
      competencyCode: code,
      sessionsCount: 0,
      completedCount: 0,
      accuracySum: 0,
      observationsCount: 0,
      positiveObsCount: 0,
    };
    prev.sessionsCount += 1;
    if (s.completed) prev.completedCount += 1;
    prev.accuracySum += s.accuracyPct;
    buckets.set(code, prev);
  }

  for (const obs of input.observations) {
    const fallbackCode =
      obs.competencyCode ??
      (obs.domain === "physical"
        ? "C-1.2"
        : obs.domain === "social-emotional"
          ? "C-4.7"
          : obs.domain === "language"
            ? "C-10.1"
            : obs.domain === "creative"
              ? "C-12.1"
              : "C-8.3");
    const prev = buckets.get(fallbackCode) ?? {
      competencyCode: fallbackCode,
      sessionsCount: 0,
      completedCount: 0,
      accuracySum: 0,
      observationsCount: 0,
      positiveObsCount: 0,
    };
    prev.observationsCount += 1;
    if (obs.rating === "consistent" || obs.rating === "developing") {
      prev.positiveObsCount += 1;
    }
    buckets.set(fallbackCode, prev);
  }

  const demonstrated: EvidenceSkillItem[] = [];
  const practised: EvidenceSkillItem[] = [];
  const moreOpportunities: EvidenceSkillItem[] = [];

  for (const b of buckets.values()) {
    const comp = PRESCHOOL_COMPETENCIES[b.competencyCode];
    const avgAcc = b.sessionsCount > 0 ? Math.round(b.accuracySum / b.sessionsCount) : 0;
    const hasRepeatedPlay = b.completedCount >= 2 && avgAcc >= 75;
    const hasPlayPlusObservation =
      b.completedCount >= 1 && b.positiveObsCount >= 1 && (avgAcc >= 70 || b.sessionsCount === 0);
    const hasTwoObservations = b.positiveObsCount >= 2;

    let status: EvidenceStatus;
    if (hasRepeatedPlay || hasPlayPlusObservation || hasTwoObservations) {
      status = "demonstrated-consistently";
    } else if (b.sessionsCount > 0 && avgAcc < 60 && b.positiveObsCount === 0) {
      status = "needs-more-opportunities";
    } else {
      status = "skills-practised";
    }

    const item: EvidenceSkillItem = {
      competencyCode: b.competencyCode,
      goalCode: comp?.goal ?? "CG-13",
      labelEn: comp?.en ?? b.competencyCode,
      labelHi: comp?.hi ?? b.competencyCode,
      sessionsCount: b.sessionsCount,
      completedCount: b.completedCount,
      observationsCount: b.observationsCount,
      positiveObservationsCount: b.positiveObsCount,
      averageAccuracy: avgAcc,
      status,
    };

    if (status === "demonstrated-consistently") demonstrated.push(item);
    else if (status === "needs-more-opportunities") moreOpportunities.push(item);
    else practised.push(item);
  }

  return {
    demonstrated,
    practised,
    moreOpportunities,
    totalSessions: input.sessions.length,
    totalObservations: input.observations.length,
  };
}
