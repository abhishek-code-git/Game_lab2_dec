"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  Brain,
  Building2,
  Camera,
  CheckCircle2,
  Coins,
  Compass,
  HeartHandshake,
  IndianRupee,
  Lightbulb,
  MessageCircle,
  Palette,
  Plus,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { uiCopy, type Language } from "@/lib/i18n";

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

type FinanceEntry = {
  id: string;
  type: "income" | "expense";
  category: string;
  note: string;
  amount: number;
  date: string;
};

const FINANCE_STORAGE_PREFIX = "centennial-owner-finance-v2";
const FEE_STORAGE_PREFIX = "centennial-owner-fees-v2";

const DEFAULT_FEES: Record<string, number> = {
  Toddler: 0,
  "Play Group": 0,
  "Pre School 1": 0,
  "Pre School 2": 0,
  "Pre Primary": 0,
};

export function OwnerFinancePanel(props: {
  activeStudentCount: number;
  ownerScopeKey?: string | undefined;
}): ReactElement {
  const scope = props.ownerScopeKey?.trim() || "default";
  const entriesKey = `${FINANCE_STORAGE_PREFIX}:${scope}`;
  const feesKey = `${FEE_STORAGE_PREFIX}:${scope}`;

  const [entries, setEntries] = useState<FinanceEntry[]>([]);
  const [fees, setFees] = useState<Record<string, number>>(DEFAULT_FEES);
  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState("Tuition Fees");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    try {
      const savedEntries = localStorage.getItem(entriesKey);
      if (savedEntries) {
        const parsed = JSON.parse(savedEntries) as FinanceEntry[];
        if (Array.isArray(parsed)) setEntries(parsed);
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
    } catch {
      // Ignore storage read issues.
    }
  }, [entriesKey, feesKey]);

  function persistEntries(next: FinanceEntry[]) {
    setEntries(next);
    try {
      localStorage.setItem(entriesKey, JSON.stringify(next));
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
        category: category.trim() || (type === "income" ? "Tuition Fees" : "Operations"),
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

  const totalIncome = useMemo(
    () => entries.filter((x) => x.type === "income").reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const totalExpense = useMemo(
    () => entries.filter((x) => x.type === "expense").reduce((acc, x) => acc + x.amount, 0),
    [entries],
  );
  const netBalance = totalIncome - totalExpense;

  const chartData = useMemo(() => {
    const byCat = new Map<string, { category: string; income: number; expense: number }>();
    for (const item of entries) {
      const current = byCat.get(item.category) ?? { category: item.category, income: 0, expense: 0 };
      if (item.type === "income") current.income += item.amount;
      else current.expense += item.amount;
      byCat.set(item.category, current);
    }
    return Array.from(byCat.values());
  }, [entries]);

  const formatINR = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="ww-panel overflow-hidden">
        <div className="ww-ribbon-bar h-2 w-full" />
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/70 via-white to-sky-50/60 p-5">
          <div>
            <h2 className="ww-display flex items-center gap-2 text-2xl text-[#1E325C]">
              <Coins className="h-6 w-6 text-emerald-600" /> School Finance Planner
            </h2>
            <p className="text-sm text-slate-600">
              Plan monthly tuition fees, admissions, staff salaries, equipment, and campus expenses.
              Saved locally on this browser for planning convenience.
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1E325C] shadow-xs">
            {props.activeStudentCount} active student(s)
          </span>
        </div>
      </div>

      {/* Summary KPI cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Income",
            value: formatINR(totalIncome),
            icon: TrendingUp,
            style: "border-emerald-200 bg-emerald-50/70 text-emerald-800",
          },
          {
            label: "Total Expenses",
            value: formatINR(totalExpense),
            icon: TrendingDown,
            style: "border-rose-200 bg-rose-50/70 text-rose-800",
          },
          {
            label: "Net Balance",
            value: formatINR(netBalance),
            icon: IndianRupee,
            style:
              netBalance >= 0
                ? "border-sky-200 bg-sky-50/70 text-sky-900"
                : "border-amber-300 bg-amber-50 text-amber-900",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              whileHover={{ y: -3 }}
              className={`ww-panel border-2 p-5 shadow-xs ${card.style}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{card.label}</p>
                <Icon className="h-5 w-5" />
              </div>
              <p className="ww-display mt-2 text-3xl font-bold">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Fee Structure by Stage */}
      <section className="ww-panel space-y-3 p-5">
        <div>
          <h3 className="ww-display text-lg text-slate-900">Monthly Fee Structure (Editable)</h3>
          <p className="text-xs text-muted-foreground">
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
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <form className="ww-panel h-fit space-y-3.5 p-5" onSubmit={handleAdd}>
          <h3 className="ww-display text-lg text-slate-900">Add Income or Expense</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              onClick={() => {
                setType("income");
                setCategory("Tuition Fees");
              }}
            >
              + Income
            </Button>
            <Button
              type="button"
              variant={type === "expense" ? "secondary" : "outline"}
              onClick={() => {
                setType("expense");
                setCategory("Staff Salaries");
              }}
            >
              − Expense
            </Button>
          </div>
          <select
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {type === "income" ? (
              <>
                <option value="Tuition Fees">Tuition Fees</option>
                <option value="Admission Fees">Admission Fees</option>
                <option value="Activity & Kit Fees">Activity &amp; Kit Fees</option>
                <option value="Transport Fees">Transport Fees</option>
                <option value="Other Income">Other Income</option>
              </>
            ) : (
              <>
                <option value="Staff Salaries">Staff Salaries</option>
                <option value="Rent & Infrastructure">Rent &amp; Infrastructure</option>
                <option value="Learning Materials">Learning Materials</option>
                <option value="Equipment & Toys">Equipment &amp; Toys</option>
                <option value="Insurance & Safety">Insurance &amp; Safety</option>
                <option value="Utilities & Hygiene">Utilities &amp; Hygiene</option>
                <option value="Events & Celebrations">Events &amp; Celebrations</option>
              </>
            )}
          </select>
          <input
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
            placeholder="Short description (optional)"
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
          <Button className="h-11 w-full rounded-xl">
            <Plus className="h-4 w-4" /> Save Entry
          </Button>
        </form>

        <section className="ww-panel p-5">
          <h3 className="ww-display text-lg text-slate-900">Income vs Expenses by Category</h3>
          <div className="mt-4 h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} angle={-10} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="income" name="Income (₹)" fill="oklch(0.62 0.16 155)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expense (₹)" fill="oklch(0.62 0.19 28)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">No entries yet.</p>
            )}
          </div>
        </section>
      </div>

      {/* Ledger */}
      <section className="ww-panel overflow-hidden">
        <div className="border-b border-border px-5 py-3">
          <h3 className="ww-display text-lg text-slate-900">Recent Entries</h3>
        </div>
        <div className="divide-y divide-border">
          {entries.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {entry.note}
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      entry.type === "income"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {entry.category}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">{entry.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`font-bold ${
                    entry.type === "income" ? "text-emerald-700" : "text-rose-700"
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
          ))}
        </div>
      </section>
    </motion.div>
  );
}

