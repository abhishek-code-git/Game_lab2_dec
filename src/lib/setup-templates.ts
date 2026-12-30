import type {
  ComplianceDoc,
  EnvironmentArea,
  EquipmentItem,
  FacilityRecord,
} from "@/lib/setup-planner";

/**
 * Master School Setup & Readiness Templates shared from the Main Admin side
 * to every branch (just like master games & curriculum — zero extra SQL
 * migrations needed inside each Branch database).
 *
 * Every template starts with honest uncompleted status (`not_started` / `planned` /
 * `qty_available: 0`) so completion percentages remain 100% real until an Owner
 * updates their actual progress.
 */

export function buildRecommendedEnvironments(): EnvironmentArea[] {
  const now = new Date().toISOString();
  const defs: Array<{
    key: string;
    name: string;
    ambience: string;
    palette: string;
    lighting: string;
    layout: string;
    hygiene: string;
    access: string;
    checks: string[];
  }> = [
    {
      key: "entrance-reception",
      name: "Entrance & Reception",
      ambience: "Warm, reassuring arrival space showcasing student artwork and clear school identity.",
      palette: "Navy (#1E325C) accent, soft ivory walls, light oak wood",
      lighting: "Bright natural daylight at entry with glare-free warm LED ceiling lights",
      layout: "Clear drop-off pathway, low welcome board, visitor sign-in desk, seating bench",
      hygiene: "Hand-sanitising stand and washable entrance mat",
      access: "Step-free ramp or wide unobstructed doorway with clear directional signs",
      checks: ["Clear school name & crest signage", "Visitor logbook & entry gate", "Waiting bench for parents"],
    },
    {
      key: "preschool-classrooms",
      name: "Preschool Classrooms",
      ambience: "Calm, clutter-free rooms inviting curiosity, circle time, and joyful play.",
      palette: "Warm off-white walls, soft sage/sky accents, natural wooden tones",
      lighting: "Cross-ventilation, abundant daylight, safe wall/ceiling fans",
      layout: "Child-height open shelves, rounded low tables, soft circle-time rug, smart board",
      hygiene: "Washable matte paint, covered bins, daily floor & toy sanitising",
      access: "Wide walkways between tables, rounded corner guards on edges",
      checks: ["Rounded corners & cushioned edges", "Low shelves within child reach", "Smart board mounted at viewing height"],
    },
    {
      key: "primary-classrooms",
      name: "Primary Classrooms",
      ambience: "Bright, structured learning environment supporting collaboration and focus.",
      palette: "Soft cream walls, teal display boards, warm wood desks",
      lighting: "Balanced natural light without screen glare, comfortable cooling",
      layout: "Flexible group seating, tidy bag cubbies, display wall for children's work",
      hygiene: "Accessible dustbins and well-maintained flooring",
      access: "Clear aisles and accessible seating arrangement",
      checks: ["Ergonomic seating per age group", "Display board for student work"],
    },
    {
      key: "learning-corners",
      name: "Learning Corners",
      ambience: "Dedicated discovery nooks for language, blocks, sensory play, and art.",
      palette: "Neutral backdrops so learning materials stand out clearly",
      lighting: "Soft overhead lighting near each corner",
      layout: "Clearly separated low trays, labelled baskets with picture cues",
      hygiene: "Easy-to-wipe mats and labelled storage boxes",
      access: "Low tables and floor cushions suitable for all learners",
      checks: ["Picture-labelled toy baskets", "Dedicated art & sensory tray"],
    },
    {
      key: "library-reading",
      name: "Library / Reading Corner",
      ambience: "Quiet, cosy book nook encouraging daily English and Hindi storytelling.",
      palette: "Soft linen, sage green, warm amber reading tones",
      lighting: "Warm diffused lighting with natural window light",
      layout: "Front-facing low book racks, floor rug, washable cushions",
      hygiene: "Regular dusting and clean washable cushion covers",
      access: "Open floor entry with picture books at eye level",
      checks: ["Front-facing low bookshelves", "Bilingual board & picture books"],
    },
    {
      key: "indoor-activity",
      name: "Indoor Activity Area",
      ambience: "Safe, energetic room for music, rhythm, gross motor play, and assemblies.",
      palette: "Cheerful muted pastels with clear floor zoning",
      lighting: "Bright even lighting and good air circulation",
      layout: "Interlocking foam mats, soft climbing arch, open movement space",
      hygiene: "Daily wiped soft mats and covered toy storage",
      access: "Padded walls/corners and clear exits",
      checks: ["Cushioned non-slip mats", "Clear movement zone free of sharp edges"],
    },
    {
      key: "outdoor-play",
      name: "Outdoor Play Area",
      ambience: "Fresh-air play zone supporting balance, running, climbing, and nature curiosity.",
      palette: "Natural greenery, soft turf, warm timber play structures",
      lighting: "Shaded play zones protecting children from harsh midday sun",
      layout: "Soft turf/sand surfacing, smooth-edge slides, trike path, garden planters",
      hygiene: "Covered sandpit, daily debris check before arrival",
      access: "Safe gated perimeter and shaded parent/staff supervision bench",
      checks: ["Gated secure perimeter", "Soft impact-absorbing ground surface"],
    },
    {
      key: "corridors-common",
      name: "Corridors & Common Spaces",
      ambience: "Bright, navigable pathways connecting classrooms calmly and safely.",
      palette: "Light neutral walls with soft colour-coded room signs",
      lighting: "Even lighting with emergency exit signage",
      layout: "Unobstructed walkways, low handrails, neat shoe/bag racks",
      hygiene: "Anti-slip flooring kept dry and clean",
      access: "No loose cables, clutter, or protruding objects",
      checks: ["Anti-slip clean flooring", "Clear room & exit signage"],
    },
    {
      key: "washrooms",
      name: "Washrooms & Handwash Area",
      ambience: "Fresh, welcoming, child-friendly hygiene space building independence.",
      palette: "Clean white/aqua tiles with bright hygienic finish",
      lighting: "Bright lighting and active exhaust ventilation",
      layout: "Child-sized toilets, low sinks, mirror and liquid soap at child height",
      hygiene: "Non-slip tiles, frequent cleaning log, lidded bins, paper/towel station",
      access: "Support rails and outward-opening safe latches",
      checks: ["Non-slip tiles", "Child-height sinks & soap dispensers", "Posted cleaning log"],
    },
    {
      key: "staff-areas",
      name: "Staff Areas & Office",
      ambience: "Calm, organised workspace for lesson planning, records, and breaks.",
      palette: "Calm slate, crisp white, warm wood desk",
      lighting: "Comfortable task lighting and ventilation",
      layout: "Secure file cabinet, teacher table, first-aid station, snack corner",
      hygiene: "Clean drinking water and tidy pantry surface",
      access: "Locked storage for cleaning supplies and medicines away from children",
      checks: ["Locked cabinet for school records", "Emergency contact board"],
    },
  ];

  return defs.map((d) => ({
    id: `env-${d.key}`,
    area_key: d.key,
    area_name: d.name,
    ambience_description: d.ambience,
    colour_palette: d.palette,
    lighting_ventilation: d.lighting,
    furniture_layout: d.layout,
    cleanliness_hygiene: d.hygiene,
    accessibility_notes: d.access,
    reference_image_urls: [],
    status: "not_started",
    checklist: d.checks.map((label, idx) => ({ id: `${d.key}-c${idx}`, label, done: false })),
    notes: "",
    next_action: "",
    updated_at: now,
  }));
}

