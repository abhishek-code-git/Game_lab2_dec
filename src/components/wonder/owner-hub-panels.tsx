"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Baby,
  BookOpen,
  Boxes,
  Brain,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  HeartHandshake,
  IndianRupee,
  Lightbulb,
  MessageCircle,
  Minus,
  Package,
  Palette,
  Plus,
  Puzzle,
  Sparkles,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { uiCopy, type Language } from "@/lib/i18n";
import { SetupReadinessOverview } from "@/components/wonder/setup/setup-overview";

export const PRESCHOOL_STAGES = [
  {
    id: "toddler",
    label: "Toddler",
    hi: "टॉडलर",
    ages: "1.5–2.5 yrs",
    ageGroup: "2-3" as const,
    curriculumLevel: "Preschool-I" as const,
    focus: "Warm bonding, sensory play, first words, and safe movement.",
    bg: "from-pink-50 to-rose-100/70",
    border: "border-rose-200",
    badge: "bg-rose-100 text-rose-800",
  },
  {
    id: "play-group",
    label: "Play Group",
    hi: "प्ले ग्रुप",
    ages: "2–3 yrs",
    ageGroup: "2-3" as const,
    curriculumLevel: "Preschool-I" as const,
    focus: "Exploration through rhymes, colours, shapes, and social turn-taking.",
    bg: "from-amber-50 to-orange-100/70",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-800",
  },
  {
    id: "pre-school-1",
    label: "Pre School 1",
    hi: "प्री स्कूल 1",
    ages: "3–4 yrs",
    ageGroup: "3-4" as const,
    curriculumLevel: "Preschool-I" as const,
    focus: "Foundational language, counting objects, routines, and fine motor skills.",
    bg: "from-sky-50 to-cyan-100/70",
    border: "border-sky-200",
    badge: "bg-sky-100 text-sky-800",
  },
  {
    id: "pre-school-2",
    label: "Pre School 2",
    hi: "प्री स्कूल 2",
    ages: "4–5 yrs",
    ageGroup: "4-6" as const,
    curriculumLevel: "Preschool-II" as const,
    focus: "Phonics, Hindi swar & vyanjan, patterns, storytelling, and early logic.",
    bg: "from-emerald-50 to-teal-100/70",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-800",
  },
  {
    id: "pre-primary",
    label: "Pre Primary",
    hi: "प्री प्राइमरी",
    ages: "5–6 yrs",
    ageGroup: "4-6" as const,
    curriculumLevel: "Preschool-II" as const,
    focus: "School readiness, confident expression, early numbers, and creative thinking.",
    bg: "from-violet-50 to-purple-100/70",
    border: "border-violet-200",
    badge: "bg-violet-100 text-violet-800",
  },
] as const;

