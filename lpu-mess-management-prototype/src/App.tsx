import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  CookingPot,
  ClipboardList,
  Leaf,
  MessageSquareText,
  Moon,
  RotateCcw,
  Salad,
  ShieldCheck,
  Soup,
  Sun,
  TrendingDown,
  Utensils,
  UsersRound,
  Wheat,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

type TabId = "optimizer" | "portions" | "research";
type MealId = "breakfast" | "lunch" | "dinner";
type HostelName = "BH-1 Central Mess" | "BH-2 Dining Hall" | "GH-1 Mess";
type PortionId = "roti" | "rice" | "dal" | "sabzi" | "salad";
type PortionKey = "skip" | "half" | "standard" | "extra";
type ResearchFilter = "all" | "students" | "staff" | "pilot";
type NoteRole = "Student" | "Mess Staff" | "Evaluator";
type NoteCategory = "Queue" | "Wastage";

const HOSTELS: HostelName[] = [
  "BH-1 Central Mess",
  "BH-2 Dining Hall",
  "GH-1 Mess",
];

const MEAL_SLOTS: {
  id: MealId;
  label: string;
  range: string;
  icon: LucideIcon;
}[] = [
  { id: "breakfast", label: "Breakfast", range: "7:30 - 9:30 AM", icon: Sun },
  { id: "lunch", label: "Lunch", range: "12:30 - 2:30 PM", icon: CalendarDays },
  { id: "dinner", label: "Dinner", range: "7:30 - 9:30 PM", icon: Moon },
];

const MEAL_WINDOWS: Record<MealId, string[]> = {
  breakfast: [
    "7:30 AM - 7:45 AM",
    "7:45 AM - 8:00 AM",
    "8:00 AM - 8:15 AM",
    "8:15 AM - 8:30 AM",
    "8:30 AM - 8:45 AM",
    "8:45 AM - 9:00 AM",
    "9:00 AM - 9:15 AM",
    "9:15 AM - 9:30 AM",
  ],
  lunch: [
    "12:30 PM - 12:45 PM",
    "12:45 PM - 1:00 PM",
    "1:00 PM - 1:15 PM",
    "1:15 PM - 1:30 PM",
    "1:30 PM - 1:45 PM",
    "1:45 PM - 2:00 PM",
    "2:00 PM - 2:15 PM",
    "2:15 PM - 2:30 PM",
  ],
  dinner: [
    "7:30 PM - 7:45 PM",
    "7:45 PM - 8:00 PM",
    "8:00 PM - 8:15 PM",
    "8:15 PM - 8:30 PM",
    "8:30 PM - 8:45 PM",
    "8:45 PM - 9:00 PM",
    "9:00 PM - 9:15 PM",
    "9:15 PM - 9:30 PM",
  ],
};

const HOSTEL_CROWDS: Record<HostelName, Record<MealId, number[]>> = {
  "BH-1 Central Mess": {
    breakfast: [28, 37, 49, 62, 74, 59, 41, 27],
    lunch: [35, 48, 68, 82, 73, 57, 39, 25],
    dinner: [29, 42, 61, 74, 63, 46, 32, 20],
  },
  "BH-2 Dining Hall": {
    breakfast: [19, 29, 38, 52, 63, 50, 35, 21],
    lunch: [24, 37, 55, 67, 59, 46, 31, 20],
    dinner: [21, 32, 46, 59, 51, 38, 27, 16],
  },
  "GH-1 Mess": {
    breakfast: [15, 24, 36, 48, 56, 44, 30, 18],
    lunch: [20, 31, 46, 58, 52, 39, 26, 16],
    dinner: [17, 27, 39, 52, 44, 33, 22, 14],
  },
};

const NAV_ITEMS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "optimizer", label: "Live Mess Optimizer", icon: Activity },
  { id: "portions", label: "Smart Portion Selector", icon: Utensils },
  { id: "research", label: "Field Research & Pilot Results", icon: ClipboardList },
];

const PORTION_OPTIONS: {
  id: PortionKey;
  label: string;
  amount: string;
  ratio: number;
}[] = [
  { id: "skip", label: "Skip", amount: "0%", ratio: 0 },
  { id: "half", label: "Half / Trial", amount: "50%", ratio: 0.5 },
  { id: "standard", label: "Standard", amount: "100%", ratio: 1 },
  { id: "extra", label: "Extra Hungry", amount: "125%", ratio: 1.25 },
];

const PORTION_ITEMS: {
  id: PortionId;
  name: string;
  description: string;
  serving: string;
  grams: number;
  wasteRisk: number;
  icon: LucideIcon;
}[] = [
  {
    id: "roti",
    name: "Tawa Roti",
    description: "Whole wheat, fresh from the tawa",
    serving: "2 pieces",
    grams: 80,
    wasteRisk: 0.22,
    icon: Wheat,
  },
  {
    id: "rice",
    name: "Steamed Rice",
    description: "Fluffy basmati, standard katori",
    serving: "180 g",
    grams: 180,
    wasteRisk: 0.18,
    icon: CookingPot,
  },
  {
    id: "dal",
    name: "Dal Tadka",
    description: "Yellow lentils with a light tadka",
    serving: "1 katori",
    grams: 160,
    wasteRisk: 0.16,
    icon: Soup,
  },
  {
    id: "sabzi",
    name: "Seasonal Sabzi",
    description: "Today's mixed seasonal vegetables",
    serving: "1 serving",
    grams: 120,
    wasteRisk: 0.23,
    icon: Leaf,
  },
  {
    id: "salad",
    name: "Salad / Curd",
    description: "Cool, fresh sides served separately",
    serving: "1 side",
    grams: 90,
    wasteRisk: 0.26,
    icon: Salad,
  },
];

const INITIAL_PORTIONS: Record<PortionId, PortionKey> = {
  roti: "standard",
  rice: "half",
  dal: "standard",
  sabzi: "half",
  salad: "skip",
};

