import { getActiveBranchConfig, supabase } from "@/integrations/supabase/client";

/* -------------------------------------------------------------------------- */
/*                               Shared Types                                 */
/* -------------------------------------------------------------------------- */

export type ReadinessStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "needs_attention";

export type GalleryCategory =
  | "exterior"
  | "campus_landscaping"
  | "reception"
  | "preschool_classrooms"
  | "primary_classrooms"
  | "library_reading"
  | "activity_spaces"
  | "playgrounds_outdoor"
  | "corridors_common"
  | "washrooms_hygiene"
  | "furniture_interior"
  | "signage_identity";

export type GalleryItem = {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  item_type: "inspiration" | "campus";
  image_path: string | null;
  image_url: string;
  notes: string;
  is_shortlisted: boolean;
  is_builtin: boolean;
  created_at: string;
  updated_at: string;
};

export type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type EnvironmentArea = {
  id: string;
  area_key: string;
  area_name: string;
  ambience_description: string;
  colour_palette: string;
  lighting_ventilation: string;
  furniture_layout: string;
  cleanliness_hygiene: string;
  accessibility_notes: string;
  reference_image_urls: string[];
  status: ReadinessStatus;
  checklist: ChecklistItem[];
  notes: string;
  next_action: string;
  updated_at: string;
};

export type FacilityCategory =
  | "classrooms"
  | "reception_admin"
  | "library"
  | "activity_multipurpose"
  | "play_areas"
  | "staff_facilities"
  | "washrooms"
  | "drinking_water"
  | "storage"
  | "technology"
  | "accessibility"
  | "other";

export type FacilityRecord = {
  id: string;
  name: string;
  category: FacilityCategory;
  requirement_type: "statutory" | "franchise" | "optional";
  status: "planned" | "available" | "under_development" | "unavailable";
  quantity: number;
  capacity: string;
  location: string;
  responsible_person: string;
  notes: string;
  photo_url: string | null;
  document_url: string | null;
  archived: boolean;
  updated_at: string;
};

export type EquipmentCategory =
  | "classroom_furniture"
  | "preschool_materials"
  | "books_reading"
  | "puzzles_manipulatives"
  | "art_craft"
  | "educational_toys"
  | "sports_outdoor"
  | "teaching_aids"
  | "computers_av"
  | "safety_first_aid"
  | "cleaning_hygiene"
  | "other";

export type EquipmentItem = {
  id: string;
  name: string;
  category: EquipmentCategory;
  specification: string;
  qty_required: number;
  qty_available: number;
  qty_ordered: number;
  qty_received: number;
  verified: boolean;
  estimated_cost: number | null;
  actual_cost: number | null;
  supplier_name: string;
  supplier_contact: string;
  room_department: string;
  notes: string;
  document_url: string | null;
  archived: boolean;
  updated_at: string;
};

export type ComplianceCategory =
  | "fire_emergency"
  | "building_premises"
  | "statutory_approvals"
  | "health_hygiene"
  | "insurance"
  | "inspections_renewals"
  | "other";

export type ComplianceStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "verified"
  | "expiring_soon"
  | "expired"
  | "not_applicable";

export type ComplianceHistoryEntry = {
  at: string;
  note: string;
};

export type ComplianceDoc = {
  id: string;
  name: string;
  category: ComplianceCategory;
  applicability: "mandatory" | "recommended" | "optional" | "not_applicable";
  status: ComplianceStatus;
  responsible_person: string;
  issue_date: string | null;
  expiry_date: string | null;
  reminder_date: string | null;
  document_path: string | null;
  document_name: string | null;
  notes: string;
  history: ComplianceHistoryEntry[];
  updated_at: string;
};

export type SetupPlannerBundle = {
  storageMode: "supabase" | "local";
  notice?: string;
  gallery: GalleryItem[];
  environments: EnvironmentArea[];
  facilities: FacilityRecord[];
  equipment: EquipmentItem[];
  compliance: ComplianceDoc[];
};

/* -------------------------------------------------------------------------- */
/*                                 Catalogs                                   */
/* -------------------------------------------------------------------------- */

