/**
 * Helpers for 買付一覧: summary, filters, sort, enrichment (mock-friendly).
 */

export const STAGE_DEFS = [
  {
    key: "BUY_APPLICATION",
    label: "買付申込",
    short: "買付",
    owner: "ユーザー → VAS担当",
  },
  {
    key: "SALES_CONTRACT",
    label: "売買契約",
    short: "契約",
    owner: "VAS担当 → ユーザー確認",
  },
  {
    key: "LOAN_APPROVAL",
    label: "融資本承認",
    short: "融資",
    owner: "ユーザー → VAS担当",
  },
  {
    key: "SETTLEMENT",
    label: "決済・引渡",
    short: "決済",
    owner: "VAS担当 → ユーザー確認",
  },
] as const;

export type StageKey = (typeof STAGE_DEFS)[number]["key"];

export type PurchaseDoc = { id: string; document_type: string; status: string };

export type PurchaseWithProperty = {
  id: string;
  property_id: string;
  stage?: number;
  current_stage: string;
  status: string;
  created_at: string;
  property: {
    id: string;
    title: string;
    price: number;
    yield: number | null;
    address?: string;
    source_platform?: string;
  };
  documents?: PurchaseDoc[];
};

export type StatusFilter = "all" | "in_progress" | "completed";
export type YieldFilter = "all" | "lt5" | "5to7" | "gt7";
export type PriceFilter = "all" | "to3000" | "3000to7000" | "gt7000";
export type DeadlineFilter = "all" | "overdue" | "upcoming";
export type SortKey = "deadline" | "yield" | "price";

export type SummaryFilterKey =
  | "all"
  | StatusFilter
  | "step_buy"
  | "step_sales"
  | "step_loan"
  | "step_settlement";

export type PurchaseListItem = PurchaseWithProperty & {
  region: string;
  nearestDeadline: Date | null;
  pendingTaskCount: number;
  progressPercent: number;
  assignee: string | null;
  isHighYield: boolean;
  isDeadlineWarning: boolean;
};

const ASSIGNEES = ["田中", "佐藤", "鈴木", "山本", "高橋"];

export function getStageIndex(p: PurchaseWithProperty): number {
  if (p.stage != null && p.stage >= 1 && p.stage <= 4) return p.stage - 1;
  return STAGE_DEFS.findIndex((s) => s.key === p.current_stage);
}

/** 万円 */
export function priceInMan(price: number): number {
  return price / 10_000;
}