const SKILL_PILLARS = [
  {
    title: "Concentration and Thinking",
    desc: "Puzzles, matching, sorting, and pattern games build focus, memory, and curiosity.",
    icon: Brain,
    color: "bg-sky-100 text-sky-700 border-sky-200",
  },
  {
    title: "Fine & Gross Motor",
    desc: "Tracing, bead play, balance games, and movement strengthen hands and coordination.",
    icon: Puzzle,
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  {
    title: "Social & Emotional",
    desc: "Stories and sharing activities nurture empathy, self-confidence, and friendships.",
    icon: HeartHandshake,
    color: "bg-rose-100 text-rose-700 border-rose-200",
  },
  {
    title: "Language & Communication",
    desc: "Songs, bilingual prompts, phonics, and conversations grow listening and speaking.",
    icon: MessageCircle,
    color: "bg-amber-100 text-amber-700 border-amber-200",
  },
  {
    title: "Early Number & Pre-Literacy",
    desc: "Counting, shapes, letter recognition, and tracing prepare children gently for primary school.",
    icon: Star,
    color: "bg-violet-100 text-violet-700 border-violet-200",
  },
  {
    title: "Creative Imagination",
    desc: "Art, music, rhythm, pretend play, and open-ended activities inspire original ideas.",
    icon: Palette,
    color: "bg-orange-100 text-orange-700 border-orange-200",
  },
] as const;

export function OwnerIntroductionPanel(props: {
  school: string;
  language: Language;
  onNavigate: (section: string) => void;
}): ReactElement {
  const t = uiCopy[props.language];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <div className="ww-ribbon-bar h-2 w-full" />
        <div className="grid gap-6 bg-gradient-to-br from-sky-50/60 via-white to-amber-50/55 p-6 sm:p-8 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {props.school} · {t.foundation}
            </span>
            <h2 className="ww-display text-3xl font-bold leading-tight text-[#1E325C] sm:text-4xl">
              Why Preschool Matters in the Early Years
            </h2>
            <p className="text-base font-semibold text-[#9B1C26]">
              “Play with purpose. Learning with wonder. Learn for life.”
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              The first six years of life are the foundation for lifelong curiosity, emotional warmth,
              language, and joyful learning. A nurturing preschool gives every child a safe, playful
              space to explore with friends, build confidence, and grow at their own natural pace —
              never through pressure or rote memorisation.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={() => props.onNavigate("Classes & Students")} className="rounded-lg">
                <Users className="h-4 w-4" /> Explore Classes &amp; Students
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => props.onNavigate("Setup Plan")}
                className="rounded-lg bg-white"
              >
                <Compass className="h-4 w-4" /> Ambience &amp; Setup Guide
              </Button>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            <div
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 h-full w-full rounded-xl bg-emerald-200/70"
            />
            <div className="relative overflow-hidden rounded-xl border-2 border-white bg-white shadow-md">
              <img
                src="/images/campus/concept-classroom.jpg"
                alt="Recommended bright Montessori-inspired preschool classroom concept"
                className="aspect-video w-full object-cover"
              />
              <p className="bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">
                Recommended classroom concept — optional inspiration for your branch
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Early Education is Important */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Lightbulb,
            title: "Brain & Curiosity Growth",
            body: "Hands-on play, stories, music, and sensory discovery build strong early neural connections and a genuine love for asking questions.",
            accent: "bg-amber-50 border-amber-200 text-amber-700",
          },
          {
            icon: HeartHandshake,
            title: "Emotional Safety & Belonging",
            body: "Children learn to name feelings, share turns, listen kindly, and feel proud of small achievements alongside caring teachers.",
            accent: "bg-rose-50 border-rose-200 text-rose-700",
          },
          {
            icon: BookOpen,
            title: "Gentle School Readiness",
            body: "Through everyday routines, English and Hindi exposure, and playful number sense, children enter primary school confident and eager.",
            accent: "bg-sky-50 border-sky-200 text-sky-700",
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx, duration: 0.35 }}
              whileHover={{ y: -4 }}
              className={`ww-panel border-2 p-5 shadow-xs ${item.accent}`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-xs">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="ww-display mt-3 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{item.body}</p>
            </motion.div>
          );
        })}
      </section>

      {/* 5 Preschool Stages */}
      <section className="space-y-3">
        <div>
          <h3 className="ww-display flex items-center gap-2 text-2xl text-slate-900">
            <Baby className="h-6 w-6 text-primary" /> Our 5 Preschool Stages
          </h3>
          <p className="text-sm text-muted-foreground">
            Every stage supports children gently according to their developmental age — with divisions
            (A, B, C, etc.) available as your campus grows.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PRESCHOOL_STAGES.map((stage, idx) => (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * idx, duration: 0.3 }}
              whileHover={{ y: -4 }}
              className={`rounded-2xl border-2 bg-gradient-to-br p-4 shadow-xs ${stage.bg} ${stage.border}`}
            >
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${stage.badge}`}>
                {stage.ages}
              </span>
              <h4 className="ww-display mt-2 text-lg font-bold text-slate-900">{stage.label}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{stage.focus}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6 Holistic Skill Pillars */}
      <section className="space-y-3">
        <h3 className="ww-display text-2xl text-slate-900">6 Core Learning &amp; Development Pillars</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * idx }}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 ${pillar.color}`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">{pillar.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{pillar.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How the Play Hub Helps */}
      <section className="ww-panel border-2 border-sky-200 bg-gradient-to-r from-sky-50 to-emerald-50 p-6">
        <h3 className="ww-display text-xl text-slate-900">
          How Centennial Discovery and Play Hub Supports Your School
        </h3>
        <div className="mt-3 grid gap-3 text-sm text-slate-700 md:grid-cols-3">
          <div className="rounded-xl bg-white/80 p-4">
            <p className="font-bold text-primary">1. Guided Classroom Play</p>
            <p className="mt-1 text-xs">
              One shared smart board or tablet lets the teacher lead the whole class through songs,
              tracing, counting, stories, and real animal sounds together.
            </p>
          </div>
          <div className="rounded-xl bg-white/80 p-4">
            <p className="font-bold text-emerald-700">2. Beyond the Screen</p>
            <p className="mt-1 text-xs">
              Every digital activity pairs with real-world hands-on practice — blocks, clay, outdoor
              walks, conversation, and parent conversations.
            </p>
          </div>
          <div className="rounded-xl bg-white/80 p-4">
            <p className="font-bold text-rose-700">3. Calm Principal Oversight</p>
            <p className="mt-1 text-xs">
              Track classes, students, teachers, devices, optional setup checklists, and school
              finance planning smoothly from one colourful dashboard.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