export const GALLERY_CATEGORIES: ReadonlyArray<{ id: GalleryCategory; label: string }> = [
  { id: "exterior", label: "School Exterior & Entrance" },
  { id: "campus_landscaping", label: "Campus & Landscaping" },
  { id: "reception", label: "Reception & Waiting Area" },
  { id: "preschool_classrooms", label: "Preschool Classrooms" },
  { id: "primary_classrooms", label: "Primary Classrooms" },
  { id: "library_reading", label: "Library & Reading Areas" },
  { id: "activity_spaces", label: "Activity & Learning Spaces" },
  { id: "playgrounds_outdoor", label: "Playgrounds & Outdoor Areas" },
  { id: "corridors_common", label: "Corridors & Common Spaces" },
  { id: "washrooms_hygiene", label: "Washrooms & Hygiene Areas" },
  { id: "furniture_interior", label: "Furniture & Interior Design" },
  { id: "signage_identity", label: "Signage & School Identity" },
];

export const FACILITY_CATEGORIES: ReadonlyArray<{ id: FacilityCategory; label: string }> = [
  { id: "classrooms", label: "Classrooms" },
  { id: "reception_admin", label: "Reception & Administration" },
  { id: "library", label: "Library" },
  { id: "activity_multipurpose", label: "Activity & Multipurpose Rooms" },
  { id: "play_areas", label: "Indoor & Outdoor Play Areas" },
  { id: "staff_facilities", label: "Staff Facilities" },
  { id: "washrooms", label: "Washrooms" },
  { id: "drinking_water", label: "Drinking Water" },
  { id: "storage", label: "Storage" },
  { id: "technology", label: "Technology Facilities" },
  { id: "accessibility", label: "Accessibility Provisions" },
  { id: "other", label: "Other Facilities" },
];

export const EQUIPMENT_CATEGORIES: ReadonlyArray<{ id: EquipmentCategory; label: string }> = [
  { id: "classroom_furniture", label: "Classroom Furniture" },
  { id: "preschool_materials", label: "Preschool Learning Materials" },
  { id: "books_reading", label: "Books & Reading Resources" },
  { id: "puzzles_manipulatives", label: "Puzzles & Manipulatives" },
  { id: "art_craft", label: "Art & Craft Supplies" },
  { id: "educational_toys", label: "Educational Toys" },
  { id: "sports_outdoor", label: "Sports & Outdoor Play" },
  { id: "teaching_aids", label: "Teaching Aids" },
  { id: "computers_av", label: "Computers & Audiovisual" },
  { id: "safety_first_aid", label: "Safety & First-Aid Supplies" },
  { id: "cleaning_hygiene", label: "Cleaning & Hygiene Supplies" },
  { id: "other", label: "Other School Equipment" },
];

export const COMPLIANCE_CATEGORIES: ReadonlyArray<{ id: ComplianceCategory; label: string }> = [
  { id: "fire_emergency", label: "Fire & Emergency Safety" },
  { id: "building_premises", label: "Building & Premises Docs" },
  { id: "statutory_approvals", label: "Statutory Approvals" },
  { id: "health_hygiene", label: "Health, Hygiene & Sanitation" },
  { id: "insurance", label: "Insurance Policies" },
  { id: "inspections_renewals", label: "Inspections & Renewals" },
  { id: "other", label: "Other Requirements" },
];

export const DEFAULT_ENVIRONMENT_AREAS: ReadonlyArray<{ area_key: string; area_name: string }> = [
  { area_key: "entrance-reception", area_name: "Entrance & Reception" },
  { area_key: "preschool-classrooms", area_name: "Preschool Classrooms" },
  { area_key: "primary-classrooms", area_name: "Primary Classrooms" },
  { area_key: "learning-corners", area_name: "Learning Corners" },
  { area_key: "library-reading", area_name: "Library / Reading Corner" },
  { area_key: "indoor-activity", area_name: "Indoor Activity Area" },
  { area_key: "outdoor-play", area_name: "Outdoor Play Area" },
  { area_key: "corridors-common", area_name: "Corridors & Common Spaces" },
  { area_key: "washrooms", area_name: "Washrooms & Handwash Area" },
  { area_key: "staff-areas", area_name: "Staff Areas & Office" },
];