export function buildRecommendedFacilities(): FacilityRecord[] {
  const now = new Date().toISOString();
  const defs: Array<{
    id: string;
    name: string;
    category: FacilityRecord["category"];
    req: FacilityRecord["requirement_type"];
    qty: number;
    capacity: string;
    notes: string;
  }> = [
    { id: "fac-classrooms", name: "Stage-wise Classrooms (Toddler – Pre Primary)", category: "classrooms", req: "franchise", qty: 5, capacity: "15–20 children each", notes: "Flexible space for circle time, art, and play." },
    { id: "fac-reception", name: "Reception & Parent Waiting Area", category: "reception_admin", req: "franchise", qty: 1, capacity: "6–8 parents", notes: "Welcoming desk, visitor log, display board." },
    { id: "fac-washrooms", name: "Child-sized Washrooms & Handwash Stations", category: "washrooms", req: "franchise", qty: 2, capacity: "", notes: "Non-slip tiles, soap dispensers at child height." },
    { id: "fac-play-indoor", name: "Indoor Activity & Motor-Skills Zone", category: "play_areas", req: "franchise", qty: 1, capacity: "", notes: "Cushioned flooring for safe active play." },
    { id: "fac-play-outdoor", name: "Outdoor Play Area / Turf Setback", category: "play_areas", req: "optional", qty: 1, capacity: "", notes: "Shaded outdoor zone for gross motor play." },
    { id: "fac-water", name: "Filtered Drinking Water Station", category: "drinking_water", req: "franchise", qty: 1, capacity: "", notes: "Regularly serviced purifier with clean tumblers." },
    { id: "fac-library", name: "Reading Corner / Mini Library", category: "library", req: "franchise", qty: 1, capacity: "", notes: "Front-facing racks with bilingual board books." },
    { id: "fac-sickbay", name: "Rest Area / Sick Bay", category: "other", req: "franchise", qty: 1, capacity: "1 clean bed", notes: "Calm resting space until parent pickup." },
    { id: "fac-cctv", name: "CCTV & Secure Entry Gate", category: "technology", req: "franchise", qty: 1, capacity: "", notes: "Monitored entrance and common spaces." },
    { id: "fac-staffroom", name: "Staff Room & Planning Desk", category: "staff_facilities", req: "optional", qty: 1, capacity: "", notes: "Lesson prep table and teacher rest area." },
    { id: "fac-storage", name: "Material & Cleaning Storage", category: "storage", req: "franchise", qty: 1, capacity: "", notes: "Locked storage out of children's reach." },
    { id: "fac-access", name: "Step-free Entry / Accessibility Ramp", category: "accessibility", req: "optional", qty: 1, capacity: "", notes: "Supports inclusive arrival for all families." },
  ];

  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    requirement_type: d.req,
    status: "planned",
    quantity: d.qty,
    capacity: d.capacity,
    location: "",
    responsible_person: "",
    notes: d.notes,
    photo_url: null,
    document_url: null,
    archived: false,
    updated_at: now,
  }));
}