type PaymentStatus = "received" | "pending";
type PaymentMode = "Cash" | "UPI" | "Bank Transfer" | "Cheque";
type LedgerFilter = "all" | "income" | "collection" | "receivable" | "expense";

type FinanceEntry = {
  id: string;
  type: "income" | "expense";
  category: string;
  paymentStatus: PaymentStatus;
  paymentMode: PaymentMode;
  note: string;
  amount: number;
  date: string;
};

type StockCategory =
  | "Books"
  | "Stationery"
  | "Activity Kits"
  | "Uniform"
  | "Hygiene"
  | "Other";

type StockItem = {
  id: string;
  name: string;
  category: StockCategory;
  openingQty: number;
  issuedQty: number;
  unitCost: number;
};

const FINANCE_STORAGE_PREFIX = "centennial-owner-finance-v3";
const LEGACY_FINANCE_STORAGE_PREFIX = "centennial-owner-finance-v2";
const FEE_STORAGE_PREFIX = "centennial-owner-fees-v2";
const STOCK_STORAGE_PREFIX = "centennial-owner-stock-v1";

const INCOME_CATEGORIES = [
  "Tuition Fee",
  "Registration Fee",
  "Annual Charges",
  "Security Deposit",
  "Marketing Fee",
  "Activity Fee",
  "Books & Stationery",
  "Admission Fee",
  "Transport Fee",
  "Other Income",
] as const;

const EXPENSE_CATEGORIES = [
  "Staff Salaries",
  "Rent & Infrastructure",
  "Books & Stationery",
  "Activity & Craft Supplies",
  "Marketing & Promotion",
  "Registration & Licensing",
  "Annual Maintenance",
  "Security Deposit (Paid / Refunded)",
  "Equipment & Toys",
  "Utilities & Hygiene",
  "Insurance & Safety",
  "Events & Celebrations",
  "Other Expense",
] as const;

const PAYMENT_MODES: readonly PaymentMode[] = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
];

const STOCK_CATEGORIES: readonly StockCategory[] = [
  "Books",
  "Stationery",
  "Activity Kits",
  "Uniform",
  "Hygiene",
  "Other",
];