export function extractRegion(title: string, address?: string): string {
  const t = `${address ?? ""} ${title}`;
  const rules: [RegExp, string][] = [
    [/東京都|新宿|渋谷|港区|世田谷|品川|東京/, "東京"],
    [/横浜|神奈川/, "横浜"],
    [/大阪|北区|中央区.*大阪/, "大阪"],
    [/名古屋|愛知/, "名古屋"],
    [/福岡|博多/, "福岡"],
    [/神戸|兵庫/, "神戸"],
    [/さいたま|大宮/, "さいたま"],
    [/札幌|北海道/, "札幌"],
    [/広島/, "広島"],
    [/仙台|宮城/, "仙台"],
  ];
  for (const [re, name] of rules) {
    if (re.test(t)) return name;
  }
  return "その他";
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Synthetic deadline: stable per id, spread over ±30 days from now */
function syntheticDeadline(p: PurchaseWithProperty): Date {
  const d = new Date();
  const dayOff = (hashId(p.id) % 41) - 15;
  d.setDate(d.getDate() + dayOff);
  d.setHours(18, 0, 0, 0);
  return d;
}

function pendingTaskCount(p: PurchaseWithProperty): number {
  const docs = p.documents ?? [];
  const idx = getStageIndex(p);
  if (p.status === "completed") return 0;
  if (docs.length > 0) {
    return docs.filter((d) => d.status !== "CONFIRMED").length;
  }
  if (idx === 1) return 3;
  if (idx === 3) return 2;
  if (idx === 2) return 1;
  return Math.max(1, 4 - idx);
}

export function enrichPurchase(p: PurchaseWithProperty): PurchaseListItem {
  const idx = getStageIndex(p);
  const safeIdx = idx < 0 ? 0 : idx;
  const progressPercent =
    p.status === "completed" ? 100 : Math.round(((safeIdx + 0.35) / 4) * 100);
  const y = p.property?.yield;
  const isHighYield = y != null && y >= 7;
  const nearestDeadline = p.status === "completed" ? null : syntheticDeadline(p);
  const now = new Date();
  const warnDays = 3;
  let isDeadlineWarning = false;
  if (nearestDeadline && p.status !== "completed") {
    const diff = (nearestDeadline.getTime() - now.getTime()) / 86400000;
    isDeadlineWarning = diff >= 0 && diff <= warnDays;
  }
  const assignee = ASSIGNEES[hashId(p.id) % ASSIGNEES.length];
  return {
    ...p,
    region: extractRegion(p.property?.title ?? "", p.property?.address),
    nearestDeadline,
    pendingTaskCount: pendingTaskCount(p),
    progressPercent: Math.min(100, progressPercent),
    assignee,
    isHighYield,
    isDeadlineWarning,
  };
}

export type SummaryStats = {
  total: number;
  inProgress: number;
  completed: number;
  stepBuy: number;
  stepSales: number;
  stepLoan: number;
  stepSettlement: number;
  totalInvestmentMan: number;
  avgYield: number | null;
};

export function computeSummary(items: PurchaseListItem[]): SummaryStats {
  const total = items.length;
  let inProgress = 0;
  let completed = 0;
  let stepBuy = 0;
  let stepSales = 0;
  let stepLoan = 0;
  let stepSettlement = 0;
  let sumYield = 0;
  let nYield = 0;
  let totalInvestmentMan = 0;

  for (const p of items) {
    const running =
      p.status === "in_progress" ||
      p.status === "active" ||
      p.status === "pending";

    if (p.status === "completed") completed++;
    else if (running) inProgress++;

    const sk = p.current_stage as StageKey;
    if (sk === "BUY_APPLICATION") stepBuy++;
    else if (sk === "SALES_CONTRACT") stepSales++;
    else if (sk === "LOAN_APPROVAL") stepLoan++;
    else if (sk === "SETTLEMENT") stepSettlement++;

    const price = p.property?.price;
    if (price != null) totalInvestmentMan += priceInMan(price);
    if (p.property?.yield != null) {
      sumYield += p.property.yield;
      nYield++;
    }
  }

  return {
    total,
    inProgress,
    completed,
    stepBuy,
    stepSales,
    stepLoan,
    stepSettlement,
    totalInvestmentMan,
    avgYield: nYield > 0 ? Math.round((sumYield / nYield) * 10) / 10 : null,
  };
}

function matchesYield(y: number | null, f: YieldFilter): boolean {
  if (f === "all" || y == null) return f === "all";
  if (f === "lt5") return y < 5;
  if (f === "5to7") return y >= 5 && y <= 7;
  if (f === "gt7") return y > 7;
  return true;
}

function matchesPrice(price: number | null, f: PriceFilter): boolean {
  if (f === "all" || price == null) return f === "all";
  const m = priceInMan(price);
  if (f === "to3000") return m < 3000;
  if (f === "3000to7000") return m >= 3000 && m <= 7000;
  if (f === "gt7000") return m > 7000;
  return true;
}

function matchesDeadline(p: PurchaseListItem, f: DeadlineFilter): boolean {
  if (f === "all") return true;
  if (!p.nearestDeadline || p.status === "completed") return false;
  const now = new Date();
  const t = p.nearestDeadline.getTime();
  const days = (t - now.getTime()) / 86400000;
  if (f === "overdue") return days < 0;
  if (f === "upcoming") return days >= 0 && days <= 7;
  return true;
}

export function filterPurchases(
  items: PurchaseListItem[],
  search: string,
  status: StatusFilter,
  step: StageKey | "all",
  yieldF: YieldFilter,
  priceF: PriceFilter,
  deadlineF: DeadlineFilter,
  assignee: string | "all"
): PurchaseListItem[] {
  const q = search.trim().toLowerCase();
  return items.filter((p) => {
    if (q) {
      const blob = `${p.property?.title ?? ""} ${p.region} ${p.property?.address ?? ""}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    if (status === "in_progress") {
      if (p.status === "completed") return false;
    } else if (status === "completed") {
      if (p.status !== "completed") return false;
    }
    if (step !== "all" && p.current_stage !== step) return false;
    if (!matchesYield(p.property?.yield ?? null, yieldF)) return false;
    if (!matchesPrice(p.property?.price ?? null, priceF)) return false;
    if (!matchesDeadline(p, deadlineF)) return false;
    if (assignee !== "all" && p.assignee !== assignee) return false;
    return true;
  });
}

export function applySummaryCardFilter(
  items: PurchaseListItem[],
  key: SummaryFilterKey
): PurchaseListItem[] {
  if (key === "all") return items;
  if (key === "in_progress") {
    return items.filter(
      (p) =>
        p.status !== "completed" &&
        (p.status === "in_progress" ||
          p.status === "active" ||
          p.status === "pending")
    );
  }
  if (key === "completed") return items.filter((p) => p.status === "completed");
  if (key === "step_buy")
    return items.filter((p) => p.current_stage === "BUY_APPLICATION");
  if (key === "step_sales")
    return items.filter((p) => p.current_stage === "SALES_CONTRACT");
  if (key === "step_loan")
    return items.filter((p) => p.current_stage === "LOAN_APPROVAL");
  if (key === "step_settlement")
    return items.filter((p) => p.current_stage === "SETTLEMENT");
  return items;
}

export function sortPurchases(
  items: PurchaseListItem[],
  sort: SortKey
): PurchaseListItem[] {
  const copy = [...items];
  if (sort === "deadline") {
    copy.sort((a, b) => {
      const ta = a.nearestDeadline?.getTime() ?? Infinity;
      const tb = b.nearestDeadline?.getTime() ?? Infinity;
      return ta - tb;
    });
  } else if (sort === "yield") {
    copy.sort((a, b) => (b.property?.yield ?? -1) - (a.property?.yield ?? -1));
  } else if (sort === "price") {
    copy.sort((a, b) => (b.property?.price ?? 0) - (a.property?.price ?? 0));
  }
  return copy;
}

export function uniqueAssignees(items: PurchaseListItem[]): string[] {
  const s = new Set<string>();
  for (const p of items) {
    if (p.assignee) s.add(p.assignee);
  }
  return Array.from(s).sort();
}