export function buildRecommendedEquipment(): EquipmentItem[] {
  const now = new Date().toISOString();
  const defs: Array<{
    id: string;
    name: string;
    category: EquipmentItem["category"];
    qty: number;
    spec: string;
    room: string;
  }> = [
    { id: "eq-tables", name: "Child-sized Rounded Tables", category: "classroom_furniture", qty: 10, spec: "Smooth rounded edges, washable top", room: "Classrooms" },
    { id: "eq-chairs", name: "Child-sized Lightweight Chairs", category: "classroom_furniture", qty: 40, spec: "Age-appropriate seat height", room: "Classrooms" },
    { id: "eq-cubbies", name: "Low Bag & Shoe Cubbies", category: "classroom_furniture", qty: 5, spec: "Child-height open shelves", room: "Classrooms" },
    { id: "eq-smartboard", name: "Interactive Smart Board / Display", category: "computers_av", qty: 1, spec: "Used for Centennial Discovery & Play Hub", room: "Shared Activity / Class" },
    { id: "eq-mont-blocks", name: "Wooden Blocks & Stacking Towers", category: "puzzles_manipulatives", qty: 5, spec: "Smooth non-toxic finish", room: "Learning Corners" },
    { id: "eq-puzzles", name: "Peg Puzzles & Shape Sorters", category: "puzzles_manipulatives", qty: 15, spec: "Assorted themes (animals, shapes, Hindi/EN)", room: "Learning Corners" },
    { id: "eq-beads", name: "Lacing Beads & Fine-Motor Trays", category: "preschool_materials", qty: 10, spec: "Large child-safe pieces", room: "Pre School 1 & 2" },
    { id: "eq-books", name: "Bilingual EN/HI Picture & Board Books", category: "books_reading", qty: 40, spec: "Sturdy age-appropriate stories", room: "Library / Reading Corner" },
    { id: "eq-art", name: "Non-toxic Crayons, Paints & Clay Set", category: "art_craft", qty: 5, spec: "Washable, safety-certified supplies", room: "Art & Craft" },
    { id: "eq-music", name: "Rhythm Instruments Kit", category: "educational_toys", qty: 2, spec: "Shakers, tambourines, xylophone, soft drum", room: "Indoor Activity" },
    { id: "eq-mats", name: "Interlocking Soft Foam Mats", category: "sports_outdoor", qty: 2, spec: "Non-slip cushioned floor sets", room: "Indoor Activity" },
    { id: "eq-outdoor", name: "Outdoor Slide / Trike / Balance Beam", category: "sports_outdoor", qty: 1, spec: "Age-appropriate smooth-edge set", room: "Outdoor Play Area" },
    { id: "eq-flashcards", name: "Phonics, Hindi Swar & Number Flashcards", category: "teaching_aids", qty: 5, spec: "Large laminated classroom cards", room: "Classrooms" },
    { id: "eq-firstaid", name: "Stocked First-Aid Kit", category: "safety_first_aid", qty: 2, spec: "Check expiry dates monthly", room: "Office & Play Zone" },
    { id: "eq-extinguisher", name: "Fire Extinguishers (ABC Type)", category: "safety_first_aid", qty: 2, spec: "Wall-mounted, service tag active", room: "Corridor & Office" },
    { id: "eq-hygiene", name: "Child-safe Cleaning & Handwash Kit", category: "cleaning_hygiene", qty: 1, spec: "Stored strictly locked away from children", room: "Storage" },
  ];

  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    specification: d.spec,
    qty_required: d.qty,
    qty_available: 0,
    qty_ordered: 0,
    qty_received: 0,
    verified: false,
    estimated_cost: null,
    actual_cost: null,
    supplier_name: "",
    supplier_contact: "",
    room_department: d.room,
    notes: "Shared starter recommendation — edit quantities to match your branch.",
    document_url: null,
    archived: false,
    updated_at: now,
  }));
}

