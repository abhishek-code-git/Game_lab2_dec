import type { CurricularGoalCode } from "@/lib/curriculum-preschool-1";

export type CurriculumLevel = "Preschool-I" | "Preschool-II";
export type NipunDevelopmentalGoalCode = "HW" | "EC" | "IL";
export type CurriculumProvenance =
  | "scert-preschool-1"
  | "proposed-preschool-2"
  | "game-lab-activity";

export type InteractionMode = "teacher-led" | "touchscreen" | "both";

export type ObservationStatus =
  | "introduced"
  | "practising"
  | "demonstrated"
  | "needs_opportunities"
  | "not_observed";

export const OBSERVATION_STATUS_LABELS: Record<
  ObservationStatus,
  { en: string; hi: string; toneClass: string }
> = {
  introduced: {
    en: "Introduced",
    hi: "परिचय कराया गया",
    toneClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  practising: {
    en: "Practising",
    hi: "अभ्यास जारी",
    toneClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  demonstrated: {
    en: "Demonstrated",
    hi: "प्रदर्शित किया",
    toneClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  needs_opportunities: {
    en: "Needs more opportunities",
    hi: "और अवसरों की आवश्यकता",
    toneClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  not_observed: {
    en: "Not yet observed",
    hi: "अभी अवलोकन नहीं",
    toneClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const NIPUN_DEVELOPMENTAL_GOALS: Record<
  NipunDevelopmentalGoalCode,
  {
    code: NipunDevelopmentalGoalCode;
    en: string;
    hi: string;
    summaryEn: string;
    summaryHi: string;
    goals: readonly CurricularGoalCode[];
  }
> = {
  HW: {
    code: "HW",
    en: "Goal 1: Health and Well-being (HW)",
    hi: "लक्ष्य 1: स्वास्थ्य और कल्याण (HW)",
    summaryEn: "Cleanliness, safe habits, sensorial sharpness, motor coordination, and emotional safety.",
    summaryHi: "स्वच्छता, सुरक्षित आदतें, संवेदी समझ, शारीरिक संतुलन और भावनात्मक सुरक्षा।",
    goals: ["CG-1", "CG-2", "CG-3", "CG-4", "CG-5"],
  },
  EC: {
    code: "EC",
    en: "Goal 2: Effective Communicators (EC)",
    hi: "लक्ष्य 2: प्रभावी संप्रेषक (EC)",
    summaryEn: "Listening, joyful expression in home language, rhymes, picture reading, and early L1/L2 literacy.",
    summaryHi: "ध्यान से सुनना, मातृभाषा में अभिव्यक्ति, कविता, चित्र-पठन और प्रारंभिक साक्षरता।",
    goals: ["CG-9", "CG-10", "CG-11", "CG-12"],
  },
  IL: {
    code: "IL",
    en: "Goal 3: Involved Learners (IL)",
    hi: "लक्ष्य 3: जिज्ञासु एवं संलग्न शिक्षार्थी (IL)",
    summaryEn: "Curiosity about nature, ELPS pre-numeracy, patterns, spatial awareness, and focus.",
    summaryHi: "प्रकृति के प्रति जिज्ञासा, प्रारंभिक गणित (ELPS), पैटर्न, स्थानिक समझ और एकाग्रता।",
    goals: ["CG-6", "CG-7", "CG-8", "CG-13"],
  },
};

export function getNipunGoalForCG(goal: CurricularGoalCode): NipunDevelopmentalGoalCode {
  if (goal === "CG-1" || goal === "CG-2" || goal === "CG-3" || goal === "CG-4" || goal === "CG-5") {
    return "HW";
  }
  if (goal === "CG-9" || goal === "CG-10" || goal === "CG-11" || goal === "CG-12") {
    return "EC";
  }
  return "IL";
}

export type LearningOutcomeRecord = {
  code: string;
  competencyCode: string;
  goalCode: CurricularGoalCode;
  nipunGoal: NipunDevelopmentalGoalCode;
  level: CurriculumLevel;
  provenance: CurriculumProvenance;
  sourceDoc: string;
  sourcePage: string;
  en: string;
  hi: string;
};

/**
 * Verified Learning Outcome codes directly present in SCERT UT Chandigarh Preschool-1 (pp. 16-23).
 * Competencies marked "---" in Preschool-1 (e.g. C-4.6, C-4.7, C-9.6, C-10.4, C-10.6, C-10.7, C-11.1, C-11.2)
 * are documented honestly rather than fabricated.
 */
export const PRESCHOOL_1_OUTCOMES: readonly LearningOutcomeRecord[] = [
  { code: "C-1.1(a)", competencyCode: "C-1.1", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Shows liking for healthy food and names familiar nutritious items", hi: "पौष्टिक भोजन में रुचि दिखाता है और नाम पहचानता है" },
  { code: "C-1.1(b)", competencyCode: "C-1.1", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Eats mindfully without wasting food", hi: "बिना बर्बाद किए संतोषपूर्वक भोजन करता है" },
  { code: "C-1.2(1)", competencyCode: "C-1.2", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Washes hands before meals and after toilet/play", hi: "खाने से पहले व खेल/शौच के बाद हाथ धोता है" },
  { code: "C-1.3(1)", competencyCode: "C-1.3", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Keeps learning space tidy and puts wrappers in dustbin", hi: "कक्षा को स्वच्छ रखता है और कचरा कूड़ेदान में डालता है" },
  { code: "C-1.4(1)", competencyCode: "C-1.4", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Uses everyday school items carefully without harming self", hi: "दैनिक वस्तुओं का सुरक्षित उपयोग करता है" },
  { code: "C-1.5(1)", competencyCode: "C-1.5", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Walks safely holding trusted adult hand and notices road cues", hi: "बड़ों का हाथ पकड़कर सड़क सुरक्षा नियमों का ध्यान रखता है" },
  { code: "C-1.6(1)", competencyCode: "C-1.6", goalCode: "CG-1", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 16", en: "Distinguishes safe vs unsafe touch and seeks trusted adults", hi: "सुरक्षित व असुरक्षित स्पर्श समझकर बड़ों को बताता है" },
  { code: "C-2.1(1)", competencyCode: "C-2.1", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Identifies primary colours (Red, Blue, Yellow) and secondary contrasts", hi: "प्राथमिक रंग (लाल, नीला, पीला) और प्रमुख रंग पहचानता है" },
  { code: "C-2.2(1)", competencyCode: "C-2.2", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Recalls 2-3 familiar picture objects visually and spots missing item", hi: "2-3 परिचित चित्रों को याद रखता है और गुम वस्तु पहचानता है" },
  { code: "C-2.3(1)", competencyCode: "C-2.3", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Recognises familiar sounds of animals, birds, transport, and instruments", hi: "पशुओं, पक्षियों, वाहनों व वाद्यों की आवाज़ पहचानता है" },
  { code: "C-2.4(1)", competencyCode: "C-2.4", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Names sweet/salty/sour tastes and everyday aromas", hi: "मीठा, नमकीन, खट्टा स्वाद व गंध पहचानता है" },
  { code: "C-2.5(1)", competencyCode: "C-2.5", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Explores soft/hard and rough/smooth textures meaningfully", hi: "मुलायम-कठोर व चिकना-खुरदुरा स्पर्श पहचानता है" },
  { code: "C-2.6(1)", competencyCode: "C-2.6", goalCode: "CG-2", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 17", en: "Combines visual, auditory, and tactile cues during play", hi: "खेल के दौरान देखने, सुनने व छूने की इंद्रियों का साथ उपयोग करता है" },
  { code: "C-3.3(1)", competencyCode: "C-3.3", goalCode: "CG-3", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 18", en: "Controls hand-eye coordination for tracing, colouring, and fitting puzzles", hi: "रंग भरने, रेखांकन और पहेली जोड़ने में हाथ-आँख समन्वय दिखाता है" },
  { code: "C-4.1(1)", competencyCode: "C-4.1", goalCode: "CG-4", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 18", en: "Identifies own name, body parts, family members, and home roles", hi: "स्वयं का नाम, शरीर के अंग और परिवार के सदस्यों को बताता है" },
  { code: "C-4.2(1a)", competencyCode: "C-4.2", goalCode: "CG-4", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 18", en: "Identifies happy, sad, angry, scared, and calm facial expressions", hi: "खुश, उदास, क्रोधित, डरा और शांत भावों को पहचानता है" },
  { code: "C-4.4(1)", competencyCode: "C-4.4", goalCode: "CG-4", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 18", en: "Waits turn patiently and shares board/classroom toys", hi: "अपनी बारी का इंतज़ार करता है और खिलौने साझा करता है" },
  { code: "C-5.1(1)", competencyCode: "C-5.1", goalCode: "CG-5", nipunGoal: "HW", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 19", en: "Assists cheerfully with returning toys and keeping room orderly", hi: "खिलौने समेटने और कक्षा व्यवस्थित रखने में मदद करता है" },
  { code: "C-6.1(1)", competencyCode: "C-6.1", goalCode: "CG-6", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 19", en: "Cares gently for plants, pets, birds, and saves water", hi: "पौधों व पशु-पक्षियों की देखभाल करता है और पानी बचाता है" },
  { code: "C-7.1(1)", competencyCode: "C-7.1", goalCode: "CG-7", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 19", en: "Sorts everyday objects and names missing part or purpose", hi: "दैनिक वस्तुओं को छाँटता है व अधूरे हिस्से की पहचान करता है" },
  { code: "C-7.2(2)", competencyCode: "C-7.2", goalCode: "CG-7", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 19", en: "Observes simple sink/float, plant growth, and seasonal weather changes", hi: "डूबना-तैरना, पौध वृद्धि और मौसम परिवर्तन का अवलोकन करता है" },
  { code: "C-7.3(1)", competencyCode: "C-7.3", goalCode: "CG-7", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 19", en: "Explores safe classroom tools, magnets, balance scale, and sky views", hi: "चुंबक, तराज़ू और आकाश के बारे में सरल प्रयोगों से सीखता है" },
  { code: "C-8.1(1)", competencyCode: "C-8.1", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Groups objects by colour, size (Big/Small), and weight (Heavy/Light)", hi: "रंग, आकार (बड़ा-छोटा) और भार (भारी-हल्का) से समूह बनाता है" },
  { code: "C-8.2(1a)", competencyCode: "C-8.2", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Extends simple two-element AB repeating colour/shape patterns", hi: "दो वस्तुओं का सरल AB दोहराव पैटर्न पूरा करता है" },
  { code: "C-8.3(1a)", competencyCode: "C-8.3", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Counts 1-5 concrete objects with one-to-one touch correspondence", hi: "1 से 5 ठोस वस्तुओं को उँगली रखकर गिनता है" },
  { code: "C-8.4(1)", competencyCode: "C-8.4", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Arranges 3-4 daily routine cards or story events in order", hi: "दिनचर्या या कहानी के 3-4 चित्रों को क्रम में लगाता है" },
  { code: "C-8.5(1)", competencyCode: "C-8.5", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Compares more vs less visually before counting", hi: "बिना गिने कम और ज़्यादा समूहों की तुलना करता है" },
  { code: "C-8.8(1a)", competencyCode: "C-8.8", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Identifies circle, square, triangle, rectangle in play objects", hi: "गोला, चौकोर, त्रिकोण व आयत की आकृतियाँ पहचानता है" },
  { code: "C-8.10(1)", competencyCode: "C-8.10", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 20", en: "Names Morning/Evening and Day/Night activities", hi: "सुबह-शाम और दिन-रात की गतिविधियों को बताता है" },
  { code: "C-8.11(1)", competencyCode: "C-8.11", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 21", en: "Identifies familiar ₹1, ₹2, ₹5 coins during shop role-play", hi: "खेल दुकान में ₹1, ₹2, ₹5 के सिक्कों को पहचानता है" },
  { code: "C-8.12(1)", competencyCode: "C-8.12", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 21", en: "Demonstrates in/out, up/down, and far/near in room games", hi: "अंदर-बाहर, ऊपर-नीचे व पास-दूर को खेल से दिखाता है" },
  { code: "C-8.13(1)", competencyCode: "C-8.13", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 21", en: "Solves 2-4 piece picture and silhouette shadow puzzles", hi: "2-4 टुकड़ों की चित्र व परछाईं पहेली हल करता है" },
  { code: "C-9.1(1)", competencyCode: "C-9.1", goalCode: "CG-9", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 21", en: "Listens attentively to short rhymes/stories and responds orally", hi: "छोटी कविता व कहानी सुनकर उत्साह से उत्तर देता है" },
  { code: "C-9.5(1)", competencyCode: "C-9.5", goalCode: "CG-9", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 21", en: "Uses everyday vocabulary for food, home, clothes, and helpers", hi: "भोजन, घर, कपड़े व सहायकों के परिचित शब्द बोलता है" },
  { code: "C-10.1(1)", competencyCode: "C-10.1", goalCode: "CG-10", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 22", en: "Hears and identifies Hindi Swar (अ–ऋ) beginning sounds in songs/pictures", hi: "गीतों व चित्रों में हिंदी स्वर (अ–ऋ) की प्रारंभिक ध्वनि पहचानता है" },
  { code: "C-10.2(1)", competencyCode: "C-10.2", goalCode: "CG-10", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 22", en: "Matches picture cards to spoken words and printed Swar symbols", hi: "चित्र कार्ड को बोले गए शब्द और स्वर चिह्न से मिलाता है" },
  { code: "C-10.8(1)", competencyCode: "C-10.8", goalCode: "CG-10", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 22", en: "Traces guided lines, curves, and Swar shapes neatly", hi: "मार्गदर्शक रेखाओं व स्वर आकारों पर अंगुली/चॉक से लिखता है" },
  { code: "C-12.1(1)", competencyCode: "C-12.1", goalCode: "CG-12", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 22", en: "Uses crayons, collage, and natural objects playfully in art corners", hi: "कला कोने में क्रेयॉन, कोलाज व रंगों का आनंदपूर्ण उपयोग करता है" },
  { code: "C-12.2(1)", competencyCode: "C-12.2", goalCode: "CG-12", nipunGoal: "EC", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 22", en: "Claps or moves to khanjari/manjira beat in rhymes", hi: "खंजरी व मंजीरा की ताल पर ताली बजाकर गीत गाता है" },
  { code: "C-13.1(1a)", competencyCode: "C-13.1", goalCode: "CG-13", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 23", en: "Stays engaged with a task for 10-15 minutes joyfully", hi: "10-15 मिनट तक आनंदपूर्वक गतिविधि में एकाग्र रहता है" },
  { code: "C-13.2(1a)", competencyCode: "C-13.2", goalCode: "CG-13", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 23", en: "Applies recall memory and completes simple memory/matching turns", hi: "स्मृति और क्रम का उपयोग कर मिलान खेल पूरा करता है" },
  { code: "C-13.3(1)", competencyCode: "C-13.3", goalCode: "CG-13", nipunGoal: "IL", level: "Preschool-I", provenance: "scert-preschool-1", sourceDoc: "Preschool-I.pdf", sourcePage: "p. 23", en: "Shows curiosity asking 'Why?' about sky, machines, and surroundings", hi: "आकाश, वाहनों व आसपास के बारे में जिज्ञासा से प्रश्न पूछता है" },
  // Proposed Preschool-II Instructional Progression Outcomes (explicitly tagged as proposed-preschool-2, NOT official codes)
  { code: "P2-NUM-10", competencyCode: "C-8.3", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-II", provenance: "proposed-preschool-2", sourceDoc: "Game Lab Proposed Extension (No Preschool-II PDF supplied)", sourcePage: "Proposed", en: "Counts 1-10/12 concrete items and matches quantity to numeral symbols", hi: "1 से 10/12 वस्तुओं को गिनकर अंक प्रतीक से मिलाता है" },
  { code: "P2-PAT-ABC", competencyCode: "C-8.2", goalCode: "CG-8", nipunGoal: "IL", level: "Preschool-II", provenance: "proposed-preschool-2", sourceDoc: "Game Lab Proposed Extension (No Preschool-II PDF supplied)", sourcePage: "Proposed", en: "Completes and constructs multi-element AAB / ABB / ABC patterns", hi: "AAB, ABB व ABC पैटर्न पूरा करता व नया बनाता है" },
  { code: "P2-LIT-PHONICS", competencyCode: "C-11.1", goalCode: "CG-11", nipunGoal: "EC", level: "Preschool-II", provenance: "proposed-preschool-2", sourceDoc: "Game Lab Proposed Extension (No Preschool-II PDF supplied)", sourcePage: "Proposed", en: "Connects English letter symbols to beginning phonics sounds", hi: "अंग्रेज़ी अक्षरों को उनकी प्रारंभिक ध्वनि से जोड़ता है" },
  { code: "P2-SCI-PREDICT", competencyCode: "C-7.2", goalCode: "CG-7", nipunGoal: "IL", level: "Preschool-II", provenance: "proposed-preschool-2", sourceDoc: "Game Lab Proposed Extension (No Preschool-II PDF supplied)", sourcePage: "Proposed", en: "Predicts and explains simple magnet, balance, and sink/float outcomes", hi: "चुंबक, तराज़ू और डूबने-तैरने का सरल पूर्वानुमान बताता है" },
];

export type AnnualPlannerBlock = {
  id: string;
  weekRange: string;
  quarter: "Q1" | "Q2" | "Q3";
  sourcePage: string;
  hindiSwarFocus: string;
  numeracyFocusEn: string;
  numeracyFocusHi: string;
  themes: readonly string[];
  competencies: readonly string[];
  sourceActivityEn: string;
  sourceActivityHi: string;
  handsOnActivityEn: string;
  handsOnActivityHi: string;
  recommendedGameSlugs: readonly string[];
};

export const ANNUAL_ACTIVITY_PLANNER: readonly AnnualPlannerBlock[] = [
  { id: "w01-02", weekRange: "Weeks 1–2", quarter: "Q1", sourcePage: "p. 24", hindiSwarFocus: "मौखिक संवाद (Oral)", numeracyFocusEn: "Greeting & classroom corners", numeracyFocusHi: "स्वागत व कक्षा के कोने", themes: ["my-school", "myself"], competencies: ["C-1.3", "C-4.4", "C-9.1"], sourceActivityEn: "School tour, welcome song, name badge circle, free corner play", sourceActivityHi: "स्कूल भ्रमण, स्वागत गीत, नाम-पट्टी परिचय और मुक्त खेल", handsOnActivityEn: "Walk around classroom corners and place personal bag in cubby", handsOnActivityHi: "कक्षा के कोने देखकर अपना बैग सही जगह रखें", recommendedGameSlugs: ["hello-circle-emotion", "clean-up-heroes"] },
  { id: "w03-04", weekRange: "Weeks 3–4", quarter: "Q1", sourcePage: "p. 25", hindiSwarFocus: "अभिनय गीत (Rhymes)", numeracyFocusEn: "Body count (2 eyes, 1 nose)", numeracyFocusHi: "अंग गिनती (2 आँख, 1 नाक)", themes: ["body-parts", "my-family"], competencies: ["C-4.1", "C-9.5", "C-3.3"], sourceActivityEn: "Mirror talk on body parts, family story, free scribbling portrait", sourceActivityHi: "दर्पण में अंग पहचान, परिवार बातचीत, स्वतंत्र चित्रांकन", handsOnActivityEn: "Clay pinch-pot and draw 'My Family' on drawing sheet", handsOnActivityHi: "मिट्टी की कटोरी बनाएँ व परिवार का चित्र बनाएँ", recommendedGameSlugs: ["body-rhyme", "stick-it"] },
  { id: "w05-06", weekRange: "Weeks 5–6", quarter: "Q1", sourcePage: "p. 25–26", hindiSwarFocus: "संवेदी चर्चा", numeracyFocusEn: "Red, Blue, Yellow sorting", numeracyFocusHi: "लाल, नीला, पीला छाँटना", themes: ["colours", "me-and-senses"], competencies: ["C-1.6", "C-2.1", "C-2.4"], sourceActivityEn: "Primary colour hunt, Safe/Unsafe touch circle story, taste/smell jar", sourceActivityHi: "प्राथमिक रंग खोज, सुरक्षित-असुरक्षित स्पर्श कहानी, स्वाद-गंध खेल", handsOnActivityEn: "Red-blue-yellow bead basket sort & blindfold smell guess", handsOnActivityHi: "लाल-नीले-पीले मोती छाँटें व गंध पहचानें", recommendedGameSlugs: ["color-match-sort", "find-the-colour"] },
  { id: "w07-08", weekRange: "Weeks 7–8", quarter: "Q1", sourcePage: "p. 26", hindiSwarFocus: "अ (अनार/अमरूद)", numeracyFocusEn: "Big vs Small (बड़ा–छोटा)", numeracyFocusHi: "बड़ा और छोटा तुलना", themes: ["hindi-swar-vyanjan", "pre-number-concepts"], competencies: ["C-8.1", "C-10.1", "C-12.2"], sourceActivityEn: "Introduce Swar अ sound & picture talk, Big/Small blocks pairing", sourceActivityHi: "स्वर 'अ' ध्वनि परिचय, बड़े-छोटे ब्लॉक्स की जोड़ी", handsOnActivityEn: "Sort classroom balls and leaves into Big & Small hoops", handsOnActivityHi: "कक्षा की गेंदें व पत्ते बड़े-छोटे घेरों में रखें", recommendedGameSlugs: ["hindi-swar-match", "big-medium-small"] },
  { id: "w09-10", weekRange: "Weeks 9–10", quarter: "Q1", sourcePage: "p. 27", hindiSwarFocus: "आ (आम/आग)", numeracyFocusEn: "Tall vs Short + Feelings", numeracyFocusHi: "लंबा–नाटा व भावनाएँ", themes: ["emotions", "feelings-empathy", "hindi-swar-vyanjan"], competencies: ["C-1.6", "C-4.2", "C-10.1"], sourceActivityEn: "Swar आ with mango story, Safe touch recap, Happy/Sad face mirror", sourceActivityHi: "स्वर 'आ' आम कथा, सुरक्षित स्पर्श व भाव-पहचान", handsOnActivityEn: "Paper-plate emotion masks + height tower compare", handsOnActivityHi: "कागज की थाली से भाव मुखौटा बनाएँ", recommendedGameSlugs: ["hello-circle-emotion", "gentle-hands-share"] },
  { id: "w11-12", weekRange: "Weeks 11–12", quarter: "Q1", sourcePage: "p. 28", hindiSwarFocus: "इ (इमली/इमारत)", numeracyFocusEn: "Heavy vs Light (भारी–हल्का)", numeracyFocusHi: "भारी और हल्का", themes: ["fruits", "vegetables", "pre-number-concepts"], competencies: ["C-2.5", "C-8.1", "C-10.1"], sourceActivityEn: "Swar इ rhyme, real fruit-vegetable touch bag, classroom balance", sourceActivityHi: "स्वर 'इ' कविता, फलों-सब्ज़ियों का स्पर्श व तराज़ू खेल", handsOnActivityEn: "Feel feather vs pebble on two palms & weigh fruit basket", handsOnActivityHi: "हथेली पर पंख व पत्थर रखकर भारी-हल्का परखें", recommendedGameSlugs: ["heavy-or-light", "fruit-basket-pick"] },
  { id: "w13-14", weekRange: "Weeks 13–14", quarter: "Q1", sourcePage: "p. 28–29", hindiSwarFocus: "ई (ईख/ईंट)", numeracyFocusEn: "Black/White/Brown + Count 1–2", numeracyFocusHi: "काला-सफेद-भूरा व गिनती 1–2", themes: ["colours", "numbers-counting"], competencies: ["C-2.1", "C-8.3", "C-10.1"], sourceActivityEn: "Swar ई sugarcane talk, 1 sun / 2 eyes ELPS counting, Black/White art", sourceActivityHi: "स्वर 'ई' चर्चा, 1-2 की ठोस गिनती, काला-सफेद चित्रकारी", handsOnActivityEn: "Jump 1 time / clap 2 times movement game", handsOnActivityHi: "एक बार कूदें व दो बार ताली बजाएँ", recommendedGameSlugs: ["count-with-chintu", "swar-trace-academy"] },
  { id: "w15-16", weekRange: "Weeks 15–16", quarter: "Q2", sourcePage: "p. 29", hindiSwarFocus: "उ (उल्लू/उपहार)", numeracyFocusEn: "Count 3 + Circle & Square", numeracyFocusHi: "गिनती 3 + गोला व चौकोर", themes: ["shapes-2d-3d", "numbers-counting"], competencies: ["C-8.3", "C-8.8", "C-10.1"], sourceActivityEn: "Swar उ owl story, count 3 pebbles, Circle roti & Square kerchief", sourceActivityHi: "स्वर 'उ' उल्लू कहानी, 3 कंकड़ गिनती, गोला-चौकोर खोज", handsOnActivityEn: "Walk on chalk-drawn big circle and square on floor", handsOnActivityHi: "फर्श पर बने गोले व चौकोर पर चलें", recommendedGameSlugs: ["shape-builder-safari", "everyday-2d-shapes"] },
  { id: "w17-18", weekRange: "Weeks 17–18", quarter: "Q2", sourcePage: "p. 30", hindiSwarFocus: "ऊ (ऊन/ऊँट)", numeracyFocusEn: "Counting 1–5 concrete ELPS", numeracyFocusHi: "ठोस गिनती 1 से 5", themes: ["animals", "numbers-counting"], competencies: ["C-6.1", "C-8.3", "C-10.1"], sourceActivityEn: "Swar ऊ wool pasting craft, count 1–5 peanuts/seeds, animal walk", sourceActivityHi: "स्वर 'ऊ' ऊन कोलाज, 1-5 दाने गिनना, पशु-चाल अभिनय", handsOnActivityEn: "Match 5 ice-cream sticks onto number mat cards 1–5", handsOnActivityHi: "1 से 5 कार्ड पर आइसक्रीम स्टिक रखें", recommendedGameSlugs: ["numbo-jumbo", "animal-sound-meadow"] },
  { id: "w19-20", weekRange: "Weeks 19–20", quarter: "Q2", sourcePage: "p. 31", hindiSwarFocus: "ए (एड़ी/एक)", numeracyFocusEn: "Compare 1–5 & transport count", numeracyFocusHi: "वाहन व सहायक पहचान", themes: ["transport", "community-helpers"], competencies: ["C-7.1", "C-9.5", "C-10.1"], sourceActivityEn: "Swar ए introduction, train chuk-chuk roleplay, helper dress-up talk", sourceActivityHi: "स्वर 'ए', छुक-छुक रेल खेल और सहायक भूमिका अभिनय", handsOnActivityEn: "Parking lot mat: sort paper cars, boats, and aeroplanes", handsOnActivityHi: "सड़क, पानी व आकाश मैट पर कागज़ के वाहन रखें", recommendedGameSlugs: ["knock-knock", "transport-sky-road-water"] },
  { id: "w21-22", weekRange: "Weeks 21–22", quarter: "Q2", sourcePage: "p. 31–32", hindiSwarFocus: "ऐ (ऐनक)", numeracyFocusEn: "AB Pattern with leaves/beads", numeracyFocusHi: "पत्तों व मोतियों का AB पैटर्न", themes: ["weather-seasons", "patterns-sequencing"], competencies: ["C-8.2", "C-8.10", "C-10.1"], sourceActivityEn: "Swar ऐ talk, rain/sun action rhyme, AB pattern mala stringing", sourceActivityHi: "स्वर 'ऐ' चर्चा, मौसम गीत और AB मोती माला पिरोना", handsOnActivityEn: "String alternating leaf-flower pattern on classroom rope", handsOnActivityHi: "रस्सी पर एक पत्ता-एक फूल का पैटर्न लगाएँ", recommendedGameSlugs: ["colour-patterns", "my-happy-seasons"] },
  { id: "w23-24", weekRange: "Weeks 23–24", quarter: "Q2", sourcePage: "p. 32", hindiSwarFocus: "ओ (ओखली/ओस)", numeracyFocusEn: "Triangle & Rectangle shapes", numeracyFocusHi: "त्रिकोण व आयत पहचान", themes: ["plants-trees", "shapes-2d-3d"], competencies: ["C-6.1", "C-8.8", "C-10.1"], sourceActivityEn: "Swar ओ dewdrop story, seed germination cup, Triangle samosa & door Rectangle", sourceActivityHi: "स्वर 'ओ', बीज अंकुरण कप व त्रिकोण-आयत खोज", handsOnActivityEn: "Plant chana/rajma seed in wet cotton & watch sprout", handsOnActivityHi: "गीली रुई में चना या राजमा बोकर अंकुर देखें", recommendedGameSlugs: ["my-green-thumb", "shape-pattern-parade"] },
  { id: "w25-26", weekRange: "Weeks 25–26", quarter: "Q2", sourcePage: "p. 33", hindiSwarFocus: "औ (औरत/औज़ार)", numeracyFocusEn: "Handwash order & birds", numeracyFocusHi: "स्वच्छता क्रम व पक्षी", themes: ["good-habits-hygiene", "birds"], competencies: ["C-1.2", "C-6.1", "C-10.1"], sourceActivityEn: "Swar औ talk, soap handwash song, bird feeder courtyard watch", sourceActivityHi: "स्वर 'औ', साबुन से हाथ धोने का गीत व पक्षी अवलोकन", handsOnActivityEn: "Refill school courtyard bird water bowl & wash hands", handsOnActivityHi: "पक्षियों के लिए पानी का कटोरा भरें और हाथ धोएँ", recommendedGameSlugs: ["tippy-tippy-tap", "indian-birds-chorus"] },
  { id: "w27-28", weekRange: "Weeks 27–28", quarter: "Q2", sourcePage: "p. 33–34", hindiSwarFocus: "अं / अः (अंगूर)", numeracyFocusEn: "Festivals & Sharing pairs", numeracyFocusHi: "त्योहार व साझा खेल", themes: ["festivals", "friendship-sharing"], competencies: ["C-4.4", "C-10.1", "C-12.3"], sourceActivityEn: "Swar अं grape cluster craft, festival lantern decoration, polite greetings", sourceActivityHi: "स्वर 'अं' अंगूर ठप्पा, त्योहार सजावट व विनम्र अभिवादन", handsOnActivityEn: "Paper diya/lantern fold and greeting circle with classmates", handsOnActivityHi: "कागज का दीया बनाकर मित्रों को शुभकामना दें", recommendedGameSlugs: ["festival-friends", "gentle-hands-share"] },
  { id: "w29-30", weekRange: "Weeks 29–30", quarter: "Q3", sourcePage: "p. 34", hindiSwarFocus: "ऋ (ऋषि/ऋतु)", numeracyFocusEn: "In/Out & Up/Down maze", numeracyFocusHi: "अंदर-बाहर व ऊपर-नीचे", themes: ["my-neighbourhood", "spatial-concepts"], competencies: ["C-8.12", "C-10.1", "C-13.2"], sourceActivityEn: "Swar ऋ talk, In-the-pond Out-the-pond jump game, neighbourhood map", sourceActivityHi: "स्वर 'ऋ', मेंढक अंदर-बाहर कूद खेल व पड़ोस मानचित्र", handsOnActivityEn: "Hula-hoop In/Out & Under/Over tunnel obstacle course", handsOnActivityHi: "घेरे में अंदर-बाहर व ऊपर-नीचे गतिविधि करें", recommendedGameSlugs: ["spatial-explorer", "take-me-home"] },
  { id: "w31-32", weekRange: "Weeks 31–32", quarter: "Q3", sourcePage: "p. 35", hindiSwarFocus: "स्वर मिलान (अ–ऋ)", numeracyFocusEn: "Play Money ₹1, ₹2, ₹5 + Food", numeracyFocusHi: "सिक्के ₹1–₹5 व पौष्टिक भोजन", themes: ["food-groups", "healthy-eating", "early-math"], competencies: ["C-1.1", "C-8.11", "C-10.2"], sourceActivityEn: "Classroom vegetable shop corner with ₹1–₹5 coins, Swar picture matching", sourceActivityHi: "कक्षा की सब्ज़ी दुकान में ₹1–₹5 सिक्के व स्वर मिलान", handsOnActivityEn: "Coin rubbing with crayon & pretend fruit basket buying", handsOnActivityHi: "सिक्कों की क्रेयॉन छाप बनाएँ व फल खरीद का अभिनय करें", recommendedGameSlugs: ["little-shopper", "on-my-plate"] },
  { id: "w33-34", weekRange: "Weeks 33–34", quarter: "Q3", sourcePage: "p. 35–36", hindiSwarFocus: "चित्र-शब्द वार्तालाप", numeracyFocusEn: "Day/Night & Daily Routine", numeracyFocusHi: "दिन-रात व दैनिक दिनचर्या", themes: ["daily-routine", "solar-system"], competencies: ["C-8.4", "C-8.10", "C-9.3"], sourceActivityEn: "Sequencing wake-up to bedtime cards, Sun-Moon sky talk", sourceActivityHi: "जागने से सोने तक दिनचर्या क्रम व सूर्य-चाँद चर्चा", handsOnActivityEn: "Act out morning brush, school wave, and sleeping pose", handsOnActivityHi: "ब्रश करने, स्कूल जाने व सोने का अभिनय करें", recommendedGameSlugs: ["morning-to-night", "solar-system-spin"] },
  { id: "w35-36", weekRange: "Weeks 35–36", quarter: "Q3", sourcePage: "p. 36", hindiSwarFocus: "तुकांत शब्द खेल", numeracyFocusEn: "Far/Near & Cause-Effect", numeracyFocusHi: "पास-दूर व डूबना-तैरना प्रयोग", themes: ["spatial-concepts", "scientific-experiments"], competencies: ["C-7.2", "C-7.3", "C-8.12"], sourceActivityEn: "Water tub leaf/stone experiment, Far-Near ball roll game", sourceActivityHi: "पानी के टब में पत्ता-कंकड़ प्रयोग व पास-दूर गेंद खेल", handsOnActivityEn: "Drop feather, cork, spoon, and leaf in water tub safely", handsOnActivityHi: "पानी के टब में पत्ता, चम्मच व कॉर्क परखें", recommendedGameSlugs: ["sink-or-float-lab", "metal-or-not"] },
  { id: "w37-38", weekRange: "Weeks 37–38", quarter: "Q3", sourcePage: "p. 36–37", hindiSwarFocus: "कहानी पूर्ण करना", numeracyFocusEn: "4-Piece Puzzles & Symmetry", numeracyFocusHi: "4-टुकड़ा पहेली व सममिति", themes: ["puzzles-logic", "stories-rhymes"], competencies: ["C-8.13", "C-9.1", "C-13.2"], sourceActivityEn: "Interactive picture story sequence & 4-piece animal puzzles", sourceActivityHi: "चित्र कहानी क्रम व 4-टुकड़ा पशु पहेलियाँ", handsOnActivityEn: "Fold paper butterfly paint-blot for symmetry reveal", handsOnActivityHi: "कागज मोड़कर रंग की सममित तितली बनाएँ", recommendedGameSlugs: ["match-my-side", "shadow-match"] },
  { id: "w39-40", weekRange: "Weeks 39–40", quarter: "Q3", sourcePage: "p. 37", hindiSwarFocus: "रचनात्मक अभिव्यक्ति", numeracyFocusEn: "Fireless snack & Rhythm beat", numeracyFocusHi: "फायरलेस स्नैक व ताल-लय", themes: ["fireless-cooking", "music-rhythm", "art-colouring"], competencies: ["C-3.3", "C-5.1", "C-12.1", "C-12.2"], sourceActivityEn: "Make Sprout/Banana salad together, khanjari/manjira rhythm circle", sourceActivityHi: "बिना आग केले-फल सलाद व खंजरी-मंजीरा संगीत घेरा", handsOnActivityEn: "Mix chopped banana/apple bowl and clap song beats", handsOnActivityHi: "फल सलाद मिलाएँ व खंजरी की ताल पर ताली बजाएँ", recommendedGameSlugs: ["fireless-fruit-chaat", "rhythm-khanjari-beat"] },
  { id: "w41-42", weekRange: "Weeks 41–42", quarter: "Q3", sourcePage: "p. 37", hindiSwarFocus: "संपूर्ण पुनरावृत्ति (अ–ऋ)", numeracyFocusEn: "1–5 ELPS, Shapes & Portfolio", numeracyFocusHi: "1–5 गिनती, आकार व पोर्टफोलियो", themes: ["patterns-sequencing", "vocabulary-building", "english-letters"], competencies: ["C-8.3", "C-10.2", "C-13.1"], sourceActivityEn: "Joyful recap games across 5 domains & Q3 portfolio gallery", sourceActivityHi: "पाँचों क्षेत्रों के पुनरावृत्ति खेल व पोर्टफोलियो प्रदर्शनी", handsOnActivityEn: "Children choose favourite artwork sheet for their Portfolio folder", handsOnActivityHi: "बच्चे अपनी पसंदीदा कला पोर्टफोलियो में सजाएँ", recommendedGameSlugs: ["one-two-twelve", "rainbow-trail"] },
];

export const PRESCHOOL_1_DAILY_SCHEDULE: readonly {
  slotEn: string;
  slotHi: string;
  durationMin: number;
  purposeEn: string;
  purposeHi: string;
  goals: readonly CurricularGoalCode[];
}[] = [
  { slotEn: "Morning Welcome & Circle Time", slotHi: "प्रातः स्वागत एवं घेरा समय", durationMin: 30, purposeEn: "Cleanliness check, calendar, weather, free & guided conversation", purposeHi: "स्वच्छता जाँच, मौसम व मुक्त बातचीत", goals: ["CG-1", "CG-9"] },
  { slotEn: "Snack Break", slotHi: "अल्पाहार अवकाश", durationMin: 15, purposeEn: "Handwashing routine, sharing & healthy tiffin habits", purposeHi: "हाथ धोना व पौष्टिक भोजन अभ्यास", goals: ["CG-1"] },
  { slotEn: "Rhymes, Songs & Movement", slotHi: "कविता, गीत व गतिविधि", durationMin: 15, purposeEn: "Action rhymes (e.g. मम्मी की रोटी गोल गोल) with khanjari & manjira", purposeHi: "खंजरी व मंजीरा के साथ अभिनय गीत", goals: ["CG-3", "CG-12"] },
  { slotEn: "Concept / Pre-Numeracy & Literacy", slotHi: "अवधारणा, भाषा व पूर्व-गणित", durationMin: 60, purposeEn: "Guided Smart-Board + concrete ELPS / Four-Block Literacy block", purposeHi: "स्मार्ट-बोर्ड, ठोस ELPS व साक्षरता गतिविधि", goals: ["CG-7", "CG-8", "CG-10"] },
  { slotEn: "Art, Craft & Free Play", slotHi: "कला, शिल्प व मुक्त खेल", durationMin: 30, purposeEn: "Clay, vegetable/thumb print, collage, gross-motor play", purposeHi: "मिट्टी, ठप्पा, कोलाज व मुक्त खेल", goals: ["CG-3", "CG-12"] },
  { slotEn: "Interest Corners Time", slotHi: "रुचि-कोने (Corners) समय", durationMin: 45, purposeEn: "Reading corner, block/math corner, pretend-play, discovery corner", purposeHi: "पठन, ब्लॉक, अभिनय व खोज कोने", goals: ["CG-4", "CG-13"] },
  { slotEn: "Lunch & Quiet Rest", slotHi: "दोपहर भोजन व विश्राम", durationMin: 30, purposeEn: "Independent eating and putting plates/bags back neatly", purposeHi: "स्वयं भोजन व सामान सहेजना", goals: ["CG-5"] },
  { slotEn: "Wind-Up & Story Recap", slotHi: "समापन एवं कहानी पुनरावृत्ति", durationMin: 15, purposeEn: "Storytelling, daily recap, home-connect prompt", purposeHi: "कहानी, दिन की यादें व अभिभावक संवाद", goals: ["CG-9"] },
];

export const PRESCHOOL_LEVEL_DIFFS: readonly {
  domainEn: string;
  domainHi: string;
  preschool1En: string;
  preschool1Hi: string;
  preschool2En: string;
  preschool2Hi: string;
  provenanceNoteEn: string;
}[] = [
  {
    domainEn: "Early Numeracy (CG-8)",
    domainHi: "प्रारंभिक गणित",
    preschool1En: "Big/Small, More/Less, Heavy/Light, AB pattern, concrete counting 1–5 (ELPS), ₹1–₹5 recognition",
    preschool1Hi: "बड़ा-छोटा, कम-ज़्यादा, भारी-हल्का, AB पैटर्न, 1–5 ठोस गिनती, ₹1–₹5 पहचान",
    preschool2En: "Counting up to 10/12, clock sequence 1–12, AAB/ABC patterns, two-coin shopping up to ₹10, 3D real objects",
    preschool2Hi: "1–12 गिनती व घड़ी क्रम, AAB/ABC पैटर्न, ₹10 तक सिक्कों का जोड़, 3D वस्तु मिलान",
    provenanceNoteEn: "Preschool-I from Preschool-I Framework pp. 20–37; Preschool-II marked as Proposed Progression",
  },
  {
    domainEn: "Language & Literacy (CG-9..11)",
    domainHi: "भाषा व साक्षरता",
    preschool1En: "Home-language conversation, 4-block picture talk, Hindi Swar (अ–ऋ) sound & trace; informal L2 rhymes",
    preschool1Hi: "मातृभाषा संवाद, चित्र-पठन, हिंदी स्वर (अ–ऋ) ध्वनि व रेखांकन",
    preschool2En: "English letter-sound phonics (A–Z), initial phoneme isolation, picture-to-word reading, 3-step story choices",
    preschool2Hi: "अंग्रेज़ी अक्षर-ध्वनि (फोनिक्स), चित्र-शब्द मिलान व 3-चरणीय कहानी",
    provenanceNoteEn: "CG-11 outcomes are dashed in Preschool-I (p. 22); Phonics sequence is Proposed Preschool-II",
  },
  {
    domainEn: "Discovery & Logic (CG-7, CG-13)",
    domainHi: "खोज एवं तार्किक सोच",
    preschool1En: "Immediate senses, familiar animals/plants, day/night & seasons, 2–4 piece puzzles",
    preschool1Hi: "इंद्रियों से खोज, परिचित पशु-पौधे, दिन-रात व मौसम, 2–4 टुकड़ों की पहेली",
    preschool2En: "Magnetic attraction vs non-magnetic materials, seed-to-bloom cycle, sink/float prediction, solar system",
    preschool2Hi: "चुंबक प्रयोग, पौधे की वृद्धि, डूबने-तैरने का अनुमान व सौरमंडल",
    provenanceNoteEn: "Simple experiments expanded for ages 4–6 in Preschool-II",
  },
];

export type LessonStepId =
  | "teacher-intro"
  | "visual-explanation"
  | "audio-pronunciation"
  | "teacher-demo"
  | "whole-class"
  | "interactive-game"
  | "guided-practice"
  | "hands-on-activity"
  | "recap"
  | "teacher-reflection";

export type LessonStepConfig = {
  id: LessonStepId;
  labelEn: string;
  labelHi: string;
  enabled: boolean;
  promptEn: string;
  promptHi: string;
};

export type LessonPlanRecord = {
  id: string;
  curriculumLevel: CurriculumLevel;
  weekRange: string;
  sourceDoc: string;
  sourcePage: string;
  isSourcePrescribed: boolean;
  developmentalGoal: NipunDevelopmentalGoalCode;
  curricularGoal: CurricularGoalCode;
  competencyCode: string;
  outcomeCode: string;
  themeId: string;
  titleEn: string;
  titleHi: string;
  learningObjectiveEn: string;
  learningObjectiveHi: string;
  materialsEn: string;
  teacherPrepEn: string;
  introPromptEn: string;
  introPromptHi: string;
  handsOnActivityEn: string;
  handsOnActivityHi: string;
  recapQuestionEn: string;
  recapQuestionHi: string;
  observationGuidanceEn: string;
  durationMin: number;
  language: "bilingual" | "en" | "hi";
  interactionMode: InteractionMode;
  gameSlug: string;
  enabledSteps: readonly LessonStepId[];
};

export const LESSON_STEP_META: Record<
  LessonStepId,
  { en: string; hi: string; role: "teacher" | "shared" | "board" | "offline" }
> = {
  "teacher-intro": { en: "1. Teacher Intro", hi: "1. शिक्षक परिचय", role: "teacher" },
  "visual-explanation": { en: "2. Visual Look", hi: "2. चित्र अवलोकन", role: "board" },
  "audio-pronunciation": { en: "3. Audio & Speak", hi: "3. ध्वनि व उच्चारण", role: "board" },
  "teacher-demo": { en: "4. Teacher Demo", hi: "4. शिक्षक प्रदर्शन", role: "teacher" },
  "whole-class": { en: "5. Class Aloud", hi: "5. सामूहिक उत्तर", role: "shared" },
  "interactive-game": { en: "6. Smart-Board Game", hi: "6. स्मार्ट-बोर्ड खेल", role: "board" },
  "guided-practice": { en: "7. Guided Turn", hi: "7. बारी-बारी अभ्यास", role: "shared" },
  "hands-on-activity": { en: "8. Hands-On Task", hi: "8. कक्षीय हस्त कार्य", role: "offline" },
  "recap": { en: "9. Group Recap", hi: "9. पुनरावृत्ति", role: "shared" },
  "teacher-reflection": { en: "10. Observation Log", hi: "10. शिक्षक अवलोकन", role: "teacher" },
};

export const DEFAULT_CURRICULUM_LESSONS: readonly LessonPlanRecord[] = [
  {
    id: "lesson-p1-colours-w5",
    curriculumLevel: "Preschool-I",
    weekRange: "Weeks 5–6",
    sourceDoc: "Preschool-I.pdf",
    sourcePage: "pp. 25–26",
    isSourcePrescribed: true,
    developmentalGoal: "HW",
    curricularGoal: "CG-2",
    competencyCode: "C-2.1",
    outcomeCode: "C-2.1(1)",
    themeId: "colours",
    titleEn: "Primary Colours Circle & Hunt (Red, Blue, Yellow)",
    titleHi: "प्राथमिक रंग खोज (लाल, नीला, पीला)",
    learningObjectiveEn: "Spot and name Red, Blue, and Yellow objects in the classroom and on the smart board.",
    learningObjectiveHi: "कक्षा व स्मार्ट-बोर्ड पर लाल, नीले और पीले रंग की वस्तुएँ पहचानना व नाम बोलना।",
    materialsEn: "Red, Blue, Yellow plastic bowls, crayons, classroom toys",
    teacherPrepEn: "Place 3 coloured bowls at the front carpet before children arrive.",
    introPromptEn: "Hold up a yellow banana or yellow block and ask: 'Who sees something this bright colour in our room?'",
    introPromptHi: "पीला खिलौना दिखाकर पूछें: 'कक्षा में और किस चीज़ का रंग ऐसा चमकीला पीला है?'",
    handsOnActivityEn: "Colour Treasure Walk: each table brings one Red, Blue, or Yellow safe toy to its matching bowl.",
    handsOnActivityHi: "रंग खज़ाना खेल: बच्चे कमरे से लाल, नीला या पीला खिलौना लाकर सही कटोरे में रखें।",
    recapQuestionEn: "Clap once if the sky picture looks Blue! Name one yellow fruit we ate or saw.",
    recapQuestionHi: "अगर आसमान नीला दिखता है तो एक ताली बजाएँ! एक पीले फल का नाम बताएँ।",
    observationGuidanceEn: "Note whether child pairs visual swatches reliably vs. mixes colour names orally.",
    durationMin: 25,
    language: "bilingual",
    interactionMode: "both",
    gameSlug: "color-match-sort",
    enabledSteps: ["teacher-intro", "audio-pronunciation", "interactive-game", "hands-on-activity", "recap", "teacher-reflection"],
  },
  {
    id: "lesson-p1-swar-a-w7",
    curriculumLevel: "Preschool-I",
    weekRange: "Weeks 7–8",
    sourceDoc: "Preschool-I.pdf",
    sourcePage: "p. 26",
    isSourcePrescribed: true,
    developmentalGoal: "EC",
    curricularGoal: "CG-10",
    competencyCode: "C-10.1",
    outcomeCode: "C-10.1(1)",
    themeId: "hindi-swar-vyanjan",
    titleEn: "Hindi Swar 'अ' (अ से अनार) & Picture Talk",
    titleHi: "हिंदी स्वर 'अ' — ध्वनि और चित्र पहचान",
    learningObjectiveEn: "Hear beginning /अ/ sound in familiar Hindi words and trace 'अ' with finger guidance.",
    learningObjectiveHi: "परिचित शब्दों में 'अ' की पहली ध्वनि सुनकर पहचानना व अंगुली से 'अ' बनाना।",
    materialsEn: "Pomegranate / guava picture card, sand tray or chalk slate",
    teacherPrepEn: "Prepare big slate or sand tray for post-board finger tracing.",
    introPromptEn: "Show real/picture अनार and ask children to say 'अ... अनार!' slowly together.",
    introPromptHi: "अनार दिखाकर सब बच्चों के साथ धीरे बोलें: 'अ... अनार!' और पूछें और क्या 'अ' से शुरू होता है?",
    handsOnActivityEn: "Trace large 'अ' in sand tray or slate with index finger following two curves + standing line + shirorekha.",
    handsOnActivityHi: "रेत की ट्रे या स्लेट पर अंगुली से 'अ' की आकृति बनाएँ।",
    recapQuestionEn: "Which sound starts अमरूद and अनार? Say it together loudly!",
    recapQuestionHi: "अमरूद और अनार किस आवाज़ से शुरू होते हैं? सब साथ बोलें!",
    observationGuidanceEn: "Observe mouth clarity and comfort during curve tracing without forcing pencil grip.",
    durationMin: 25,
    language: "hi",
    interactionMode: "teacher-led",
    gameSlug: "swar-trace-academy",
    enabledSteps: ["teacher-intro", "audio-pronunciation", "teacher-demo", "interactive-game", "hands-on-activity", "teacher-reflection"],
  },
  {
    id: "lesson-p1-counting-5-w17",
    curriculumLevel: "Preschool-I",
    weekRange: "Weeks 17–18",
    sourceDoc: "Preschool-I.pdf",
    sourcePage: "p. 30",
    isSourcePrescribed: true,
    developmentalGoal: "IL",
    curricularGoal: "CG-8",
    competencyCode: "C-8.3",
    outcomeCode: "C-8.3(1a)",
    themeId: "numbers-counting",
    titleEn: "ELPS Counting 1–5 (Feed Numbo Peanuts)",
    titleHi: "ELPS ठोस गिनती 1 से 5 (नंबो को मूँगफली)",
    learningObjectiveEn: "Count up to 5 concrete items with one-to-one touch before linking to numeral symbols.",
    learningObjectiveHi: "1 से 5 वस्तुओं को उँगली रखकर गिनना और संख्या से जोड़ना।",
    materialsEn: "5 wooden blocks, 5 pebbles per group, number mats 1–5",
    teacherPrepEn: "Keep 5 real pebbles/rajma beans at each child desk so Experience comes before Screen.",
    introPromptEn: "Hold up 3 fingers and tap each finger aloud: 1, 2, 3! How many blocks do I have?",
    introPromptHi: "3 उँगलियाँ दिखाकर गिनें — 1, 2, 3! आइए पहले हाथ में 3 गोटियाँ गिनें।",
    handsOnActivityEn: "Children place 1, 2, 3, 4, 5 real pebbles onto paper plates showing dot patterns.",
    handsOnActivityHi: "बच्चे अपनी प्लेट पर बिंदुओं के अनुसार 1 से 5 असली कंकड़ रखें।",
    recapQuestionEn: "Touch your nose 1 time, clap 4 times! Count loudly together.",
    recapQuestionHi: "अपनी नाक 1 बार छुएँ और 4 बार ताली बजाएँ!",
    observationGuidanceEn: "Watch for one-to-one touch sync (no skipping objects or double-counting).",
    durationMin: 30,
    language: "bilingual",
    interactionMode: "both",
    gameSlug: "numbo-jumbo",
    enabledSteps: ["teacher-intro", "teacher-demo", "whole-class", "interactive-game", "hands-on-activity", "teacher-reflection"],
  },
  {
    id: "lesson-p1-hygiene-tap-w25",
    curriculumLevel: "Preschool-I",
    weekRange: "Weeks 25–26",
    sourceDoc: "Preschool-I.pdf",
    sourcePage: "p. 33",
    isSourcePrescribed: true,
    developmentalGoal: "HW",
    curricularGoal: "CG-1",
    competencyCode: "C-1.2",
    outcomeCode: "C-1.2(1)",
    themeId: "good-habits-hygiene",
    titleEn: "Clean Hands & Save Water (Tippy Tippy Tap)",
    titleHi: "हाथ धोना और पानी बचाना",
    learningObjectiveEn: "Sequence handwashing steps and explain why turning off a dripping tap saves water.",
    learningObjectiveHi: "हाथ धोने के चरण क्रम में बताना और टपकते नल को बंद करने का महत्व समझना।",
    materialsEn: "Water jug, soap, mug/bucket demonstration corner",
    teacherPrepEn: "Demonstrate wet-soap-scrub-rinse-close tap motions dry in circle before washroom practice.",
    introPromptEn: "Show muddy play hands pretend gesture: 'Before snack time, what steps keep germs away without wasting water?'",
    introPromptHi: "हाथ दिखाकर पूछें: 'नाश्ते से पहले हाथ साफ करने व पानी बचाने के लिए क्या करें?'",
    handsOnActivityEn: "Guided washroom line turn: each pair turns tap OFF while soaping hands for 10 seconds.",
    handsOnActivityHi: "बारी-बारी वॉशरूम में साबुन लगाते समय नल बंद रखने का अभ्यास करें।",
    recapQuestionEn: "Do we leave the tap open while scrubbing soap? No — close tap, save water!",
    recapQuestionHi: "साबुन मलते समय क्या नल खुला छोड़ते हैं? नहीं — नल बंद, पानी बचत!",
    observationGuidanceEn: "Check sequencing accuracy and transfer to real classroom handwash time.",
    durationMin: 20,
    language: "bilingual",
    interactionMode: "touchscreen",
    gameSlug: "tippy-tippy-tap",
    enabledSteps: ["teacher-intro", "audio-pronunciation", "interactive-game", "hands-on-activity", "recap", "teacher-reflection"],
  },
  {
    id: "lesson-p1-patterns-w21",
    curriculumLevel: "Preschool-I",
    weekRange: "Weeks 21–22",
    sourceDoc: "Preschool-I.pdf",
    sourcePage: "pp. 31–32",
    isSourcePrescribed: true,
    developmentalGoal: "IL",
    curricularGoal: "CG-8",
    competencyCode: "C-8.2",
    outcomeCode: "C-8.2(1a)",
    themeId: "patterns-sequencing",
    titleEn: "Clap-Snap-Clap & AB Bead Patterns",
    titleHi: "ताली-चुटकी और AB मोती पैटर्न",
    learningObjectiveEn: "Predict what comes next in an alternating two-part AB pattern using sound and colour.",
    learningObjectiveHi: "आवाज़ व रंग के दो-चरणीय AB पैटर्न में अगला हिस्सा अनुमान लगाकर लगाना।",
    materialsEn: "Two colours of beads/leaves/bottle caps",
    teacherPrepEn: "Prepare alternating Red-Blue bottle-cap line on magnetic board.",
    introPromptEn: "Lead class rhythm: 'Clap, tap knees, clap, tap knees... what comes next?'",
    introPromptHi: "कक्षा में लय कराएँ: 'ताली, चुटकी, ताली, चुटकी... अब क्या आएगा?'",
    handsOnActivityEn: "Table challenge: arrange 6 bottle caps or fallen leaves into Red-Yellow-Red-Yellow strips.",
    handsOnActivityHi: "टेबल पर 6 ढक्कन या पत्तों से लाल-पीला-लाल-पीला पैटर्न बनाएँ।",
    recapQuestionEn: "Say our AB chant together as I point across the board!",
    recapQuestionHi: "बोर्ड पर देखते हुए पैटर्न का गीत सब साथ बोलें!",
    observationGuidanceEn: "Observe whether child copies alternation independently after the first pair.",
    durationMin: 25,
    language: "bilingual",
    interactionMode: "both",
    gameSlug: "colour-patterns",
    enabledSteps: ["teacher-intro", "whole-class", "interactive-game", "hands-on-activity", "teacher-reflection"],
  },
  {
    id: "lesson-p2-phonics-proposed",
    curriculumLevel: "Preschool-II",
    weekRange: "Weeks 7–10 (Proposed)",
    sourceDoc: "Game Lab Proposed Extension",
    sourcePage: "Proposed L2 Bridge",
    isSourcePrescribed: false,
    developmentalGoal: "EC",
    curricularGoal: "CG-11",
    competencyCode: "C-11.1",
    outcomeCode: "P2-LIT-PHONICS",
    themeId: "english-letters",
    titleEn: "Letter Sounds Picnic (A–M Phonics)",
    titleHi: "अंग्रेज़ी अक्षर-ध्वनि पिकनिक",
    learningObjectiveEn: "Connect spoken initial phoneme /æ/, /b/, /k/ to letter shapes using picture clues.",
    learningObjectiveHi: "चित्रों की मदद से अंग्रेज़ी अक्षरों की प्रारंभिक ध्वनि पहचानना।",
    materialsEn: "Flashcards with large tactile letters & real classroom basket items (apple, ball, cup)",
    teacherPrepEn: "Keep an apple, toy ball, and paper cup inside a covered mystery basket.",
    introPromptEn: "Pull out Apple slowly: 'Listen carefully... /æ/ /æ/ apple! Which letter makes /æ/?'",
    introPromptHi: "टोकरी से सेब निकालें: 'ध्यान से सुनें /ऐ/ ऐपल! कौन-सा अक्षर यह आवाज़ देता है?'",
    handsOnActivityEn: "Pass mystery bag around circle: child pulls object, says initial sound, places under letter mat.",
    handsOnActivityHi: "जादुई थैले से वस्तु निकालकर उसकी पहली आवाज़ बोलें और अक्षर कार्ड पर रखें।",
    recapQuestionEn: "All friends whose name starts with /a/ or /s/ stand and wave!",
    recapQuestionHi: "जिनका नाम इस ध्वनि से शुरू होता है वे हाथ हिलाकर मुस्कुराएँ!",
    observationGuidanceEn: "Record phonological sound awareness separately from letter-name memorisation.",
    durationMin: 25,
    language: "en",
    interactionMode: "both",
    gameSlug: "phonics-letter-sounds",
    enabledSteps: ["teacher-intro", "audio-pronunciation", "interactive-game", "hands-on-activity", "recap", "teacher-reflection"],
  },
  {
    id: "lesson-p2-magnet-lab-proposed",
    curriculumLevel: "Preschool-II",
    weekRange: "Weeks 35–36 (Proposed)",
    sourceDoc: "Game Lab Proposed Extension",
    sourcePage: "Proposed Discovery",
    isSourcePrescribed: false,
    developmentalGoal: "IL",
    curricularGoal: "CG-7",
    competencyCode: "C-7.3",
    outcomeCode: "P2-SCI-PREDICT",
    themeId: "scientific-experiments",
    titleEn: "Magnet Magic: Predict Before Testing",
    titleHi: "चुंबक जादू: अनुमान और प्रयोग",
    learningObjectiveEn: "Predict aloud whether steel spoon, wooden block, paper clip, or cloth sticks to a magnet.",
    learningObjectiveHi: "पहले अनुमान लगाना कि स्टील चम्मच, लकड़ी, क्लिप या कपड़े में से कौन चुंबक से चिपकेगा।",
    materialsEn: "1 safe classroom bar magnet, steel spoon, paper clip, wooden block, crayon, cloth piece",
    teacherPrepEn: "Check all test objects for sharp edges; place on sorting tray.",
    introPromptEn: "Raise thumb up if you think the spoon will jump to the magnet! Why do you think so?",
    introPromptHi: "अंगूठा ऊपर करें अगर आपको लगता है चम्मच चुंबक से चिपकेगा! ऐसा क्यों लगता है?",
    handsOnActivityEn: "Small-group discovery tray: test each real item with classroom magnet after predicting.",
    handsOnActivityHi: "छोटे समूह में हर वस्तु को पहले बोलकर फिर असली चुंबक से परखें।",
    recapQuestionEn: "Did wood stick? Did steel paper-clip stick? Let's say our discovery rule!",
    recapQuestionHi: "क्या लकड़ी चिपकी? क्या पेपर क्लिप चिपका? निष्कर्ष बोलें!",
    observationGuidanceEn: "Note child curiosity, prediction reasoning, and respect for real evidence.",
    durationMin: 30,
    language: "bilingual",
    interactionMode: "both",
    gameSlug: "metal-or-not",
    enabledSteps: ["teacher-intro", "visual-explanation", "whole-class", "interactive-game", "hands-on-activity", "teacher-reflection"],
  },
];

/**
 * Recommends lessons for a teacher's class strictly using curriculum level,
 * competency mapping, and learning objective alignment — never superficial title overlap.
 */
export function getLessonRecommendationsForClass(input: {
  curriculumLevel: CurriculumLevel;
  lessons?: readonly LessonPlanRecord[] | undefined;
  coveredOutcomes?: ReadonlySet<string> | undefined;
}): readonly {
  lesson: LessonPlanRecord;
  reasonEn: string;
  reasonHi: string;
  isUncoveredOutcome: boolean;
}[] {
  const pool = input.lessons ?? DEFAULT_CURRICULUM_LESSONS;
  const matched = pool.filter((lesson) => {
    if (input.curriculumLevel === "Preschool-I") {
      return lesson.curriculumLevel === "Preschool-I";
    }
    return lesson.curriculumLevel === "Preschool-II" || lesson.isSourcePrescribed;
  });

  return matched
    .map((lesson) => {
      const isUncovered = input.coveredOutcomes
        ? !input.coveredOutcomes.has(lesson.outcomeCode)
        : true;
      return {
        lesson,
        isUncoveredOutcome: isUncovered,
        reasonEn: lesson.isSourcePrescribed
          ? `Syllabus ${lesson.sourcePage} (${lesson.competencyCode} · ${lesson.outcomeCode}) — ${lesson.learningObjectiveEn}`
          : `Proposed ${lesson.curriculumLevel} bridge (${lesson.competencyCode}) — ${lesson.learningObjectiveEn}`,
        reasonHi: lesson.isSourcePrescribed
          ? `पाठ्यक्रम ${lesson.sourcePage} (${lesson.competencyCode}) — ${lesson.learningObjectiveHi}`
          : `प्रस्तावित ${lesson.curriculumLevel} विस्तार — ${lesson.learningObjectiveHi}`,
      };
    })
    .sort((a, b) => Number(b.isUncoveredOutcome) - Number(a.isUncoveredOutcome));
}

export type EvidencePipelineSummary = {
  totalOutcomesMappedToGames: number;
  outcomesPlannedInLessons: number;
  lessonsPresentedInClassroom: number;
  sessionsWithParticipationRecorded: number;
  observationsOrPortfoliosRecorded: number;
  outcomesDemonstratedByTeacher: number;
};

/**
 * Strictly separates the 6 distinct reporting states required by Part 15:
 * 1. Mapped to activity  2. Assigned/planned  3. Presented to class
 * 4. Participation recorded  5. Teacher evidence recorded  6. Teacher assessment updated.
 */
export function computeEvidencePipelineStages(input: {
  mappedOutcomeCount: number;
  lessonPlans: readonly LessonPlanRecord[];
  sessions: readonly { completed?: boolean; gameSlug?: string; accuracyPct?: number }[];
  observations: readonly { status?: ObservationStatus | undefined; rating?: string | undefined; note?: string | undefined }[];
  portfolioCount: number;
}): EvidencePipelineSummary {
  const uniquePlannedOutcomes = new Set(input.lessonPlans.map((l) => l.outcomeCode)).size;
  const presentedSessions = input.sessions.length;
  const participatedCount = input.sessions.filter((s) => Boolean(s.completed) || (s.accuracyPct ?? 0) > 0).length;
  const evidenceRecorded = input.observations.length + input.portfolioCount;
  const assessmentUpdated = input.observations.filter(
    (o) =>
      o.status === "demonstrated" ||
      o.status === "needs_opportunities" ||
      o.rating === "consistent",
  ).length;

  return {
    totalOutcomesMappedToGames: input.mappedOutcomeCount,
    outcomesPlannedInLessons: uniquePlannedOutcomes,
    lessonsPresentedInClassroom: presentedSessions,
    sessionsWithParticipationRecorded: participatedCount,
    observationsOrPortfoliosRecorded: evidenceRecorded,
    outcomesDemonstratedByTeacher: assessmentUpdated,
  };
}