const SETUP_STORAGE_KEY = "centennial-owner-setup-v1";

type SetupCategory = {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  icon: typeof Building2;
  items: ReadonlyArray<{ id: string; label: string; tip: string }>;
};

const SETUP_CATEGORIES: ReadonlyArray<SetupCategory> = [
  {
    id: "ambience",
    title: "School Ambience & Environment",
    subtitle: "Warm, joyful, calming spaces designed for young children.",
    color: "from-amber-50 to-orange-50 border-amber-200",
    icon: Sparkles,
    items: [
      { id: "amb-paint", label: "Cheerful pastel walls & soft lighting", tip: "Avoid harsh glare; let natural daylight fill classrooms." },
      { id: "amb-corners", label: "Rounded corners & cushioned edges", tip: "Add foam corner guards on low tables and pillars." },
      { id: "amb-welcome", label: "Welcoming reception & display board", tip: "Show student artwork, school crest, and daily greetings." },
      { id: "amb-vent", label: "Good ventilation & clean air flow", tip: "Cross-ventilation, safe fans, and comfortable temperature." },
      { id: "amb-reading", label: "Quiet reading & sensory corner", tip: "Soft rug, pillows, and picture books within child reach." },
    ],
  },
  {
    id: "facilities",
    title: "List of Facilities",
    subtitle: "Spaces you may plan for comfort, hygiene, and active play.",
    color: "from-sky-50 to-cyan-50 border-sky-200",
    icon: Building2,
    items: [
      { id: "fac-rooms", label: "Separate classrooms per stage (Toddler to Pre Primary)", tip: "Flexible zones for circle time, art, and play." },
      { id: "fac-wash", label: "Child-sized clean washrooms & handwash stations", tip: "Non-slip tiles and soap dispensers at child height." },
      { id: "fac-play", label: "Indoor / outdoor play area", tip: "Soft turf, sand pit, or cushioned activity zone." },
      { id: "fac-water", label: "Filtered drinking water station", tip: "Regularly serviced purifier with clean tumblers." },
      { id: "fac-sickbay", label: "Rest room / sick bay with clean bed", tip: "Calm corner for a child feeling unwell until pickup." },
      { id: "fac-cctv", label: "CCTV & secure entry gate", tip: "Visitor logbook and monitored entrance." },
      { id: "fac-pantry", label: "Hygienic snack / pantry area", tip: "Clean surface for preparing or serving snacks." },
    ],
  },
  {
    id: "equipment",
    title: "List of Equipment & Learning Materials",
    subtitle: "Hands-on toys, classroom furniture, and digital tools.",
    color: "from-emerald-50 to-teal-50 border-emerald-200",
    icon: Wrench,
    items: [
      { id: "eq-furn", label: "Child-sized chairs, low tables & cubbies", tip: "Easy for children to sit independently and tidy up." },
      { id: "eq-mont", label: "Montessori, wooden blocks & tactile toys", tip: "Sorting bowls, peg puzzles, beads, and stacking towers." },
      { id: "eq-board", label: "Smart board / interactive display or tablet", tip: "Used together for Centennial Discovery and Play Hub lessons." },
      { id: "eq-art", label: "Non-toxic art & craft supplies", tip: "Washable crayons, finger paints, clay, and safety scissors." },
      { id: "eq-music", label: "Simple music & rhythm instruments", tip: "Shakers, tambourines, xylophones, and soft drums." },
      { id: "eq-mats", label: "Soft foam floor mats & play tunnels", tip: "Supports gross motor crawling, jumping, and balance." },
      { id: "eq-books", label: "Bilingual English & Hindi picture books", tip: "Sturdy board books for daily storytelling circles." },
      { id: "eq-outdoor", label: "Safe outdoor slides, trikes or balance beams", tip: "Smooth edges and age-appropriate heights." },
    ],
  },
  {
    id: "insurance",
    title: "Safety, Licensing & Insurance",
    subtitle: "Recommended protections for peace of mind for families and staff.",
    color: "from-rose-50 to-pink-50 border-rose-200",
    icon: ShieldCheck,
    items: [
      { id: "ins-public", label: "Public liability & campus insurance", tip: "Protects school premises, staff, and visiting families." },
      { id: "ins-student", label: "Student accident / medical insurance (optional)", tip: "Helpful extra assurance during school hours and events." },
      { id: "ins-fire", label: "Fire extinguishers, exit signs & drill plan", tip: "Check expiry dates twice a year." },
      { id: "ins-firstaid", label: "Stocked first-aid kit & emergency numbers", tip: "Place visibly in the office and play zone." },
      { id: "ins-verify", label: "Staff background verification & health checks", tip: "Keep signed records safely in school files." },
      { id: "ins-pickup", label: "Authorised parent/guardian pickup protocol", tip: "ID cards or pickup verification sheet at dispersal." },
    ],
  },
];