const DEFAULT_FEES: Record<string, number> = {
  Toddler: 0,
  "Play Group": 0,
  "Pre School 1": 0,
  "Pre School 2": 0,
  "Pre Primary": 0,
};

function normalizeEntry(raw: Partial<FinanceEntry>): FinanceEntry | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.amount !== "number") return null;
  if (raw.type !== "income" && raw.type !== "expense") return null;
  const paymentStatus: PaymentStatus =
    raw.paymentStatus === "pending" ? "pending" : "received";
  const paymentMode: PaymentMode = PAYMENT_MODES.includes(raw.paymentMode as PaymentMode)
    ? (raw.paymentMode as PaymentMode)
    : "Cash";
  return {
    id: raw.id,
    type: raw.type,
    category:
      typeof raw.category === "string" && raw.category.trim()
        ? raw.category
        : raw.type === "income"
          ? "Tuition Fee"
          : "Other Expense",
    paymentStatus: raw.type === "income" ? paymentStatus : "received",
    paymentMode,
    note: typeof raw.note === "string" ? raw.note : "",
    amount: Math.max(0, Number.isFinite(raw.amount) ? raw.amount : 0),
    date: typeof raw.date === "string" && raw.date ? raw.date : new Date().toISOString().slice(0, 10),
  };
}