const INSIGHTS: {
  id: string;
  title: string;
  detail: string;
  source: "students" | "staff" | "pilot";
  tag: string;
  icon: LucideIcon;
  accent: string;
}[] = [
  {
    id: "class-surge",
    title: "12:55 PM class dismissal surge",
    detail:
      "Back-to-back classes release students together, concentrating arrivals into the first lunch window.",
    source: "students",
    tag: "Queue pattern",
    icon: Clock3,
    accent: "bg-orange-50 text-orange-700 dark:bg-orange-400/10 dark:text-orange-300",
  },
  {
    id: "queue-visibility",
    title: "No view of the current queue",
    detail:
      "Students decide when to leave without knowing how busy the serving line is at that moment.",
    source: "students",
    tag: "Student interview",
    icon: UsersRound,
    accent: "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  },
  {
    id: "fixed-ladle",
    title: "Full-ladle serving is the default",
    detail:
      "A standard scoop is served even when a student would prefer a smaller trial portion.",
    source: "staff",
    tag: "Serving routine",
    icon: Soup,
    accent: "bg-amber-50 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300",
  },
  {
    id: "roti-bottleneck",
    title: "Single roti counter bottleneck",
    detail:
      "Made-to-order rotis can hold up a tray while the other serving points are ready to move.",
    source: "staff",
    tag: "Counter flow",
    icon: Utensils,
    accent: "bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
  },
  {
    id: "staggered-arrivals",
    title: "Staggered arrival windows",
    detail:
      "A quick-pass model spreads arrivals across 15-minute windows instead of one class-break surge.",
    source: "pilot",
    tag: "Before vs. after",
    icon: Activity,
    accent: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  },
  {
    id: "portion-pilot",
    title: "Choose a portion before serving",
    detail:
      "A simple skip, half, standard, or extra choice gives the serving team a clearer starting point.",
    source: "pilot",
    tag: "Before vs. after",
    icon: Leaf,
    accent: "bg-lime-50 text-lime-800 dark:bg-lime-400/10 dark:text-lime-300",
  },
];

const RESEARCH_FILTERS: { id: ResearchFilter; label: string }[] = [
  { id: "all", label: "All Insights" },
  { id: "students", label: "Student Interviews" },
  { id: "staff", label: "Mess Staff Feedback" },
  { id: "pilot", label: "Before vs. After Pilot Test" },
];

const PANEL_CLASS =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.035)] dark:border-slate-800 dark:bg-[#151c24] dark:shadow-none";
const TEXT_MAIN = "text-slate-900 dark:text-slate-100";
const TEXT_MUTED = "text-slate-500 dark:text-slate-400";
const CONTROL_CLASS =
  "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#111820] dark:text-slate-200";

type Reservation = {
  id: string;
  hostel: HostelName;
  meal: MealId;
  windowIndex: number;
  waitSaved: number;
};

type Observation = {
  id: number;
  role: NoteRole;
  category: NoteCategory;
  note: string;
  time: string;
};

type PortionFeedEntry = {
  id: number;
  who: string;
  summary: string;
  grams: number;
  time: string;
};

function bookingKey(hostel: HostelName, meal: MealId, windowIndex: number) {
  return `${hostel}|${meal}|${windowIndex}`;
}

function baseCrowd(hostel: HostelName, meal: MealId, windowIndex: number) {
  return HOSTEL_CROWDS[hostel][meal][windowIndex] ?? 0;
}

function waitForCrowd(people: number) {
  return Math.max(2, Math.round(people * 0.22));
}

function waitSavedAt(
  hostel: HostelName,
  meal: MealId,
  windowIndex: number,
  bookings: Record<string, number>,
) {
  const waits = MEAL_WINDOWS[meal].map((_, index) => {
    const count = baseCrowd(hostel, meal, index) + (bookings[bookingKey(hostel, meal, index)] ?? 0);
    return waitForCrowd(count);
  });
  const current = waits[windowIndex] ?? 0;
  return Math.max(0, Math.max(...waits) - current);
}

function crowdStatus(people: number) {
  if (people < 38) {
    return {
      label: "Low Rush",
      badge: "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300",
      dot: "bg-emerald-500",
      bar: "bg-emerald-500",
    };
  }
  if (people < 64) {
    return {
      label: "Moderate",
      badge: "bg-amber-50 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300",
      dot: "bg-amber-500",
      bar: "bg-amber-500",
    };
  }
  return {
    label: "Peak Rush",
    badge: "bg-rose-50 text-rose-800 dark:bg-rose-400/10 dark:text-rose-300",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  };
}

function savedWasteGrams(portions: Record<PortionId, PortionKey>) {
  return Math.round(
    PORTION_ITEMS.reduce((total, item) => {
      const portion = PORTION_OPTIONS.find((option) => option.id === portions[item.id]);
      const ratio = portion?.ratio ?? 1;
      return total + item.grams * Math.max(0, 1 - ratio) * item.wasteRisk;
    }, 0),
  );
}

function QRStamp({ value }: { value: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const code = value.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0);
    const finderFill = (x: number, y: number, left: number, top: number) => {
      const dx = x - left;
      const dy = y - top;
      if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return null;
      return (
        dx === 0 ||
        dx === 6 ||
        dy === 0 ||
        dy === 6 ||
        (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
      );
    };
    const result: { x: number; y: number }[] = [];

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const finder =
          finderFill(x, y, 0, 0) ?? finderFill(x, y, 14, 0) ?? finderFill(x, y, 0, 14);
        const filled =
          finder ?? ((x * 17 + y * 11 + code + x * y) % 5 < 2 || (x + y + code) % 11 === 0);
        if (filled) result.push({ x, y });
      }
    }
    return result;
  }, [value]);

  return (
    <svg
      aria-label="Prototype QR-style pass"
      className="h-[82px] w-[82px] rounded-lg bg-white p-1.5"
      role="img"
      viewBox="0 0 21 21"
    >
      <rect width="21" height="21" fill="#ffffff" />
      {cells.map((cell) => (
        <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width="1" height="1" fill="#18222d" />
      ))}
    </svg>
  );
}