type AmbiencePhoto = {
  id: string;
  src: string;
  title: string;
  location: string;
  group: "concept" | "campus";
  note: string;
};

const AMBIENCE_GALLERY: ReadonlyArray<AmbiencePhoto> = [
  {
    id: "concept-classroom",
    src: "/images/campus/concept-classroom.jpg",
    title: "Recommended Classroom Layout",
    location: "Design Concept · Montessori & Smart Board",
    group: "concept",
    note: "Daylight-filled room with low shelves, rounded tables, soft circle-time rug, and child-height smart board.",
  },
  {
    id: "concept-play-area",
    src: "/images/campus/concept-play-area.jpg",
    title: "Indoor Play & Motor-Skills Zone",
    location: "Design Concept · Safe Activity Room",
    group: "concept",
    note: "Cushioned foam flooring, wooden boat pretend-play nook, balance beam, climbing arch, and soft ball pit.",
  },
  {
    id: "campus-03",
    src: "/images/campus/campus-03.jpg",
    title: "The Centennial Kids — TDI City",
    location: "Panipat, Haryana",
    group: "campus",
    note: "Colourful honeycomb facade creating a joyful, recognisable identity from the street.",
  },
  {
    id: "campus-05",
    src: "/images/campus/campus-05.jpg",
    title: "The Centennial Kindergarten — Sector 35",
    location: "Noida, Uttar Pradesh",
    group: "campus",
    note: "Crisp white facade with primary-colour tile accents and welcoming secure entry gate.",
  },
  {
    id: "campus-04",
    src: "/images/campus/campus-04.jpg",
    title: "The Centennial School — Sector 13",
    location: "Rohini, Delhi",
    group: "campus",
    note: "Shaded outdoor entrance canopy with Montessori-inspired indoor discovery corners.",
  },
  {
    id: "campus-02",
    src: "/images/campus/campus-02.jpg",
    title: "The Centennial School — Anand Vihar",
    location: "D-Block, Delhi",
    group: "campus",
    note: "Clean gated entry styled in authentic Centennial Navy and Crimson branding.",
  },
  {
    id: "campus-09",
    src: "/images/campus/campus-09.jpg",
    title: "The Centennial Kids — Shastri Nagar",
    location: "Meerut, Uttar Pradesh",
    group: "campus",
    note: "Warm yellow-and-blue arched welcome gate with cheerful planted greenery.",
  },
  {
    id: "campus-10",
    src: "/images/campus/campus-10.jpg",
    title: "The Centennial Kindergarten — Kundli",
    location: "Haryana",
    group: "campus",
    note: "Geometric colour-blocked entrance wall with clear school crest signage.",
  },
  {
    id: "campus-08",
    src: "/images/campus/campus-08.jpg",
    title: "The Centennial School — Jamshedpur",
    location: "Jharkhand",
    group: "campus",
    note: "Multi-level bright white academic building with shaded arrival portico.",
  },
  {
    id: "campus-01",
    src: "/images/campus/campus-01.jpg",
    title: "The Centennial School — Classic Facade",
    location: "Reference Campus",
    group: "campus",
    note: "Warm terracotta and emerald tiled portico surrounded by green hedging.",
  },
  {
    id: "campus-06",
    src: "/images/campus/campus-06.jpg",
    title: "The Centennial Kids — Day Care Studios",
    location: "Reference Campus",
    group: "campus",
    note: "Multi-storey preschool and day-care wing with friendly street-level branding.",
  },
  {
    id: "campus-07",
    src: "/images/campus/campus-07.jpg",
    title: "The Centennial School — Sector 19",
    location: "Noida, Uttar Pradesh",
    group: "campus",
    note: "Clean, high-visibility entrance portico with school crest board.",
  },
  {
    id: "campus-11",
    src: "/images/campus/campus-11.jpg",
    title: "The Centennial Kids — Janakpuri",
    location: "New Delhi",
    group: "campus",
    note: "Studio-format urban preschool entrance with protected green-turf setback.",
  },
];