/**
 * Only verified real asset files located inside `public/images/campus/`.
 * Clearly marked `is_builtin: true` so Owners distinguish bundled references
 * from photos they upload for their own campus.
 */
export const BUILTIN_GALLERY_ITEMS: ReadonlyArray<GalleryItem> = [
  {
    id: "builtin-concept-classroom",
    title: "Montessori Classroom Concept",
    description: "Daylight-filled room with low shelving, rounded tables, circle-time rug, and child-height smart board.",
    category: "preschool_classrooms",
    item_type: "inspiration",
    image_path: null,
    image_url: "/images/campus/concept-classroom.jpg",
    notes: "Optional layout inspiration — adapt to actual room dimensions.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-concept-play-area",
    title: "Indoor Play & Motor-Skills Zone",
    description: "Cushioned foam flooring, pretend-play nook, balance beam, climbing arch, and soft ball pit.",
    category: "activity_spaces",
    item_type: "inspiration",
    image_path: null,
    image_url: "/images/campus/concept-play-area.jpg",
    notes: "Optional inspiration for active indoor motor play.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-01",
    title: "Classic Terracotta & Emerald Portico",
    description: "Shaded campus portico framed with greenery.",
    category: "campus_landscaping",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-01.jpg",
    notes: "Reference campus photo.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-02",
    title: "Gated Entry — Navy & Crimson Branding",
    description: "Secure gated entrance styled in Centennial Navy and Crimson.",
    category: "signage_identity",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-02.jpg",
    notes: "Reference signage & entry gate.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-03",
    title: "Honeycomb Exterior Facade",
    description: "Bright exterior facade with recognisable geometric branding.",
    category: "exterior",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-03.jpg",
    notes: "Reference campus exterior.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-04",
    title: "Shaded Canopy Entrance",
    description: "Protected arrival canopy for comfortable parent drop-off.",
    category: "exterior",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-04.jpg",
    notes: "Reference entrance canopy.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-05",
    title: "White Facade with Colour Accents",
    description: "Crisp white building front with subtle primary-colour accents.",
    category: "exterior",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-05.jpg",
    notes: "Reference campus exterior.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-06",
    title: "Multi-Storey Preschool Wing",
    description: "Street-level preschool and day-care wing branding.",
    category: "signage_identity",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-06.jpg",
    notes: "Reference multi-storey campus.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-07",
    title: "High-Visibility Crest Portico",
    description: "Welcoming entrance portico featuring school crest signage.",
    category: "signage_identity",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-07.jpg",
    notes: "Reference signage.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-08",
    title: "Bright White Academic Block",
    description: "Multi-level white building with shaded arrival porch.",
    category: "exterior",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-08.jpg",
    notes: "Reference building.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-09",
    title: "Arched Welcome Gate & Planters",
    description: "Warm arched entry framed with greenery.",
    category: "campus_landscaping",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-09.jpg",
    notes: "Reference landscaping & gate.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-10",
    title: "Geometric Entry Wall",
    description: "Clean geometric colour blocking at main entry.",
    category: "signage_identity",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-10.jpg",
    notes: "Reference facade identity.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "builtin-campus-11",
    title: "Urban Studio Turf Setback",
    description: "Protected green-turf entry area suited for compact urban plots.",
    category: "playgrounds_outdoor",
    item_type: "campus",
    image_path: null,
    image_url: "/images/campus/campus-11.jpg",
    notes: "Reference urban outdoor setback.",
    is_shortlisted: false,
    is_builtin: true,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
];

/* -------------------------------------------------------------------------- */
/*                       Pure Derived Calculations                            */
/* -------------------------------------------------------------------------- */

export function computeEquipmentMetrics(item: EquipmentItem): {
  remaining: number;
  status: "verified" | "received" | "ordered" | "partial" | "needed";
} {
  const secured = Math.max(0, item.qty_available) + Math.max(0, item.qty_received);
  const remaining = Math.max(0, item.qty_required - secured);
  if (item.verified && remaining === 0) return { remaining: 0, status: "verified" };
  if (item.qty_required > 0 && remaining === 0) return { remaining: 0, status: "received" };
  if (item.qty_ordered > 0) return { remaining, status: "ordered" };
  if (secured > 0) return { remaining, status: "partial" };
  return { remaining, status: "needed" };
}

export function computeComplianceStatus(doc: ComplianceDoc): ComplianceStatus {
  if (doc.applicability === "not_applicable" || doc.status === "not_applicable") {
    return "not_applicable";
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (doc.expiry_date) {
    const exp = new Date(`${doc.expiry_date}T00:00:00`);
    if (!Number.isNaN(exp.getTime())) {
      const diffDays = Math.floor((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) return "expired";
      if (diffDays <= 30) return "expiring_soon";
    }
  }
  if (doc.reminder_date && doc.status !== "verified") {
    const rem = new Date(`${doc.reminder_date}T00:00:00`);
    if (!Number.isNaN(rem.getTime()) && rem.getTime() <= today.getTime()) {
      return "expiring_soon";
    }
  }
  return doc.status;
}

export type SectionSummary = {
  id: "gallery" | "environment" | "facilities" | "equipment" | "safety";
  number: string;
  title: string;
  href: string;
  description: string;
  status: ReadinessStatus;
  progress: number;
  detailLabel: string;
};

export type ReadinessSummary = {
  overallPct: number;
  sections: SectionSummary[];
  nextAction: { label: string; href: string; reason: string };
};

function deriveStatus(pct: number, hasItems: boolean, hasAttention = false): ReadinessStatus {
  if (hasAttention) return "needs_attention";
  if (!hasItems || pct === 0) return "not_started";
  if (pct >= 100) return "completed";
  return "in_progress";
}

export function computeReadinessSummary(bundle: SetupPlannerBundle): ReadinessSummary {
  // 1. Gallery (tracks shortlisted/uploaded planning progress honestly)
  const uploadedCount = bundle.gallery.filter((g) => !g.is_builtin).length;
  const shortlistedCount = bundle.gallery.filter((g) => g.is_shortlisted).length;
  const galleryDone = uploadedCount > 0 || shortlistedCount > 0;
  const galleryPct = Math.min(100, (uploadedCount > 0 ? 50 : 0) + (shortlistedCount > 0 ? 50 : 0));

  // 2. Environment areas
  const envTotal = bundle.environments.length;
  const envDone = bundle.environments.filter((e) => e.status === "completed").length;
  const envAttention = bundle.environments.some((e) => e.status === "needs_attention");
  const envStarted = bundle.environments.some((e) => e.status !== "not_started");
  const envPct = envTotal > 0 ? Math.round((envDone / envTotal) * 100) : 0;

  // 3. Facilities (non-archived)
  const activeFac = bundle.facilities.filter((f) => !f.archived);
  const facDone = activeFac.filter((f) => f.status === "available").length;
  const facAttention = activeFac.some((f) => f.status === "unavailable" && f.requirement_type === "statutory");
  const facPct = activeFac.length > 0 ? Math.round((facDone / activeFac.length) * 100) : 0;

  // 4. Equipment (non-archived)
  const activeEq = bundle.equipment.filter((e) => !e.archived);
  const eqDone = activeEq.filter((e) => {
    const m = computeEquipmentMetrics(e);
    return m.status === "verified" || m.status === "received";
  }).length;
  const eqPct = activeEq.length > 0 ? Math.round((eqDone / activeEq.length) * 100) : 0;

  // 5. Safety, Licensing & Insurance
  const applicableDocs = bundle.compliance.filter(
    (d) => computeComplianceStatus(d) !== "not_applicable",
  );
  const docVerified = applicableDocs.filter((d) => computeComplianceStatus(d) === "verified").length;
  const docExpired = applicableDocs.filter((d) => computeComplianceStatus(d) === "expired").length;
  const docExpiring = applicableDocs.filter(
    (d) => computeComplianceStatus(d) === "expiring_soon",
  ).length;
  const docPct =
    applicableDocs.length > 0 ? Math.round((docVerified / applicableDocs.length) * 100) : 0;

  const sections: SectionSummary[] = [
    {
      id: "gallery",
      number: "01",
      title: "Ambience & Campus Reference Gallery",
      href: "/owner/setup/gallery",
      description: "Organise campus inspiration photos, actual site images, shortlisted references, and design notes.",
      status: deriveStatus(galleryPct, galleryDone),
      progress: galleryPct,
      detailLabel:
        uploadedCount > 0
          ? `${uploadedCount} uploaded · ${shortlistedCount} shortlisted`
          : shortlistedCount > 0
            ? `${shortlistedCount} shortlisted · ${bundle.gallery.length} total`
            : `${bundle.gallery.length} reference photos ready`,
    },
    {
      id: "environment",
      number: "02",
      title: "School Ambience & Environment",
      href: "/owner/setup/environment",
      description: "Plan colour palettes, lighting, layout, hygiene, accessibility, and checklists room by room.",
      status: deriveStatus(envPct, envStarted, envAttention),
      progress: envPct,
      detailLabel: envTotal > 0 ? `${envDone} of ${envTotal} areas completed` : "No areas configured yet",
    },
    {
      id: "facilities",
      number: "03",
      title: "List of Facilities",
      href: "/owner/setup/facilities",
      description: "Track classrooms, washrooms, play spaces, technology, and accessibility provisions by status.",
      status: deriveStatus(facPct, activeFac.length > 0, facAttention),
      progress: facPct,
      detailLabel: activeFac.length > 0 ? `${facDone} of ${activeFac.length} available` : "No facilities added yet",
    },
    {
      id: "equipment",
      number: "04",
      title: "List of Equipment & Learning Materials",
      href: "/owner/setup/equipment",
      description: "Manage required quantities, orders, deliveries, verification, costs, and suppliers.",
      status: deriveStatus(eqPct, activeEq.length > 0),
      progress: eqPct,
      detailLabel: activeEq.length > 0 ? `${eqDone} of ${activeEq.length} received/verified` : "No items added yet",
    },
    {
      id: "safety",
      number: "05",
      title: "Safety, Licensing & Insurance",
      href: "/owner/setup/safety",
      description: "Track fire safety, premises approvals, sanitation, insurance policies, renewals, and documents.",
      status: deriveStatus(docPct, applicableDocs.length > 0, docExpired > 0 || docExpiring > 0),
      progress: docPct,
      detailLabel:
        applicableDocs.length > 0
          ? docExpired > 0
            ? `${docExpired} expired · ${docVerified}/${applicableDocs.length} verified`
            : docExpiring > 0
              ? `${docExpiring} expiring soon · ${docVerified}/${applicableDocs.length} verified`
              : `${docVerified} of ${applicableDocs.length} verified`
          : "No requirements added yet",
    },
  ];

  // Overall progress averages the 4 operational tracking sections + gallery planning (weighted equally)
  const overallPct = Math.round(
    sections.reduce((acc, s) => acc + s.progress, 0) / sections.length,
  );

  // Genuine next recommended action derived from real incomplete items
  let nextAction: ReadinessSummary["nextAction"];
  if (docExpired > 0) {
    nextAction = {
      label: "Review expired safety documents",
      href: "/owner/setup/safety",
      reason: `${docExpired} compliance document(s) have passed their expiry date.`,
    };
  } else if (docExpiring > 0) {
    nextAction = {
      label: "Renew expiring documents",
      href: "/owner/setup/safety",
      reason: `${docExpiring} compliance document(s) expire within 30 days or reached reminder date.`,
    };
  } else if (envAttention) {
    nextAction = {
      label: "Check environment areas needing attention",
      href: "/owner/setup/environment",
      reason: "One or more rooms are flagged as Needs Attention.",
    };
  } else if (activeFac.length === 0) {
    nextAction = {
      label: "Add your school facilities",
      href: "/owner/setup/facilities",
      reason: "Record which classrooms, washrooms, and play zones are planned or ready.",
    };
  } else if (applicableDocs.length === 0) {
    nextAction = {
      label: "Configure Safety, Licensing & Insurance",
      href: "/owner/setup/safety",
      reason: "Add the statutory approvals, fire checks, and insurance policies for your state.",
    };
  } else if (activeEq.length === 0) {
    nextAction = {
      label: "Build your equipment & materials list",
      href: "/owner/setup/equipment",
      reason: "Plan required furniture, toys, teaching aids, and procurement quantities.",
    };
  } else if (envDone < envTotal) {
    nextAction = {
      label: "Complete room-by-room environment plan",
      href: "/owner/setup/environment",
      reason: `${envTotal - envDone} room(s) still remain in progress.`,
    };
  } else if (eqDone < activeEq.length) {
    nextAction = {
      label: "Update equipment deliveries",
      href: "/owner/setup/equipment",
      reason: `${activeEq.length - eqDone} equipment item(s) are not yet received or verified.`,
    };
  } else if (docVerified < applicableDocs.length) {
    nextAction = {
      label: "Verify remaining compliance records",
      href: "/owner/setup/safety",
      reason: `${applicableDocs.length - docVerified} document(s) awaiting verification.`,
    };
  } else {
    nextAction = {
      label: "Review Ambience & Campus Gallery",
      href: "/owner/setup/gallery",
      reason: "All tracked readiness sections are up to date — review your shortlisted references.",
    };
  }

  return { overallPct, sections, nextAction };
}

/* -------------------------------------------------------------------------- */
/*                       Persistence (Supabase + Local)                       */
/* -------------------------------------------------------------------------- */

function localStorageKey(): string {
  const slug = getActiveBranchConfig()?.slug ?? "default";
  return `centennial-setup-planner-v1:${slug}`;
}

function emptyBundle(storageMode: "supabase" | "local", notice?: string): SetupPlannerBundle {
  return {
    storageMode,
    ...(notice ? { notice } : {}),
    gallery: [...BUILTIN_GALLERY_ITEMS],
    environments: [],
    facilities: [],
    equipment: [],
    compliance: [],
  };
}

export function readLocalBundle(): SetupPlannerBundle {
  if (typeof window === "undefined") return emptyBundle("local");
  try {
    const raw = window.localStorage.getItem(localStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SetupPlannerBundle>;
      const customGallery = Array.isArray(parsed.gallery)
        ? parsed.gallery.filter((g) => !g.is_builtin)
        : [];
      const savedBuiltins = new Map<string, GalleryItem>();
      if (Array.isArray(parsed.gallery)) {
        for (const g of parsed.gallery) {
          if (g.is_builtin) savedBuiltins.set(g.id, g);
        }
      }
      const mergedBuiltins = BUILTIN_GALLERY_ITEMS.map((item) => {
        const override = savedBuiltins.get(item.id);
        return override ? { ...item, ...override, image_url: item.image_url, is_builtin: true } : item;
      });
      return {
        storageMode: "local",
        gallery: [...customGallery, ...mergedBuiltins],
        environments: Array.isArray(parsed.environments) ? parsed.environments : [],
        facilities: Array.isArray(parsed.facilities) ? parsed.facilities : [],
        equipment: Array.isArray(parsed.equipment) ? parsed.equipment : [],
        compliance: Array.isArray(parsed.compliance) ? parsed.compliance : [],
      };
    }
  } catch {
    // Ignore malformed cache.
  }
  return emptyBundle("local");
}

export function writeLocalBundle(bundle: SetupPlannerBundle): void {
  if (typeof window === "undefined") return;
  const payload = {
    gallery: bundle.gallery,
    environments: bundle.environments,
    facilities: bundle.facilities,
    equipment: bundle.equipment,
    compliance: bundle.compliance,
  };
  try {
    window.localStorage.setItem(localStorageKey(), JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors.
  }
  // Best-effort sync to Central Admin backend API so branches share state without branch SQL migrations.
  const branchSlug = getActiveBranchConfig()?.slug ?? "default";
  void fetch("/api/setup-planner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ branchSlug, data: payload }),
  }).catch(() => {
    // Non-blocking fallback keeps browser storage working seamlessly offline.
  });
}

type LooseClient = {
  from: (table: string) => {
    select: (cols: string) => {
      order: (col: string, opts?: { ascending?: boolean }) => Promise<{
        data: Array<Record<string, unknown>> | null;
        error: { message: string } | null;
      }>;
    };
  };
};

export async function loadSetupPlanner(): Promise<SetupPlannerBundle> {
  // 1) Load shared Main Admin backend state first (works with ZERO SQL needed on any Branch DB!)
  const branchSlug = getActiveBranchConfig()?.slug ?? "default";
  try {
    const res = await fetch(`/api/setup-planner?branch=${encodeURIComponent(branchSlug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as {
        ok?: boolean;
        storage?: "central" | "shared-local";
        saved?: Partial<SetupPlannerBundle> | null;
      };
      if (json.ok && json.storage === "central" && json.saved && typeof json.saved === "object") {
        const s = json.saved;
        const customGallery = Array.isArray(s.gallery)
          ? s.gallery.filter((g) => !g.is_builtin)
          : [];
        const savedBuiltins = new Map<string, GalleryItem>();
        if (Array.isArray(s.gallery)) {
          for (const g of s.gallery) {
            if (g.is_builtin) savedBuiltins.set(g.id, g);
          }
        }
        const mergedBuiltins = BUILTIN_GALLERY_ITEMS.map((item) => {
          const ov = savedBuiltins.get(item.id);
          return ov ? { ...item, ...ov, image_url: item.image_url, is_builtin: true } : item;
        });
        return {
          storageMode: "supabase",
          gallery: [...customGallery, ...mergedBuiltins],
          environments: Array.isArray(s.environments) ? s.environments : [],
          facilities: Array.isArray(s.facilities) ? s.facilities : [],
          equipment: Array.isArray(s.equipment) ? s.equipment : [],
          compliance: Array.isArray(s.compliance) ? s.compliance : [],
        };
      }
    }
  } catch {
    // Proceed to Branch DB / browser storage fallback.
  }

  // 2) Optional: if this Branch DB happens to have the setup_* tables, read directly.
  const client = supabase as unknown as LooseClient;
  try {
    const [galRes, envRes, facRes, eqRes, compRes] = await Promise.all([
      client.from("setup_gallery_items").select("*").order("created_at", { ascending: false }),
      client.from("setup_environment_areas").select("*").order("area_name", { ascending: true }),
      client.from("setup_facilities").select("*").order("created_at", { ascending: false }),
      client.from("setup_equipment").select("*").order("created_at", { ascending: false }),
      client.from("setup_compliance_docs").select("*").order("created_at", { ascending: false }),
    ]);

    if (galRes.error || envRes.error || facRes.error || eqRes.error || compRes.error) {
      return readLocalBundle();
    }

    const dbGallery = (galRes.data ?? []) as unknown as GalleryItem[];
    const overrideMap = new Map<string, GalleryItem>();
    const uploaded: GalleryItem[] = [];
    for (const g of dbGallery) {
      if (g.is_builtin) overrideMap.set(g.id, g);
      else uploaded.push(g);
    }
    const builtins = BUILTIN_GALLERY_ITEMS.map((item) => {
      const ov = overrideMap.get(item.id);
      return ov ? { ...item, ...ov, image_url: item.image_url, is_builtin: true } : item;
    });

    return {
      storageMode: "supabase",
      gallery: [...uploaded, ...builtins],
      environments: (envRes.data ?? []) as unknown as EnvironmentArea[],
      facilities: (facRes.data ?? []) as unknown as FacilityRecord[],
      equipment: (eqRes.data ?? []) as unknown as EquipmentItem[],
      compliance: (compRes.data ?? []) as unknown as ComplianceDoc[],
    };
  } catch {
    return readLocalBundle();
  }
}

export async function uploadSetupGalleryImage(file: File): Promise<{ url: string; path: string | null }> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("setup-gallery").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (!error) {
    const { data } = supabase.storage.from("setup-gallery").getPublicUrl(path);
    return { url: data.publicUrl, path };
  }
  // Safe fallback to Data URL only for small local previews when storage bucket isn't ready yet
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, path: null };
}

export async function uploadComplianceDocument(
  file: File,
): Promise<{ path: string; name: string; isLocal: boolean }> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("setup-documents").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (!error) {
    return { path, name: file.name, isLocal: false };
  }
  return { path: `local:${file.name}`, name: file.name, isLocal: true };
}

export async function getComplianceDocumentUrl(path: string): Promise<string | null> {
  if (!path || path.startsWith("local:")) return null;
  const { data, error } = await supabase.storage
    .from("setup-documents")
    .createSignedUrl(path, 300);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