export function OwnerFinancePanel(props: {
  activeStudentCount: number;
  ownerScopeKey?: string | undefined;
}): ReactElement {
  const scope = props.ownerScopeKey?.trim() || "default";
  const entriesKey = `${FINANCE_STORAGE_PREFIX}:${scope}`;
  const legacyEntriesKey = `${LEGACY_FINANCE_STORAGE_PREFIX}:${scope}`;
  const feesKey = `${FEE_STORAGE_PREFIX}:${scope}`;
  const stockKey = `${STOCK_STORAGE_PREFIX}:${scope}`;

  const [entries, setEntries] = useState<FinanceEntry[]>([]);
  const [fees, setFees] = useState<Record<string, number>>(DEFAULT_FEES);
  const [stocks, setStocks] = useState<StockItem[]>([]);

  // Ledger entry form
  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("received");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>("all");

  // Stock item form
  const [stockName, setStockName] = useState("");
  const [stockCategory, setStockCategory] = useState<StockCategory>("Books");
  const [stockOpening, setStockOpening] = useState("");
  const [stockIssued, setStockIssued] = useState("0");
  const [stockUnitCost, setStockUnitCost] = useState("");

  useEffect(() => {
    try {
      const savedEntries =
        localStorage.getItem(entriesKey) ?? localStorage.getItem(legacyEntriesKey);
      if (savedEntries) {
        const parsed = JSON.parse(savedEntries) as Partial<FinanceEntry>[];
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map((item) => normalizeEntry(item))
            .filter((item): item is FinanceEntry => item !== null);
          setEntries(normalized);
        }
      } else {
        setEntries([]);
      }

      const savedFees = localStorage.getItem(feesKey);
      if (savedFees) {
        const parsed = JSON.parse(savedFees) as Record<string, number>;
        if (parsed && typeof parsed === "object") setFees({ ...DEFAULT_FEES, ...parsed });
      } else {
        setFees(DEFAULT_FEES);
      }

      const savedStocks = localStorage.getItem(stockKey);
      if (savedStocks) {
        const parsed = JSON.parse(savedStocks) as StockItem[];
        if (Array.isArray(parsed)) setStocks(parsed);
      } else {
        setStocks([]);
      }
    } catch {
      // Ignore storage read issues.
    }
  }, [entriesKey, legacyEntriesKey, feesKey, stockKey]);

  function persistEntries(next: FinanceEntry[]) {
    setEntries(next);
    try {
      localStorage.setItem(entriesKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues.
    }
  }

  function persistStocks(next: StockItem[]) {
    setStocks(next);
    try {
      localStorage.setItem(stockKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues.
    }
  }

  function updateFee(stage: string, value: number) {
    const next = { ...fees, [stage]: Math.max(0, Number.isFinite(value) ? value : 0) };
    setFees(next);
    try {
      localStorage.setItem(feesKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues.
    }
  }

  function handleAdd(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    const next: FinanceEntry[] = [
      {
        id: `fin-${Date.now()}`,
        type,
        category:
          category.trim() || (type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]),
        paymentStatus: type === "income" ? paymentStatus : "received",
        paymentMode,
        note: note.trim() || category,
        amount: numeric,
        date,
      },
      ...entries,
    ];
    persistEntries(next);
    setNote("");
    setAmount("");
  }

  function handleMarkReceived(id: string) {
    persistEntries(
      entries.map((item) =>
        item.id === id ? { ...item, paymentStatus: "received" } : item,
      ),
    );
  }

  function handleAddStock(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = stockName.trim();
    const opening = Math.max(0, Math.floor(Number(stockOpening) || 0));
    const issued = Math.max(0, Math.min(opening, Math.floor(Number(stockIssued) || 0)));
    const cost = Math.max(0, Number(stockUnitCost) || 0);
    if (!trimmed) return;
    const next: StockItem[] = [
      {
        id: `stk-${Date.now()}`,
        name: trimmed,
        category: stockCategory,
        openingQty: opening,
        issuedQty: issued,
        unitCost: cost,
      },
      ...stocks,
    ];
    persistStocks(next);
    setStockName("");
    setStockOpening("");
    setStockIssued("0");
    setStockUnitCost("");
  }

  function adjustStockIssued(id: string, delta: number) {
    persistStocks(
      stocks.map((item) => {
        if (item.id !== id) return item;
        const nextIssued = Math.max(0, Math.min(item.openingQty, item.issuedQty + delta));
        return { ...item, issuedQty: nextIssued };
      }),
    );
  }

  function adjustStockOpening(id: string, delta: number) {
    persistStocks(
      stocks.map((item) => {
        if (item.id !== id) return item;
        const nextOpening = Math.max(item.issuedQty, item.openingQty + delta);
        return { ...item, openingQty: nextOpening };
      }),
    );
  }

  const totalIncome = useMemo(
    () => entries.filter((x) => x.type === "income").reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const totalCollection = useMemo(
    () =>
      entries
        .filter((x) => x.type === "income" && x.paymentStatus === "received")
        .reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const totalReceivable = useMemo(
    () =>
      entries
        .filter((x) => x.type === "income" && x.paymentStatus === "pending")
        .reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const totalExpense = useMemo(
    () => entries.filter((x) => x.type === "expense").reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const cashInHand = totalCollection - totalExpense;

  const totalStockUnits = useMemo(
    () => stocks.reduce((acc, s) => acc + Math.max(0, s.openingQty - s.issuedQty), 0),
    [stocks],
  );
  const totalStockValue = useMemo(
    () =>
      stocks.reduce((acc, s) => acc + Math.max(0, s.openingQty - s.issuedQty) * s.unitCost, 0),
    [stocks],
  );

  const filteredEntries = useMemo(() => {
    switch (ledgerFilter) {
      case "income":
        return entries.filter((x) => x.type === "income");
      case "collection":
        return entries.filter((x) => x.type === "income" && x.paymentStatus === "received");
      case "receivable":
        return entries.filter((x) => x.type === "income" && x.paymentStatus === "pending");
      case "expense":
        return entries.filter((x) => x.type === "expense");
      default:
        return entries;
    }
  }, [entries, ledgerFilter]);

  const chartData = useMemo(() => {
    const byCat = new Map<
      string,
      { category: string; income: number; collection: number; expense: number }
    >();
    for (const item of entries) {
      const current = byCat.get(item.category) ?? {
        category: item.category,
        income: 0,
        collection: 0,
        expense: 0,
      };
      if (item.type === "income") {
        current.income += item.amount;
        if (item.paymentStatus === "received") current.collection += item.amount;
      } else {
        current.expense += item.amount;
      }
      byCat.set(item.category, current);
    }
    return Array.from(byCat.values());
  }, [entries]);

  const formatINR = (val: number) => `₹${val.toLocaleString("en-IN")}`;
  const categoryOptions = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="ww-panel overflow-hidden">
        <div className="ww-ribbon-bar h-2 w-full" />
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/70 via-white to-sky-50/60 p-5">
          <div>
            <h2 className="ww-display flex items-center gap-2 text-2xl text-[#1E325C]">
              <Coins className="h-6 w-6 text-emerald-600" /> Preschool Finance &amp; Stocks
            </h2>
            <p className="text-sm text-slate-600">
              Everyday tracker for Income, Collection, Receivables, Expenditure, Fee Structure, and
              Books/Stationery Stock. Saved locally per branch in this browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1E325C] shadow-xs">
              {props.activeStudentCount} active student(s)
            </span>
            <span
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-xs ${
                cashInHand >= 0
                  ? "border-sky-200 bg-sky-50 text-[#1E325C]"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }`}
            >
              Cash in Hand: {formatINR(cashInHand)}
            </span>
          </div>
        </div>
      </div>

      {/* 5 Summary KPI cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: "Total Income",
            sub: "Billed + received",
            value: formatINR(totalIncome),
            icon: TrendingUp,
            style: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
          },
          {
            label: "Collection",
            sub: "Received amount",
            value: formatINR(totalCollection),
            icon: Wallet,
            style: "border-teal-200 bg-teal-50/70 text-teal-900",
          },
          {
            label: "Receivable",
            sub: "Pending fees due",
            value: formatINR(totalReceivable),
            icon: Clock,
            style: "border-amber-200 bg-amber-50/80 text-amber-900",
          },
          {
            label: "Expenditure",
            sub: "Total expenses",
            value: formatINR(totalExpense),
            icon: TrendingDown,
            style: "border-rose-200 bg-rose-50/70 text-rose-900",
          },
          {
            label: "Stocks",
            sub: `${totalStockUnits} unit(s) on hand`,
            value: formatINR(totalStockValue),
            icon: Boxes,
            style: "border-sky-200 bg-sky-50/70 text-[#1E325C]",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              whileHover={{ y: -2 }}
              className={`ww-panel border-2 p-4 shadow-xs ${card.style}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide">{card.label}</p>
                <Icon className="h-4 w-4 shrink-0" />
              </div>
              <p className="ww-display mt-2 text-2xl font-bold">{card.value}</p>
              <p className="mt-0.5 text-[11px] opacity-80">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Fee Structure by Stage */}
      <section className="ww-panel space-y-3 p-5">
        <div>
          <h3 className="ww-display text-lg text-[#1E325C]">Monthly Fee Structure (Editable)</h3>
          <p className="text-xs text-slate-600">
            Reference tuition fee per preschool level. Adjust according to your branch policy.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PRESCHOOL_STAGES.map((stage) => (
            <label
              key={stage.id}
              className={`block rounded-2xl border-2 bg-gradient-to-br p-3 ${stage.bg} ${stage.border}`}
            >
              <span className="text-xs font-bold text-slate-800">{stage.label}</span>
              <span className="ml-1 text-[10px] text-slate-600">({stage.ages})</span>
              <div className="mt-2 flex items-center gap-1 rounded-xl border border-white bg-white px-2.5 py-1.5">
                <span className="text-sm font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={fees[stage.label] ?? 0}
                  onChange={(e) => updateFee(stage.label, Number(e.target.value))}
                  className="w-full bg-transparent text-sm font-bold text-slate-900 outline-none"
                />
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Form + Chart */}
      <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <form className="ww-panel h-fit space-y-3.5 p-5" onSubmit={handleAdd}>
          <h3 className="ww-display text-lg text-[#1E325C]">Record Income or Expenditure</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              className={type === "income" ? "bg-teal-700 hover:bg-teal-800" : ""}
              onClick={() => {
                setType("income");
                setCategory(INCOME_CATEGORIES[0]);
                setPaymentStatus("received");
              }}
            >
              + Income
            </Button>
            <Button
              type="button"
              variant={type === "expense" ? "secondary" : "outline"}
              className={
                type === "expense" ? "bg-rose-600 text-white hover:bg-rose-700" : ""
              }
              onClick={() => {
                setType("expense");
                setCategory(EXPENSE_CATEGORIES[0]);
                setPaymentStatus("received");
              }}
            >
              − Expenditure
            </Button>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-slate-700">
            <span>Category</span>
            <select
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          {type === "income" ? (
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Collection Status</span>
                <select
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                >
                  <option value="received">Received (Collection)</option>
                  <option value="pending">Pending (Receivable)</option>
                </select>
              </label>
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Payment Mode</span>
                <select
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                >
                  {PAYMENT_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              <span>Payment Mode</span>
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              >
                {PAYMENT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>
          )}

          <input
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
            placeholder={
              type === "income"
                ? "Student name / parent / short note (optional)"
                : "Vendor / bill / short note (optional)"
            }
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              required
              placeholder="Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
            />
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
            />
          </div>
          <Button className="h-11 w-full rounded-xl bg-[#1E325C] hover:bg-[#162647]">
            <Plus className="h-4 w-4" /> Save Entry
          </Button>
        </form>

        <section className="ww-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="ww-display text-lg text-[#1E325C]">
              Income, Collection &amp; Expenditure
            </h3>
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-600">
              <IndianRupee className="h-3.5 w-3.5" /> By category
            </span>
          </div>
          <div className="mt-4 h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 10 }}
                    angle={-18}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="income"
                    name="Income (₹)"
                    fill="oklch(0.62 0.16 155)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="collection"
                    name="Collection (₹)"
                    fill="oklch(0.58 0.13 190)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expenditure (₹)"
                    fill="oklch(0.62 0.19 28)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 text-center">
                <Coins className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-600">No entries yet</p>
                <p className="text-xs text-slate-500">
                  Add a fee collection, pending receivable, or expense to see the breakdown.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Ledger */}
      <section className="ww-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <h3 className="ww-display text-lg text-[#1E325C]">Everyday Ledger</h3>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `All (${entries.length})` },
                { id: "income", label: "Income" },
                { id: "collection", label: "Collection" },
                { id: "receivable", label: "Receivable" },
                { id: "expense", label: "Expenditure" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLedgerFilter(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  ledgerFilter === tab.id
                    ? "bg-[#1E325C] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {filteredEntries.length > 0 ? (
            filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{entry.note || entry.category}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        entry.type === "income"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {entry.category}
                    </span>
                    {entry.type === "income" ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          entry.paymentStatus === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-teal-100 text-teal-800"
                        }`}
                      >
                        {entry.paymentStatus === "pending" ? "Receivable" : "Collected"}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {entry.date} · {entry.paymentMode}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {entry.type === "income" && entry.paymentStatus === "pending" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 border-teal-300 text-xs font-bold text-teal-800 hover:bg-teal-50"
                      onClick={() => handleMarkReceived(entry.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Received
                    </Button>
                  ) : null}
                  <span
                    className={`min-w-[84px] text-right font-bold ${
                      entry.type === "income"
                        ? entry.paymentStatus === "pending"
                          ? "text-amber-700"
                          : "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {entry.type === "income" ? "+" : "−"} {formatINR(entry.amount)}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Delete entry"
                    onClick={() => persistEntries(entries.filter((x) => x.id !== entry.id))}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No {ledgerFilter === "all" ? "" : `${ledgerFilter} `}entries recorded yet.
            </p>
          )}
        </div>
      </section>

      {/* Stocks Tracker */}
      <section className="ww-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-gradient-to-r from-sky-50/70 via-white to-teal-50/50 px-5 py-4">
          <div>
            <h3 className="ww-display flex items-center gap-2 text-lg text-[#1E325C]">
              <Package className="h-5 w-5 text-teal-700" /> Stocks &amp; Supplies Tracker
            </h3>
            <p className="text-xs text-slate-600">
              Track books, stationery, uniforms, activity kits, and hygiene stock remaining at your
              branch.
            </p>
          </div>
          <span className="rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-bold text-[#1E325C]">
            {totalStockUnits} unit(s) · {formatINR(totalStockValue)}
          </span>
        </div>

        <form
          onSubmit={handleAddStock}
          className="grid gap-2.5 border-b border-border bg-slate-50/50 p-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_.7fr_.7fr_.8fr_auto]"
        >
          <input
            required
            placeholder="Item name (e.g. Preschool-I Book Set)"
            value={stockName}
            onChange={(e) => setStockName(e.target.value)}
            className="h-10 rounded-xl border border-input bg-white px-3 text-sm"
          />
          <select
            value={stockCategory}
            onChange={(e) => setStockCategory(e.target.value as StockCategory)}
            className="h-10 rounded-xl border border-input bg-white px-3 text-sm"
          >
            {STOCK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            required
            placeholder="Opening Qty"
            value={stockOpening}
            onChange={(e) => setStockOpening(e.target.value)}
            className="h-10 rounded-xl border border-input bg-white px-3 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Issued"
            value={stockIssued}
            onChange={(e) => setStockIssued(e.target.value)}
            className="h-10 rounded-xl border border-input bg-white px-3 text-sm"
          />
          <input
            type="number"
            min={0}
            required
            placeholder="Unit Cost (₹)"
            value={stockUnitCost}
            onChange={(e) => setStockUnitCost(e.target.value)}
            className="h-10 rounded-xl border border-input bg-white px-3 text-sm"
          />
          <Button type="submit" className="h-10 rounded-xl bg-teal-700 hover:bg-teal-800">
            <Plus className="h-4 w-4" /> Add Stock
          </Button>
        </form>

        {stocks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3 text-right">Opening</th>
                  <th className="px-3 py-3 text-right">Issued</th>
                  <th className="px-3 py-3 text-right">Remaining</th>
                  <th className="px-3 py-3 text-right">Unit Cost</th>
                  <th className="px-3 py-3 text-right">Stock Value</th>
                  <th className="px-5 py-3 text-right">Quick Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stocks.map((item) => {
                  const remaining = Math.max(0, item.openingQty - item.issuedQty);
                  const value = remaining * item.unitCost;
                  const lowStock = remaining <= 5;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-slate-900">{item.name}</td>
                      <td className="px-3 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                        {item.openingQty}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                        {item.issuedQty}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                            lowStock
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {remaining}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                        {formatINR(item.unitCost)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold tabular-nums text-[#1E325C]">
                        {formatINR(value)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            title="Add 1 unit to stock"
                            onClick={() => adjustStockOpening(item.id, 1)}
                          >
                            <Plus className="h-3 w-3" /> Stock
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            title="Issue 1 unit"
                            disabled={remaining === 0}
                            onClick={() => adjustStockIssued(item.id, 1)}
                          >
                            <Minus className="h-3 w-3" /> Issue
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            aria-label="Delete stock item"
                            onClick={() => persistStocks(stocks.filter((s) => s.id !== item.id))}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
            <Boxes className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-600">No stock items added yet</p>
            <p className="text-xs text-slate-500">
              Add books, stationery, uniforms, or activity kits above to track remaining quantities.
            </p>
          </div>
        )}
      </section>
    </motion.div>
  );
}

export function OwnerSetupPlanPanel(_props: { ownerScopeKey?: string | undefined } = {}): ReactElement {
  return <SetupReadinessOverview embedded />;
}