export function OwnerSetupPlanPanel(props: { ownerScopeKey?: string | undefined } = {}): ReactElement {
  const setupKey = `${SETUP_STORAGE_KEY}:${props.ownerScopeKey?.trim() || "default"}`;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [galleryFilter, setGalleryFilter] = useState<"all" | "concept" | "campus">("all");
  const [activePhoto, setActivePhoto] = useState<AmbiencePhoto | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(setupKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") setChecked(parsed);
      } else {
        setChecked({});
      }
    } catch {
      // Ignore storage errors.
    }
  }, [setupKey]);

  function toggleItem(id: string) {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    try {
      localStorage.setItem(setupKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }

  const totalItems = SETUP_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
  const doneItems = SETUP_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.filter((i) => checked[i.id]).length,
    0,
  );
  const overallPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const visiblePhotos =
    galleryFilter === "all"
      ? AMBIENCE_GALLERY
      : AMBIENCE_GALLERY.filter((p) => p.group === galleryFilter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Header Banner */}
      <section className="ww-panel overflow-hidden">
        <div className="ww-ribbon-bar h-2 w-full" />
        <div className="bg-gradient-to-r from-sky-50/70 via-amber-50/45 to-rose-50/60 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9B1C26]/25 bg-white px-3 py-1 text-xs font-bold text-[#9B1C26] shadow-xs">
                <Compass className="h-3.5 w-3.5" /> Recommendation Only — Not Compulsory
              </span>
              <h2 className="ww-display mt-3 text-2xl text-[#1E325C] sm:text-3xl">
                School Ambience, Facilities &amp; Setup Plan
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                These campus photographs, classroom concepts, equipment lists, and insurance items
                are shared purely as helpful guidance. None of these designs are compulsory — feel
                free to adapt everything to your own space, local regulations, and budget.
              </p>
            </div>
            <div className="rounded-xl border-2 border-amber-200 bg-white px-5 py-3 text-center shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Checklist Progress
              </p>
              <p className="ww-display text-3xl font-bold text-[#1E325C]">{overallPct}%</p>
              <p className="text-xs text-slate-600">
                {doneItems} of {totalItems} checked
              </p>
            </div>
          </div>
          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className="ww-ribbon-bar h-full rounded-full"
            />
          </div>
        </div>
      </section>

      {/* Ambience & Campus Inspiration Gallery */}
      <section className="ww-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="ww-display flex items-center gap-2 text-xl text-slate-900">
              <Camera className="h-5 w-5 text-[#1E325C]" /> Ambience &amp; Campus Reference Gallery
            </h3>
            <p className="text-xs text-slate-600">
              Tap any photo to enlarge. Shared as inspiration only — design your campus your own way.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", `All (${AMBIENCE_GALLERY.length})`],
                ["concept", "Concept Interiors (2)"],
                ["campus", "Real Campuses (11)"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGalleryFilter(key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  galleryFilter === key
                    ? "border-[#1E325C] bg-[#1E325C] text-white"
                    : "border-border bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.3), duration: 0.25 }}
              whileHover={{ y: -3 }}
              onClick={() => setActivePhoto(photo)}
              className="group overflow-hidden rounded-xl border border-border bg-white text-left shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${
                    photo.group === "concept"
                      ? "bg-[#9B1C26] text-white"
                      : "bg-[#1E325C]/90 text-white"
                  }`}
                >
                  {photo.group === "concept" ? "Concept Design" : "Campus Reference"}
                </span>
              </div>
              <div className="p-3.5">
                <p className="text-sm font-bold text-slate-900">{photo.title}</p>
                <p className="text-[11px] font-semibold text-[#1E325C]">{photo.location}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{photo.note}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            onClick={() => setActivePhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={() => setActivePhoto(null)}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[70dvh] w-full bg-slate-100 object-contain"
              />
              <div className="flex flex-wrap items-start justify-between gap-3 border-t border-border p-4">
                <div>
                  <h4 className="ww-display text-lg font-bold text-slate-900">
                    {activePhoto.title}
                  </h4>
                  <p className="text-xs font-semibold text-[#1E325C]">{activePhoto.location}</p>
                  <p className="mt-1 text-sm text-slate-600">{activePhoto.note}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                  Optional recommendation
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Optional Checklists */}
      <div className="grid gap-5 lg:grid-cols-2">
        {SETUP_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const catDone = cat.items.filter((i) => checked[i.id]).length;
          return (
            <motion.section
              key={cat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="ww-panel overflow-hidden bg-white"
            >
              <div className={`border-b border-border bg-gradient-to-r p-4 ${cat.color}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1E325C] shadow-xs">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="ww-display text-lg font-bold text-slate-900">{cat.title}</h3>
                      <p className="text-xs text-slate-600">{cat.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#1E325C] shadow-xs">
                    {catDone}/{cat.items.length}
                  </span>
                </div>
              </div>

              <div className="space-y-2 p-4">
                {cat.items.map((item) => {
                  const isDone = Boolean(checked[item.id]);
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-slate-50 ${
                        isDone ? "border-emerald-200 bg-emerald-50/50" : "border-border/70 bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleItem(item.id)}
                        className="mt-1 h-4 w-4 accent-[#1E325C]"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            isDone ? "text-emerald-900 line-through" : "text-slate-900"
                          }`}
                        >
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">{item.tip}</p>
                      </div>
                      {isDone && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
                    </label>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>
    </motion.div>
  );
}