export function buildRecommendedCompliance(): ComplianceDoc[] {
  const now = new Date().toISOString();
  const defs: Array<{
    id: string;
    name: string;
    category: ComplianceDoc["category"];
    app: ComplianceDoc["applicability"];
    notes: string;
  }> = [
    { id: "cmp-fire", name: "Fire Safety Equipment & Exit Plan", category: "fire_emergency", app: "recommended", notes: "Confirm local fire NOC requirements with your city authority." },
    { id: "cmp-building", name: "Building / Premises Safety Certificate", category: "building_premises", app: "recommended", notes: "Verify applicability for your state and property type." },
    { id: "cmp-lease", name: "Property Lease / Ownership Documentation", category: "building_premises", app: "recommended", notes: "Keep signed copies accessible for inspections." },
    { id: "cmp-health", name: "Water Quality & Sanitation Records", category: "health_hygiene", app: "recommended", notes: "Log periodic water purifier servicing and washroom checks." },
    { id: "cmp-liability", name: "Public Liability & Campus Insurance", category: "insurance", app: "recommended", notes: "Recommended protection for premises, staff, and visiting families." },
    { id: "cmp-student-ins", name: "Student Accident / Medical Insurance", category: "insurance", app: "optional", notes: "Optional extra cover during school hours and events." },
    { id: "cmp-staff", name: "Staff Background & Health Verification", category: "statutory_approvals", app: "recommended", notes: "Keep signed staff verification records securely in school files." },
    { id: "cmp-pickup", name: "Authorised Parent / Guardian Pickup Policy", category: "other", app: "recommended", notes: "ID card or pickup authorisation register at dispersal." },
  ];

  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    applicability: d.app,
    status: "not_started",
    responsible_person: "",
    issue_date: null,
    expiry_date: null,
    reminder_date: null,
    document_path: null,
    document_name: null,
    notes: d.notes,
    history: [],
    updated_at: now,
  }));
}