function ComparisonMetric({
  label,
  before,
  after,
  unit,
  afterWidth,
  reduction,
}: {
  label: string;
  before: number;
  after: number;
  unit: string;
  afterWidth: number;
  reduction: string;
}) {
  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0 last:pb-0 dark:border-slate-800">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className={`text-sm font-semibold ${TEXT_MAIN}`}>{label}</h4>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <TrendingDown size={14} /> {reduction}
        </span>
      </div>
      <div className="space-y-2.5">
        <div className="grid grid-cols-[74px_minmax(0,1fr)_58px] items-center gap-3">
          <span className={`text-xs ${TEXT_MUTED}`}>Before</span>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full w-full rounded-full bg-slate-400 dark:bg-slate-500" />
          </div>
          <span className={`text-right text-xs font-semibold ${TEXT_MAIN}`}>
            {before} {unit}
          </span>
        </div>
        <div className="grid grid-cols-[74px_minmax(0,1fr)_58px] items-center gap-3">
          <span className={`text-xs ${TEXT_MUTED}`}>After</span>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-700"
              style={{ width: `${afterWidth}%` }}
            />
          </div>
          <span className={`text-right text-xs font-semibold ${TEXT_MAIN}`}>
            {after} {unit}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("optimizer");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hostel, setHostel] = useState<HostelName>("BH-1 Central Mess");
  const [meal, setMeal] = useState<MealId>("lunch");
  const [windowIndex, setWindowIndex] = useState(2);
  const [bookings, setBookings] = useState<Record<string, number>>({});
  const [activeToken, setActiveToken] = useState<Reservation | null>(null);
  const [nextTokenNumber, setNextTokenNumber] = useState(3201);
  const [manageOpen, setManageOpen] = useState(false);
  const [rescheduleIndex, setRescheduleIndex] = useState(2);

  const [portions, setPortions] = useState<Record<PortionId, PortionKey>>(INITIAL_PORTIONS);
  const [portionFeed, setPortionFeed] = useState<PortionFeedEntry[]>([
    {
      id: 3,
      who: "Student sample 03",
      summary: "Half rice, standard dal, skipped curd",
      grams: 48,
      time: "3 min ago",
    },
    {
      id: 2,
      who: "Student sample 02",
      summary: "Standard roti, half sabzi, extra dal",
      grams: 19,
      time: "8 min ago",
    },
  ]);
  const [portionMessage, setPortionMessage] = useState("");

  const [researchFilter, setResearchFilter] = useState<ResearchFilter>("all");
  const [observations, setObservations] = useState<Observation[]>([
    {
      id: 3,
      role: "Evaluator",
      category: "Queue",
      note: "A staggered 15-minute entry window could shift arrivals beyond the class-change peak.",
      time: "1:28 PM",
    },
    {
      id: 2,
      role: "Mess Staff",
      category: "Wastage",
      note: "Students often ask for less rice after the standard scoop has already been served.",
      time: "1:12 PM",
    },
    {
      id: 1,
      role: "Student",
      category: "Queue",
      note: "The line feels longest just after classes end, but there is no way to check before walking over.",
      time: "12:58 PM",
    },
  ]);
  const [formRole, setFormRole] = useState<NoteRole>("Student");
  const [formCategory, setFormCategory] = useState<NoteCategory>("Queue");
  const [formNote, setFormNote] = useState("");

  const currentWindowKey = bookingKey(hostel, meal, windowIndex);
  const windowCrowds = MEAL_WINDOWS[meal].map(
    (_, index) => baseCrowd(hostel, meal, index) + (bookings[bookingKey(hostel, meal, index)] ?? 0),
  );
  const currentCrowd = windowCrowds[windowIndex] ?? 0;
  const currentWait = waitForCrowd(currentCrowd);
  const currentStatus = crowdStatus(currentCrowd);
  const portionWaste = savedWasteGrams(portions);
  const personalizedCount = Object.values(portions).filter((portion) => portion !== "standard").length;
  const greenScore = Math.min(
    100,
    Math.round((personalizedCount / PORTION_ITEMS.length) * 45 + (Math.min(portionWaste / 90, 1) * 55)),
  );
  const dailySavedKg = ((portionWaste * 500) / 1000).toFixed(1);

  const visibleInsights = INSIGHTS.filter((insight) => {
    if (researchFilter === "all") return insight.source !== "pilot";
    return insight.source === researchFilter;
  });
  const visibleObservations = observations.filter((observation) => {
    if (researchFilter === "students") return observation.role === "Student";
    if (researchFilter === "staff") return observation.role === "Mess Staff";
    if (researchFilter === "pilot") return observation.role === "Evaluator";
    return true;
  });

  const reserveQuickPass = () => {
    const nextBookings = { ...bookings };
    if (activeToken) {
      const oldKey = bookingKey(activeToken.hostel, activeToken.meal, activeToken.windowIndex);
      nextBookings[oldKey] = Math.max(0, (nextBookings[oldKey] ?? 0) - 1);
    }
    nextBookings[currentWindowKey] = (nextBookings[currentWindowKey] ?? 0) + 1;
    setBookings(nextBookings);
    setActiveToken({
      id: `LPU-${nextTokenNumber}`,
      hostel,
      meal,
      windowIndex,
      waitSaved: waitSavedAt(hostel, meal, windowIndex, nextBookings),
    });
    setNextTokenNumber((current) => current + 1);
  };

  const cancelQuickPass = () => {
    if (!activeToken) return;
    const nextBookings = { ...bookings };
    const oldKey = bookingKey(activeToken.hostel, activeToken.meal, activeToken.windowIndex);
    nextBookings[oldKey] = Math.max(0, (nextBookings[oldKey] ?? 0) - 1);
    setBookings(nextBookings);
    setActiveToken(null);
    setManageOpen(false);
  };

  const rescheduleQuickPass = () => {
    if (!activeToken) return;
    const nextBookings = { ...bookings };
    const oldKey = bookingKey(activeToken.hostel, activeToken.meal, activeToken.windowIndex);
    const newKey = bookingKey(activeToken.hostel, activeToken.meal, rescheduleIndex);
    nextBookings[oldKey] = Math.max(0, (nextBookings[oldKey] ?? 0) - 1);
    nextBookings[newKey] = (nextBookings[newKey] ?? 0) + 1;
    setBookings(nextBookings);
    setActiveToken({
      ...activeToken,
      windowIndex: rescheduleIndex,
      waitSaved: waitSavedAt(activeToken.hostel, activeToken.meal, rescheduleIndex, nextBookings),
    });
    setManageOpen(false);
  };

  const openManagePass = () => {
    if (!activeToken) return;
    setRescheduleIndex(activeToken.windowIndex);
    setManageOpen(true);
  };

  const updatePortion = (id: PortionId, portion: PortionKey) => {
    setPortions((current) => ({ ...current, [id]: portion }));
    setPortionMessage("");
  };

  const submitMealPreference = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedNames = PORTION_ITEMS.filter((item) => portions[item.id] !== "standard")
      .slice(0, 3)
      .map((item) => {
        const option = PORTION_OPTIONS.find((candidate) => candidate.id === portions[item.id]);
        return `${option?.label.toLowerCase()} ${item.name.toLowerCase()}`;
      });
    const summary = selectedNames.length ? selectedNames.join(", ") : "Standard portions across the tray";
    setPortionFeed((current) => [
      {
        id: Date.now(),
        who: "Your tray",
        summary,
        grams: portionWaste,
        time: "Just now",
      },
      ...current,
    ].slice(0, 5));
    setPortionMessage("Preference added to the live prototype feed.");
  };

  const addObservation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const note = formNote.trim();
    if (!note) return;
    const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    setObservations((current) => [
      { id: Date.now(), role: formRole, category: formCategory, note, time },
      ...current,
    ]);
    setFormNote("");
    setResearchFilter("all");
  };

  const pageCopy: Record<TabId, { eyebrow: string; title: string; subtitle: string }> = {
    optimizer: {
      eyebrow: "QUEUE & SLOT SYSTEM",
      title: "Find your calmest 15-minute window.",
      subtitle: "Check the simulated line, then reserve a staggered entry pass for your meal.",
    },
    portions: {
      eyebrow: "WASTAGE REDUCTION SIMULATOR",
      title: "Build a plate that fits your appetite.",
      subtitle: "Choose portions before you reach the counter and see the estimated impact update live.",
    },
    research: {
      eyebrow: "LPU PROJECT REPORT VIEW",
      title: "A campus pilot, grounded in field observations.",
      subtitle: "Explore the queue and food-waste signals behind the Beat the Mess Rush prototype.",
    },
  };
  const currentCopy = pageCopy[activeTab];

  return (
    <div
      className={`${theme === "dark" ? "dark" : ""} min-h-screen bg-[#f5f6f8] text-slate-900 transition-colors duration-300 dark:bg-[#0d1217] dark:text-slate-100`}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800 dark:bg-[#10161d]/95">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-x-6 px-4 sm:px-6 lg:px-10">
          <div className="order-1 flex min-w-0 flex-1 items-center gap-3 py-3 md:flex-none">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-orange-500/20">
              <Utensils size={21} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                LPU Student Project
              </p>
              <h1 className={`truncate text-base font-bold tracking-tight sm:text-lg ${TEXT_MAIN}`}>
                Beat the Mess Rush
              </h1>
              <p className={`hidden truncate text-[11px] sm:block ${TEXT_MUTED}`}>
                LPU Hostel Mess Queue &amp; Portion Optimization Prototype
              </p>
            </div>
          </div>

          <nav
            aria-label="Main navigation"
            className="order-3 -mx-1 flex w-[calc(100%+0.5rem)] items-center gap-1 overflow-x-auto pb-3 md:order-2 md:mx-0 md:w-auto md:flex-1 md:justify-center md:pb-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    selected
                      ? "bg-amber-50 text-amber-900 shadow-sm dark:bg-amber-400/10 dark:text-amber-300"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
            className={`order-2 inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 sm:text-sm md:order-3 ${CONTROL_CLASS}`}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            <span className="hidden sm:inline">{theme === "light" ? "Dark mode" : "Light mode"}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-6 sm:pt-9 lg:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-[arrive_.4s_ease-out_both]">
          <div className="max-w-3xl">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              {currentCopy.eyebrow}
            </p>
            <h2 className={`text-2xl font-bold leading-tight tracking-tight sm:text-3xl ${TEXT_MAIN}`}>
              {currentCopy.title}
            </h2>
            <p className={`mt-2 max-w-2xl text-sm leading-6 ${TEXT_MUTED}`}>{currentCopy.subtitle}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
            </span>
            Prototype Simulation Data
          </div>
        </div>

        {activeTab === "optimizer" && (
          <div key="optimizer" className="animate-[arrive_.4s_ease-out_both]">
            <section className={`${PANEL_CLASS} mb-5 p-4 sm:p-5`} aria-label="Meal and mess selectors">
              <div className="grid gap-5 lg:grid-cols-[minmax(220px,0.72fr)_minmax(0,1.55fr)] lg:items-end">
                <div>
                  <label
                    className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400"
                    htmlFor="hostel-select"
                  >
                    Hostel mess
                  </label>
                  <div className="relative">
                    <select
                      id="hostel-select"
                      value={hostel}
                      onChange={(event) => setHostel(event.target.value as HostelName)}
                      className={`w-full appearance-none rounded-xl px-4 py-3 pr-10 text-sm font-semibold outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 ${CONTROL_CLASS}`}
                    >
                      {HOSTELS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                    Meal slot
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {MEAL_SLOTS.map((slot) => {
                      const Icon = slot.icon;
                      const selected = meal === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setMeal(slot.id)}
                          className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2.5 text-left transition-all duration-200 sm:px-3.5 ${
                            selected
                              ? "border-amber-300 bg-amber-50 text-amber-950 shadow-sm dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#111820] dark:text-slate-300 dark:hover:border-slate-500"
                          }`}
                        >
                          <Icon className="hidden shrink-0 sm:block" size={17} />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold sm:text-sm">{slot.label}</span>
                            <span className="mt-0.5 block truncate text-[9px] opacity-70 sm:text-[10px]">{slot.range}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.82fr)]">
              <section className={`${PANEL_CLASS} p-4 sm:p-6`}>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className={`text-lg font-bold tracking-tight ${TEXT_MAIN}`}>Arrival timeline</h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Clock3 size={12} /> 15-minute windows
                      </span>
                    </div>
                    <p className={`mt-1 text-xs leading-5 ${TEXT_MUTED}`}>
                      Choose a window to inspect its crowd and counter load.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Simulated live
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {MEAL_WINDOWS[meal].map((window, index) => {
                    const crowd = windowCrowds[index] ?? 0;
                    const status = crowdStatus(crowd);
                    const wait = waitForCrowd(crowd);
                    const selected = windowIndex === index;
                    const booked = bookings[bookingKey(hostel, meal, index)] ?? 0;
                    return (
                      <button
                        key={window}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setWindowIndex(index)}
                        className={`group min-h-[132px] rounded-xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                          selected
                            ? "border-amber-400 bg-amber-50/80 ring-2 ring-amber-400/20 dark:border-amber-400/70 dark:bg-amber-400/10 dark:ring-amber-400/10"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111820] dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-[11px] font-bold leading-4 ${TEXT_MAIN}`}>{window}</span>
                          <ArrowUpRight
                            size={14}
                            className={`shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${selected ? "text-amber-700 dark:text-amber-300" : "text-slate-300 dark:text-slate-600"}`}
                          />
                        </div>
                        <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-bold ${status.badge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                        <div className="mt-2 flex items-end justify-between gap-1">
                          <span className={`text-[11px] font-semibold ${TEXT_MAIN}`}>
                            {crowd} <span className={`font-normal ${TEXT_MUTED}`}>expected</span>
                          </span>
                          <span className={`text-[10px] ${TEXT_MUTED}`}>{wait} min wait</span>
                        </div>
                        <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${status.bar}`}
                            style={{ width: `${Math.min(100, Math.round((crowd / 90) * 100))}%` }}
                          />
                        </div>
                        {booked > 0 && (
                          <p className="mt-1.5 text-[9px] font-semibold text-amber-800 dark:text-amber-300">
                            {booked} pass{booked === 1 ? "" : "es"} booked
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.13em] ${TEXT_MUTED}`}>Crowd status</span>
                  {[
                    { label: "Low Rush", dot: "bg-emerald-500" },
                    { label: "Moderate", dot: "bg-amber-500" },
                    { label: "Peak Rush", dot: "bg-rose-500" },
                  ].map((status) => (
                    <span key={status.label} className={`inline-flex items-center gap-1.5 text-[10px] ${TEXT_MUTED}`}>
                      <span className={`h-2 w-2 rounded-full ${status.dot}`} /> {status.label}
                    </span>
                  ))}
                  <span className={`ml-auto text-[10px] ${TEXT_MUTED}`}>Expected people per window</span>
                </div>
              </section>

              <aside className={`${PANEL_CLASS} p-4 sm:p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                      Selected arrival window
                    </p>
                    <h3 className={`mt-1.5 text-lg font-bold tracking-tight ${TEXT_MAIN}`}>
                      {MEAL_WINDOWS[meal][windowIndex]}
                    </h3>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold ${currentStatus.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${currentStatus.dot}`} /> {currentStatus.label}
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900/70">
                  <div>
                    <p className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${TEXT_MUTED}`}>Estimated wait</p>
                    <p className={`mt-0.5 text-3xl font-bold tracking-tight ${TEXT_MAIN}`}>
                      {currentWait}<span className="ml-1 text-sm font-semibold text-slate-500 dark:text-slate-400">min</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-[10px] ${TEXT_MUTED}`}>Expected arrivals</p>
                    <p className={`mt-1 text-sm font-bold ${TEXT_MAIN}`}>
                      {currentCrowd} <span className={`text-xs font-normal ${TEXT_MUTED}`}>students</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className={`text-xs font-bold ${TEXT_MAIN}`}>Active counter load</h4>
                    <span className={`text-[10px] ${TEXT_MUTED}`}>Estimated capacity</span>
                  </div>
                  <div className="space-y-3.5">
                    {[
                      { label: "Roti Counter", percent: Math.min(100, Math.round(currentCrowd * 1.12)), bar: "bg-amber-500" },
                      { label: "Rice/Dal Counter", percent: Math.min(100, Math.round(currentCrowd * 0.92)), bar: "bg-orange-500" },
                      { label: "Sabzi/Curd Counter", percent: Math.min(100, Math.round(currentCrowd * 0.76)), bar: "bg-sky-500" },
                    ].map((counter) => (
                      <div key={counter.label}>
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className={`text-[11px] font-medium ${TEXT_MUTED}`}>{counter.label}</span>
                          <span className={`text-[10px] font-bold tabular-nums ${TEXT_MAIN}`}>{counter.percent}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${counter.bar}`}
                            style={{ width: `${counter.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeToken ? (
                  <div className="mt-5 rounded-2xl border border-amber-200 bg-[#fffaf0] p-4 animate-[arrive_.35s_ease-out_both] dark:border-amber-400/20 dark:bg-amber-400/[0.06]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                          <Check size={11} strokeWidth={3} /> Pass reserved
                        </span>
                        <h4 className={`mt-2 text-sm font-bold ${TEXT_MAIN}`}>Your Mess Token</h4>
                        <p className={`mt-0.5 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300`}>{activeToken.id}</p>
                      </div>
                      <QRStamp value={activeToken.id} />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-amber-200/70 pt-3 dark:border-amber-400/15">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">Hostel mess</p>
                        <p className={`mt-1 text-[10px] font-semibold leading-4 ${TEXT_MAIN}`}>{activeToken.hostel}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">Window</p>
                        <p className={`mt-1 text-[10px] font-semibold leading-4 ${TEXT_MAIN}`}>
                          {MEAL_WINDOWS[activeToken.meal][activeToken.windowIndex]}
                        </p>
                      </div>
                      <div className="col-span-2 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                            Estimated wait saved
                          </p>
                          <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                            {activeToken.waitSaved} min
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={openManagePass}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-[10px] font-bold text-amber-900 transition hover:bg-amber-100 dark:border-amber-400/20 dark:bg-[#171c20] dark:text-amber-300 dark:hover:bg-amber-400/10"
                        >
                          <RotateCcw size={12} /> Cancel / Reschedule
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-[9px] leading-4 text-slate-500 dark:text-slate-400">
                      Prototype QR-style pass - show this token at your selected counter window.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={reserveQuickPass}
                      className="group flex w-full items-center justify-between rounded-xl bg-slate-900 px-4 py-3.5 text-left text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-700 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Zap size={16} /> Book Quick-Pass Slot
                      </span>
                      <ArrowRight className="transition-transform group-hover:translate-x-1" size={17} />
                    </button>
                    <p className={`mt-2 text-center text-[10px] leading-4 ${TEXT_MUTED}`}>
                      A digital token will hold this arrival window in the prototype.
                    </p>
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}

        {activeTab === "portions" && (
          <div key="portions" className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(330px,0.78fr)] animate-[arrive_.4s_ease-out_both]">
            <section className={`${PANEL_CLASS} p-4 sm:p-6`}>
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-lg font-bold tracking-tight ${TEXT_MAIN}`}>Your meal tray</h3>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      5 mess staples
                    </span>
                  </div>
                  <p className={`mt-1 text-xs leading-5 ${TEXT_MUTED}`}>
                    Pick what you expect to eat. Every serving updates the waste estimate instantly.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                  <Leaf size={13} /> Right-size your plate
                </span>
              </div>

              <div className="space-y-3">
                {PORTION_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const selectedPortion = portions[item.id];
                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors dark:border-slate-800 dark:bg-[#111820] sm:p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-[190px] flex-1 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300">
                            <Icon size={19} strokeWidth={1.8} />
                          </div>
                          <div className="min-w-0">
                            <h4 className={`text-sm font-bold ${TEXT_MAIN}`}>{item.name}</h4>
                            <p className={`mt-0.5 text-[10px] leading-4 ${TEXT_MUTED}`}>{item.description}</p>
                          </div>
                        </div>
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                          Default: {item.serving}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                        {PORTION_OPTIONS.map((option) => {
                          const selected = selectedPortion === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => updatePortion(item.id, option.id)}
                              className={`min-h-[43px] rounded-lg border px-2 py-1.5 text-left transition-all duration-200 ${
                                selected
                                  ? "border-amber-400 bg-amber-100/80 text-amber-950 ring-1 ring-amber-400/20 dark:border-amber-400/60 dark:bg-amber-400/10 dark:text-amber-200"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#151c24] dark:text-slate-300 dark:hover:border-slate-500"
                              }`}
                            >
                              <span className="block text-[9px] font-bold leading-3">{option.label}</span>
                              <span className="mt-0.5 block text-[9px] leading-3 opacity-70">{option.amount}</span>
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>

              <form onSubmit={submitMealPreference} className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className={`max-w-md text-[11px] leading-5 ${TEXT_MUTED}`}>
                    This choice is saved to the local prototype feed only. No student data leaves this page.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-700 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                  >
                    <Check size={15} /> Submit Meal Preference
                  </button>
                </div>
                {portionMessage && (
                  <p role="status" className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {portionMessage}
                  </p>
                )}
              </form>
            </section>

            <aside className="space-y-5">
              <section className={`${PANEL_CLASS} overflow-hidden`}>
                <div className="bg-gradient-to-br from-amber-500 to-orange-500 px-5 py-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-white/90">
                      <BarChart3 size={17} />
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em]">Live impact calculator</span>
                    </div>
                    <span className="rounded-full bg-white/15 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                      Simulated
                    </span>
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold text-white/80">Estimated plate waste prevented</p>
                      <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
                        {portionWaste}<span className="ml-1.5 text-base font-semibold">g</span>
                      </p>
                    </div>
                    <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                      <Leaf size={23} />
                    </div>
                  </div>
                  <p className="mt-2 max-w-xs text-[10px] leading-4 text-white/80">
                    Compared with a fixed full-scoop tray, using the current portion choices.
                  </p>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.12em] ${TEXT_MUTED}`}>At 500 LPU students / day</p>
                      <p className={`mt-1 text-sm ${TEXT_MUTED}`}>Projected food saved</p>
                    </div>
                    <p className={`text-2xl font-bold tracking-tight tabular-nums ${TEXT_MAIN}`}>
                      {dailySavedKg}<span className="ml-1 text-xs font-semibold">kg</span>
                    </p>
                  </div>
                  <div className="pt-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                          <ShieldCheck size={16} />
                        </div>
                        <div>
                          <p className={`text-[11px] font-bold ${TEXT_MAIN}`}>Zero-Waste Streak</p>
                          <p className={`text-[9px] ${TEXT_MUTED}`}>{personalizedCount} of 5 portions right-sized</p>
                        </div>
                      </div>
                      <span className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{greenScore}%</span>
                    </div>
                    <div
                      aria-label={`Green Campus badge progress ${greenScore}%`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={greenScore}
                      className="h-2.5 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950"
                      role="progressbar"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-500"
                        style={{ width: `${greenScore}%` }}
                      />
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-[9px] leading-4 text-emerald-700 dark:text-emerald-300">
                      <Leaf size={11} /> {greenScore >= 70 ? "Green Campus badge unlocked" : "Keep tailoring portions to fill your Green Campus badge"}
                    </p>
                  </div>
                </div>
              </section>

              <section className={`${PANEL_CLASS} p-4 sm:p-5`}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className={`text-sm font-bold ${TEXT_MAIN}`}>Recent portion choices</h3>
                    <p className={`mt-1 text-[10px] ${TEXT_MUTED}`}>Local prototype activity feed</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {portionFeed.length} recent
                  </span>
                </div>
                <div className="space-y-0">
                  {portionFeed.map((entry, index) => (
                    <div
                      key={entry.id}
                      className={`flex items-start gap-3 py-3 ${index < portionFeed.length - 1 ? "border-b border-slate-100 dark:border-slate-800" : ""}`}
                    >
                      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${entry.who === "Your tray" ? "bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300"}`}>
                        {entry.who === "Your tray" ? <Check size={15} /> : <Utensils size={14} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-[11px] font-bold ${TEXT_MAIN}`}>{entry.who}</p>
                          <time className={`shrink-0 text-[9px] ${TEXT_MUTED}`}>{entry.time}</time>
                        </div>
                        <p className={`mt-1 text-[10px] leading-4 ${TEXT_MUTED}`}>{entry.summary}</p>
                        <p className="mt-1 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                          ~{entry.grams} g estimated waste prevented
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <p className={`px-1 text-[9px] leading-4 ${TEXT_MUTED}`}>
                Model estimate uses sample serving weights and assumed leftover risk rates. Actual results vary by appetite and service size.
              </p>
            </aside>
          </div>
        )}

        {activeTab === "research" && (
          <div key="research" className="animate-[arrive_.4s_ease-out_both]">
            <section className={`${PANEL_CLASS} mb-5 p-3`} aria-label="Research insight filters">
              <div className="flex gap-1.5 overflow-x-auto">
                {RESEARCH_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={researchFilter === filter.id}
                    onClick={() => setResearchFilter(filter.id)}
                    className={`shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                      researchFilter === filter.id
                        ? "bg-slate-900 text-white shadow-sm dark:bg-amber-500 dark:text-slate-950"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="mb-5">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-lg font-bold tracking-tight ${TEXT_MAIN}`}>
                      {researchFilter === "pilot" ? "Pilot test signals" : "Observed root causes"}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {visibleInsights.length} insights
                    </span>
                  </div>
                  <p className={`mt-1 text-xs leading-5 ${TEXT_MUTED}`}>
                    {researchFilter === "pilot"
                      ? "Illustrative changes modelled by the prototype, not a live campus deployment."
                      : "Signals from sample student conversations and mess-floor observations."}
                  </p>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                  {researchFilter === "students" ? "Student interviews" : researchFilter === "staff" ? "Mess staff feedback" : researchFilter === "pilot" ? "Prototype pilot" : "Field research"}
                </span>
              </div>
              {visibleInsights.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {visibleInsights.map((insight, index) => {
                    const Icon = insight.icon;
                    return (
                      <article
                        key={insight.id}
                        className={`${PANEL_CLASS} p-4 transition-all duration-200 hover:-translate-y-0.5 sm:p-5`}
                        style={{ animationDelay: `${index * 45}ms` }}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${insight.accent}`}>
                            <Icon size={19} />
                          </div>
                          <div className="min-w-0">
                            <div className="mb-1.5 flex flex-wrap items-center gap-2">
                              <span className="text-[9px] font-bold uppercase tracking-[0.11em] text-slate-400 dark:text-slate-500">{insight.tag}</span>
                              {insight.source === "pilot" && <Check size={12} className="text-emerald-600 dark:text-emerald-400" />}
                            </div>
                            <h4 className={`text-sm font-bold leading-5 ${TEXT_MAIN}`}>{insight.title}</h4>
                            <p className={`mt-1.5 text-xs leading-5 ${TEXT_MUTED}`}>{insight.detail}</p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className={`${PANEL_CLASS} p-5 text-sm ${TEXT_MUTED}`}>
                  No insights match this filter yet. Add a field observation below to extend the board.
                </div>
              )}
            </section>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
              <section className={`${PANEL_CLASS} p-4 sm:p-6`}>
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className={`text-base font-bold tracking-tight ${TEXT_MAIN}`}>Before vs. after pilot</h3>
                      <BarChart3 size={16} className="text-amber-600 dark:text-amber-400" />
                    </div>
                    <p className={`mt-1 text-[11px] leading-5 ${TEXT_MUTED}`}>
                      Illustrative average outcomes from the prototype scenario.
                    </p>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[9px] font-bold text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
                    Prototype Simulation Data
                  </span>
                </div>
                <div className="mb-4 flex items-center gap-4 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className={`inline-flex items-center gap-1.5 text-[10px] ${TEXT_MUTED}`}>
                    <span className="h-2 w-2 rounded-full bg-slate-400" /> Before prototype
                  </span>
                  <span className={`inline-flex items-center gap-1.5 text-[10px] ${TEXT_MUTED}`}>
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> After prototype
                  </span>
                </div>
                <ComparisonMetric
                  label="Average wait time"
                  before={18}
                  after={6}
                  unit="min"
                  afterWidth={33}
                  reduction="67% lower"
                />
                <ComparisonMetric
                  label="Average plate wastage per student"
                  before={145}
                  after={42}
                  unit="g"
                  afterWidth={29}
                  reduction="71% lower"
                />
                <p className={`mt-4 text-[9px] leading-4 ${TEXT_MUTED}`}>
                  Illustrative comparison only. These values demonstrate the project model and are not verified LPU operational measurements.
                </p>
              </section>

              <section className={`${PANEL_CLASS} p-4 sm:p-6`}>
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MessageSquareText size={17} className="text-amber-600 dark:text-amber-400" />
                      <h3 className={`text-base font-bold tracking-tight ${TEXT_MAIN}`}>Field notebook</h3>
                    </div>
                    <p className={`mt-1 text-[11px] leading-5 ${TEXT_MUTED}`}>
                      Add a research note to the local project board.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {observations.length} notes
                  </span>
                </div>

                <form onSubmit={addObservation} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Role</span>
                      <div className="relative">
                        <select
                          value={formRole}
                          onChange={(event) => setFormRole(event.target.value as NoteRole)}
                          className={`w-full appearance-none rounded-lg px-3 py-2.5 pr-8 text-xs outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 ${CONTROL_CLASS}`}
                        >
                          <option>Student</option>
                          <option>Mess Staff</option>
                          <option>Evaluator</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      </div>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Category</span>
                      <div className="relative">
                        <select
                          value={formCategory}
                          onChange={(event) => setFormCategory(event.target.value as NoteCategory)}
                          className={`w-full appearance-none rounded-lg px-3 py-2.5 pr-8 text-xs outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 ${CONTROL_CLASS}`}
                        >
                          <option>Queue</option>
                          <option>Wastage</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      </div>
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Observation / test note</span>
                    <textarea
                      value={formNote}
                      onChange={(event) => setFormNote(event.target.value)}
                      maxLength={280}
                      rows={3}
                      placeholder="What did you notice at the counter or on the tray?"
                      className={`w-full resize-y rounded-lg px-3 py-2.5 text-xs leading-5 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 dark:placeholder:text-slate-600 ${CONTROL_CLASS}`}
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[9px] ${TEXT_MUTED}`}>{formNote.length}/280 characters</span>
                    <button
                      type="submit"
                      disabled={!formNote.trim()}
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                    >
                      Add field note <ArrowRight size={14} />
                    </button>
                  </div>
                </form>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className={`text-[11px] font-bold ${TEXT_MAIN}`}>Recent observations</h4>
                    <span className={`text-[9px] ${TEXT_MUTED}`}>
                      {researchFilter === "all" ? "All roles" : researchFilter === "students" ? "Student entries" : researchFilter === "staff" ? "Staff entries" : "Evaluator entries"}
                    </span>
                  </div>
                  <div className="max-h-[310px] space-y-0 overflow-y-auto pr-1">
                    {visibleObservations.length > 0 ? (
                      visibleObservations.map((observation, index) => (
                        <article
                          key={observation.id}
                          className={`py-3 ${index < visibleObservations.length - 1 ? "border-b border-slate-100 dark:border-slate-800" : ""}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                {observation.role}
                              </span>
                              <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${observation.category === "Queue" ? "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300" : "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"}`}>
                                {observation.category}
                              </span>
                            </div>
                            <time className={`text-[9px] ${TEXT_MUTED}`}>{observation.time}</time>
                          </div>
                          <p className={`mt-2 text-[11px] leading-5 ${TEXT_MAIN}`}>{observation.note}</p>
                        </article>
                      ))
                    ) : (
                      <p className={`py-4 text-xs ${TEXT_MUTED}`}>No notes in this filter yet.</p>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        <footer className="mt-8 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <p className={`text-[10px] leading-5 ${TEXT_MUTED}`}>
            <span className="font-bold text-slate-600 dark:text-slate-300">Prototype Simulation Data:</span> all crowd levels, wait times, bookings, portion impacts, field notes and pilot comparisons are sample values for this LPU student project. This self-contained prototype does not connect to live mess systems.
          </p>
        </footer>
      </main>

      {manageOpen && activeToken && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setManageOpen(false)}
        >
          <section
            aria-labelledby="manage-pass-title"
            aria-modal="true"
            role="dialog"
            className="my-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-950/20 animate-[arrive_.25s_ease-out_both] dark:border-slate-700 dark:bg-[#151c24] sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber-700 dark:text-amber-400">Quick-pass management</p>
                <h3 id="manage-pass-title" className={`mt-1 text-lg font-bold ${TEXT_MAIN}`}>Cancel or reschedule</h3>
                <p className={`mt-1 text-xs leading-5 ${TEXT_MUTED}`}>
                  Moving or cancelling this pass updates the selected window's simulated crowd count.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close quick-pass management"
                onClick={() => setManageOpen(false)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 dark:bg-slate-900/70">
              <p className={`text-[10px] font-semibold ${TEXT_MUTED}`}>{activeToken.id} / {activeToken.hostel} / {MEAL_SLOTS.find((slot) => slot.id === activeToken.meal)?.label}</p>
              <p className={`mt-1 text-xs font-bold ${TEXT_MAIN}`}>{MEAL_WINDOWS[activeToken.meal][activeToken.windowIndex]}</p>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className={`text-xs font-bold ${TEXT_MAIN}`}>Choose a new 15-minute window</h4>
                <span className={`text-[9px] ${TEXT_MUTED}`}>{MEAL_SLOTS.find((slot) => slot.id === activeToken.meal)?.range}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MEAL_WINDOWS[activeToken.meal].map((window, index) => {
                  const count =
                    baseCrowd(activeToken.hostel, activeToken.meal, index) +
                    (bookings[bookingKey(activeToken.hostel, activeToken.meal, index)] ?? 0);
                  const status = crowdStatus(count);
                  const selected = index === rescheduleIndex;
                  return (
                    <button
                      key={window}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setRescheduleIndex(index)}
                      className={`rounded-xl border p-2.5 text-left transition-all duration-200 ${
                        selected
                          ? "border-amber-400 bg-amber-50 ring-2 ring-amber-400/20 dark:border-amber-400/60 dark:bg-amber-400/10"
                          : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-[#111820] dark:hover:border-slate-500"
                      }`}
                    >
                      <span className={`block text-[9px] font-bold leading-4 ${TEXT_MAIN}`}>{window}</span>
                      <span className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-1.5 py-1 text-[8px] font-bold ${status.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} /> {status.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={cancelQuickPass}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-400/10"
              >
                <X size={14} /> Cancel pass
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setManageOpen(false)}
                  className={`rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-800 ${CONTROL_CLASS}`}
                >
                  Keep current pass
                </button>
                <button
                  type="button"
                  disabled={rescheduleIndex === activeToken.windowIndex}
                  onClick={rescheduleQuickPass}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                >
                  Move pass <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}