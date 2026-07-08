"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Building2,
  ChevronRight,
  Check,
  FileText,
  Search,
  JapaneseYen,
  Eye,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  Calendar,
  TrendingUp,
  Home,
  LayoutGrid,
  List,
  AlertTriangle,
  Clock,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  STAGE_DEFS,
  enrichPurchase,
  computeSummary,
  filterPurchases,
  sortPurchases,
  applySummaryCardFilter,
  uniqueAssignees,
  priceInMan,
  getStageIndex,
  type PurchaseWithProperty,
  type PurchaseListItem,
  type PurchaseDoc,
  type SummaryFilterKey,
  type StatusFilter,
  type YieldFilter,
  type PriceFilter,
  type DeadlineFilter,
  type SortKey,
  type StageKey,
} from "@/lib/purchases-list-utils";
import type { BankListItem } from "@/lib/bank-types";
import { BankQuickAddModal } from "@/components/purchases/bank-quick-add-modal";

type LoanFormState = {
  selectedBankId: string;
  approvalDate: string;
  interestRate: string;
  loanTerm: string;
  loanAmount: string;
};

const EMPTY_LOAN_FORM: LoanFormState = {
  selectedBankId: "",
  approvalDate: "",
  interestRate: "",
  loanTerm: "",
  loanAmount: "",
};

const DOC_TYPE_LABELS: Record<string, string> = {
  SALE_CONTRACT: "売買契約書",
  BROKERAGE_CONTRACT: "媒介契約書",
  IMPORTANT_EXPLANATION: "重要事項説明書",
  PAYMENT_AGREEMENT: "支払約定書",
  SETTLEMENT_STATEMENT: "決済明細",
};

const DOC_STATUS_LABEL: Record<string, string> = {
  PENDING: "確認待ち",
  VIEWED: "閲覧",
  CONFIRMED: "確認済",
};

/** Dev/test: sample PDF paths when file_url is not set */
const SAMPLE_PDF_BY_DOC_TYPE: Record<string, string> = {
  SALE_CONTRACT: "/sample-documents/baibai-keiyakusho.pdf",
  BROKERAGE_CONTRACT: "/sample-documents/baikai-keiyakusho.pdf",
  IMPORTANT_EXPLANATION: "/sample-documents/juyou-jikou-setsumeisho.pdf",
  PAYMENT_AGREEMENT: "/sample-documents/payment-agreement.pdf",
  SETTLEMENT_STATEMENT: "/sample-documents/settlement-detail.pdf",
};

const NEXT_ACTIONS: Record<string, { action: string; deadline: string }> = {
  BUY_APPLICATION: { action: "買付申込書の確認", deadline: "3/20" },
  SALES_CONTRACT: { action: "売買契約書の確認", deadline: "3/15" },
  LOAN_APPROVAL: { action: "融資審査書類の提出", deadline: "3/25" },
  SETTLEMENT: { action: "決済日・引渡の確認", deadline: "4/10" },
};

function getDocsForStage(stage: number): string[] {
  if (stage === 2) return ["SALE_CONTRACT", "BROKERAGE_CONTRACT", "IMPORTANT_EXPLANATION"];
  if (stage === 4) return ["PAYMENT_AGREEMENT", "SETTLEMENT_STATEMENT"];
  return [];
}

const DUMMY_PURCHASES: PurchaseWithProperty[] = (() => {
  const titles = [
    "【高利回り】東京都新宿区一棟アパート",
    "中古マンション 新築未入居 横浜市",
    "収益用戸建 大阪市北区",
    "ワンルーム投資 名古屋市中区",
    "アパート経営 福岡市博多区",
    "築浅マンション 神戸市中央区",
    "一棟貸し さいたま市大宮区",
    "区分マンション 札幌市中央区",
    "店舗付き住宅 広島市中区",
    "中古アパート 仙台市青葉区",
  ];
  const stages = ["BUY_APPLICATION", "SALES_CONTRACT", "LOAN_APPROVAL", "SETTLEMENT"] as const;
  const prices = [85000000, 45000000, 62000000, 38000000, 52000000, 41000000, 72000000, 35000000, 58000000, 44000000];
  const yields = [7.2, 4.5, 5.8, 6.1, 5.4, 4.8, 6.5, 5.0, 5.9, 5.2];
  const baseDate = new Date();
  return Array.from({ length: 10 }, (_, i) => ({
    id: `dummy-purchase-${i + 1}`,
    property_id: `dummy-prop-${i + 1}`,
    stage: (i % 4) + 1,
    current_stage: stages[i % 4],
    status: i === 9 ? "completed" : "in_progress",
    created_at: new Date(baseDate.getTime() - (9 - i) * 24 * 60 * 60 * 1000).toISOString(),
    property: {
      id: `dummy-prop-${i + 1}`,
      title: titles[i],
      price: prices[i],
      yield: yields[i],
      address: "",
      source_platform: ["RAKUMACHI", "SUUMO", "HOMES"][i % 3],
    },
    documents: [],
  }));
})();

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseWithProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [propertySearch, setPropertySearch] = useState("");
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedPurchaseId, setExpandedPurchaseId] = useState<string | null>(null);
  const [documentModal, setDocumentModal] = useState<{
    open: boolean;
    purchaseId: string;
    docId: string;
    document_type?: string;
    title?: string;
    property?: { title?: string; address?: string };
    contractPrice?: number;
    depositAmount?: number;
    file_url?: string | null;
  }>({ open: false, purchaseId: "", docId: "" });
  const [documentModalLoading, setDocumentModalLoading] = useState(false);
  const [banks, setBanks] = useState<BankListItem[]>([]);
  const [loanForms, setLoanForms] = useState<Record<string, LoanFormState>>({});
  const [loanSubmitting, setLoanSubmitting] = useState<string | null>(null);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankModalPurchaseId, setBankModalPurchaseId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [stepFilter, setStepFilter] = useState<StageKey | "all">("all");
  const [yieldFilter, setYieldFilter] = useState<YieldFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [deadlineFilter, setDeadlineFilter] = useState<DeadlineFilter>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("deadline");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [summaryCardKey, setSummaryCardKey] = useState<SummaryFilterKey>("all");

  const fetchPurchases = async () => {
    try {
      const res = await fetch("/api/purchases");
      const data = await res.json().catch(() => null);
      if (!res.ok || data == null) {
        setPurchases([]);
        return;
      }
      setPurchases(Array.isArray(data) ? data : []);
    } catch {
      setPurchases([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchBanks = async () => {
    try {
      const res = await fetch("/api/banks");
      if (!res.ok) throw new Error("Failed to fetch banks");
      const data = await res.json();
      setBanks(Array.isArray(data) ? (data as BankListItem[]) : []);
    } catch (e) {
      console.error(e);
      setBanks([]);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  /** Hydrate loan row from server once per purchase (no overwrite after user edits). */
  useEffect(() => {
    setLoanForms((prev) => {
      const next = { ...prev };
      for (const p of purchases) {
        if (p.current_stage !== "LOAN_APPROVAL") continue;
        if (prev[p.id]) continue;
        const ext = p as Record<string, unknown>;
        next[p.id] = {
          selectedBankId: typeof ext.bank_id === "string" ? ext.bank_id : "",
          approvalDate:
            ext.approval_date != null && ext.approval_date !== ""
              ? String(ext.approval_date).slice(0, 10)
              : "",
          interestRate: ext.interest_rate != null ? String(ext.interest_rate) : "",
          loanTerm: ext.loan_term != null ? String(ext.loan_term) : "",
          loanAmount:
            ext.loan_amount != null ? String(Math.round(Number(ext.loan_amount))) : "",
        };
      }
      return next;
    });
  }, [purchases]);

  const fetchProperties = async () => {
    try {
      const res = await fetch("/api/properties");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setProperties(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setProperties([]);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      fetchProperties();
      setSelectedPropertyId(null);
      setPropertySearch("");
    }
  }, [isModalOpen]);

  const displayPurchases = purchases.length > 0 ? purchases : DUMMY_PURCHASES;

  const enrichedItems = useMemo(
    () => displayPurchases.map(enrichPurchase),
    [displayPurchases]
  );

  const stats = useMemo(() => computeSummary(enrichedItems), [enrichedItems]);

  const assigneeOptions = useMemo(() => uniqueAssignees(enrichedItems), [enrichedItems]);

  const afterSummary = useMemo(
    () => applySummaryCardFilter(enrichedItems, summaryCardKey),
    [enrichedItems, summaryCardKey]
  );

  const filteredSorted = useMemo(() => {
    const list = filterPurchases(
      afterSummary,
      searchQuery,
      statusFilter,
      stepFilter,
      yieldFilter,
      priceFilter,
      deadlineFilter,
      assigneeFilter
    );
    return sortPurchases(list, sortKey);
  }, [
    afterSummary,
    searchQuery,
    statusFilter,
    stepFilter,
    yieldFilter,
    priceFilter,
    deadlineFilter,
    assigneeFilter,
    sortKey,
  ]);

  const docStatusLabel = (status: string) =>
    DOC_STATUS_LABEL[status] ?? (status === "CONFIRMED" ? "確認済" : status === "VIEWED" ? "閲覧" : "確認待ち");

  const openDocumentViewer = async (
    purchaseId: string,
    docId: string,
    documentTypeFromList?: string
  ) => {
    setDocumentModal({ open: true, purchaseId, docId, document_type: documentTypeFromList });
    setDocumentModalLoading(true);
    try {
      const res = await fetch(`/api/purchases/${purchaseId}/documents/${docId}`);
      if (!res.ok) throw new Error("Failed to load document");
      const data = await res.json();
      const prop = data.purchase?.property;
      const contractPrice = data.purchase?.offer_price ?? prop?.price ?? 0;
      const depositAmount = data.purchase?.deposit_amount ?? 0;
      setDocumentModal((prev) => ({
        ...prev,
        open: true,
        document_type: data.document_type ?? documentTypeFromList,
        title: (data.document_type ?? documentTypeFromList) ? DOC_TYPE_LABELS[data.document_type ?? documentTypeFromList!] ?? (data.document_type ?? documentTypeFromList) : "契約書",
        property: prop ? { title: prop.title, address: prop.address } : undefined,
        contractPrice,
        depositAmount,
        file_url: data.file_url ?? null,
      }));
    } catch (e) {
      if (documentTypeFromList && SAMPLE_PDF_BY_DOC_TYPE[documentTypeFromList]) {
        setDocumentModal((prev) => ({
          ...prev,
          open: true,
          document_type: documentTypeFromList,
          title: DOC_TYPE_LABELS[documentTypeFromList] ?? documentTypeFromList,
          file_url: null,
        }));
      } else {
        toast.error("書類の読み込みに失敗しました");
        setDocumentModal((prev) => ({ ...prev, open: false }));
      }
    } finally {
      setDocumentModalLoading(false);
    }
  };

  const confirmDocument = async (purchaseId: string, docId: string) => {
    try {
      const res = await fetch(`/api/purchases/${purchaseId}/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (!res.ok) throw new Error("Failed to confirm");
      toast.success("確認済にしました");
      await fetchPurchases();
    } catch (e) {
      toast.error("更新に失敗しました");
    }
  };

  const ensureDocumentThenConfirm = async (purchaseId: string, documentType: string) => {
    try {
      const createRes = await fetch(`/api/purchases/${purchaseId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document_type: documentType }),
      });
      if (!createRes.ok) throw new Error("Failed to create document");
      const doc = await createRes.json();
      await confirmDocument(purchaseId, doc.id);
    } catch (e) {
      toast.error("書類の確認に失敗しました");
    }
  };

  const applyBankSelection = (purchaseId: string, bankId: string) => {
    const bank = banks.find((b) => b.id === bankId);
    setLoanForms((prev) => ({
      ...prev,
      [purchaseId]: {
        ...(prev[purchaseId] ?? EMPTY_LOAN_FORM),
        selectedBankId: bankId,
        interestRate:
          bank?.interest_rate != null ? String(bank.interest_rate) : "",
        loanTerm: bank?.loan_term != null ? String(bank.loan_term) : "",
        loanAmount:
          bank?.loan_amount != null
            ? String(Math.round(bank.loan_amount))
            : "",
      },
    }));
  };

  const handleBankCreated = (bank: BankListItem) => {
    const pid = bankModalPurchaseId;
    setBanks((prev) => [...prev, bank]);
    if (pid) {
      setLoanForms((prev) => ({
        ...prev,
        [pid]: {
          ...(prev[pid] ?? EMPTY_LOAN_FORM),
          selectedBankId: bank.id,
          interestRate:
            bank.interest_rate != null ? String(bank.interest_rate) : "",
          loanTerm: bank.loan_term != null ? String(bank.loan_term) : "",
          loanAmount:
            bank.loan_amount != null
              ? String(Math.round(bank.loan_amount))
              : "",
        },
      }));
    }
    toast.success("銀行を登録しました");
  };

  const submitLoanApproval = async (purchaseId: string) => {
    const form = loanForms[purchaseId] ?? EMPTY_LOAN_FORM;
    if (!form.selectedBankId) {
      toast.error("銀行を選択してください");
      return;
    }
    setLoanSubmitting(purchaseId);
    try {
      const body: Record<string, unknown> = {
        stage: 4,
        bank_id: form.selectedBankId,
      };
      if (form.approvalDate) body.approval_date = form.approvalDate;
      if (form.loanAmount.trim() !== "") body.loan_amount = Number(form.loanAmount);
      if (form.interestRate.trim() !== "") body.interest_rate = Number(form.interestRate);
      if (form.loanTerm.trim() !== "") body.loan_term = Number(form.loanTerm);
      const res = await fetch(`/api/purchases/${purchaseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed to update");
      toast.success("承認済にしました");
      await fetchPurchases();
    } catch (e) {
      toast.error("更新に失敗しました");
    } finally {
      setLoanSubmitting(null);
    }
  };

  const filteredProperties = properties.filter(
    (p) =>
      !propertySearch.trim() ||
      p.title?.toLowerCase().includes(propertySearch.toLowerCase()) ||
      p.property_code?.toLowerCase().includes(propertySearch.toLowerCase())
  );

  const handleCreatePurchase = async () => {
    if (!selectedPropertyId) {
      toast.error("物件を選択してください");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ property_id: selectedPropertyId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create");
      }
      toast.success("買付申込を作成しました");
      setIsModalOpen(false);
      fetchPurchases();
    } catch (e) {
      toast.error("買付申込を作成できませんでした。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusBadgeClass = (status: string) => {
    if (status === "完了") return "rounded-full px-3 py-1 text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-700";
    if (status === "進行中" || status === "active") return "rounded-full px-3 py-1 text-xs font-medium bg-blue-50 border border-blue-200 text-blue-700";
    return "rounded-full px-3 py-1 text-xs font-medium bg-gray-100 border border-gray-200 text-gray-600";
  };

  const handleSummaryCardClick = (key: SummaryFilterKey) => {
    setSummaryCardKey((prev) => (prev === key ? "all" : key));
    setStatusFilter("all");
    setStepFilter("all");
  };

  const onStatusFilterChange = (v: StatusFilter) => {
    setStatusFilter(v);
    setSummaryCardKey("all");
  };

  const onStepFilterChange = (v: StageKey | "all") => {
    setStepFilter(v);
    setSummaryCardKey("all");
  };

  const currentStageLabel = (p: PurchaseListItem) =>
    STAGE_DEFS.find((s) => s.key === p.current_stage)?.label ?? p.current_stage;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">買付一覧</h1>
            <p className="text-gray-500 text-sm mt-1">
              買付申込の進捗を管理します
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="rounded-xl gap-2 border-gray-200 bg-white hover:bg-gray-50 hover:shadow-sm transition-all duration-200"
              onClick={() => setIsModalOpen(true)}
            >
              <Search className="w-4 h-4" />
              物件から選ぶ
            </Button>
            <Button
              className="rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold gap-2 shadow-sm hover:shadow transition-all duration-200"
              asChild
            >
              <Link href="/mypage/purchases/new">
                <Plus className="w-4 h-4" />
                新規の買付申込
              </Link>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
            <p className="text-gray-500 text-sm mt-3">読み込み中...</p>
          </div>
        ) : displayPurchases.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white shadow-lg p-12 sm:p-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-6">
              <Home className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-xl font-semibold text-gray-900">まだ購入案件がありません</p>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              物件を選択して買付申込を開始すると、ここに進捗が表示されます
            </p>
            <Button
              className="mt-8 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-medium gap-2 shadow-sm hover:shadow transition-all duration-200"
              onClick={() => setIsModalOpen(true)}
            >
              <Search className="w-4 h-4" />
              物件を探す
            </Button>
          </div>
        ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              サマリー（クリックで絞り込み）
            </p>
            <div className="flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(
                [
                  { key: "all" as const, label: "総物件", value: stats.total },
                  { key: "in_progress" as const, label: "進行中", value: stats.inProgress },
                  { key: "completed" as const, label: "完了", value: stats.completed },
                  { key: "step_buy" as const, label: "買付申込", value: stats.stepBuy },
                  { key: "step_sales" as const, label: "売買契約", value: stats.stepSales },
                  { key: "step_loan" as const, label: "融資本承認", value: stats.stepLoan },
                  { key: "step_settlement" as const, label: "決済・引渡", value: stats.stepSettlement },
                ] as const
              ).map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => handleSummaryCardClick(c.key)}
                  className={cn(
                    "min-w-[132px] shrink-0 rounded-2xl border px-4 py-3 text-left transition-all",
                    summaryCardKey === c.key
                      ? "border-blue-500 bg-blue-50/90 shadow-md ring-2 ring-blue-200/60"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                  )}
                >
                  <p className="text-[11px] font-medium text-gray-500">{c.label}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">{c.value}</p>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-slate-900 to-slate-800 px-5 py-4 text-white shadow-md">
                <p className="text-xs font-medium text-white/70">合計投資額（物件価格の合計）</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  ¥{Math.round(stats.totalInvestmentMan).toLocaleString()}万
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4 shadow-sm">
                <p className="text-xs font-medium text-emerald-800">平均表面利回り</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-900">
                  {stats.avgYield != null ? `${stats.avgYield}%` : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Filter & search */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">検索・フィルター</span>
            </div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="物件名・エリア・フリーワード"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border-gray-200 pl-9"
              />
            </div>
            <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
              <div className="grid w-full gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[160px]">
                <div className="space-y-1.5">
                  <Label className="text-xs text-gray-500">ステータス</Label>
                  <Select
                    value={statusFilter}
                    onValueChange={(v) => onStatusFilterChange(v as StatusFilter)}
                  >
                    <SelectTrigger className="rounded-xl border-gray-200">
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="in_progress">進行中</SelectItem>
                      <SelectItem value="completed">完了</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-gray-500">現在のステップ</Label>
                  <Select value={stepFilter} onValueChange={(v) => onStepFilterChange(v as StageKey | "all")}>
                    <SelectTrigger className="rounded-xl border-gray-200">
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {STAGE_DEFS.map((s) => (
                        <SelectItem key={s.key} value={s.key}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="w-full text-xs font-medium text-gray-500 sm:w-auto sm:py-2">利回り</span>
                {(
                  [
                    { v: "all" as const },
                    { v: "lt5" as const },
                    { v: "5to7" as const },
                    { v: "gt7" as const },
                  ] as const
                ).map(({ v }) => (
                  <Button
                    key={v}
                    type="button"
                    variant={yieldFilter === v ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setYieldFilter(v)}
                  >
                    {v === "all" ? "すべて" : v === "lt5" ? "<5%" : v === "5to7" ? "5–7%" : ">7%"}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="w-full text-xs font-medium text-gray-500 sm:w-auto sm:py-2">価格帯</span>
                {(
                  [
                    { v: "all" as const },
                    { v: "to3000" as const },
                    { v: "3000to7000" as const },
                    { v: "gt7000" as const },
                  ] as const
                ).map(({ v }) => (
                  <Button
                    key={v}
                    type="button"
                    variant={priceFilter === v ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setPriceFilter(v)}
                  >
                    {v === "all"
                      ? "すべて"
                      : v === "to3000"
                        ? "~3000万"
                        : v === "3000to7000"
                          ? "3000–7000万"
                          : "7000万~"}
                  </Button>
                ))}
              </div>
              <div className="grid w-full gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[200px]">
                <div className="space-y-1.5">
                  <Label className="text-xs text-gray-500">期限</Label>
                  <Select
                    value={deadlineFilter}
                    onValueChange={(v) => setDeadlineFilter(v as DeadlineFilter)}
                  >
                    <SelectTrigger className="rounded-xl border-gray-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">指定なし</SelectItem>
                      <SelectItem value="overdue">期限超過</SelectItem>
                      <SelectItem value="upcoming">7日以内</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-gray-500">担当者</Label>
                  <Select
                    value={assigneeFilter}
                    onValueChange={(v) => setAssigneeFilter(v as string | "all")}
                  >
                    <SelectTrigger className="rounded-xl border-gray-200">
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {assigneeOptions.map((a) => (
                        <SelectItem key={a} value={a}>
                          {a}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Sort + view */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">並び替え</span>
              <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
                <SelectTrigger className="h-9 w-[220px] rounded-xl border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deadline">期限が近い順</SelectItem>
                  <SelectItem value="yield">利回りが高い順</SelectItem>
                  <SelectItem value="price">価格が高い順</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <ToggleGroup
              type="single"
              value={viewMode}
              onValueChange={(v) => v && setViewMode(v as "list" | "kanban")}
              variant="outline"
              className="rounded-xl border-gray-200"
            >
              <ToggleGroupItem value="list" aria-label="リスト表示" className="gap-1.5 px-3">
                <List className="h-4 w-4" />
                リスト
              </ToggleGroupItem>
              <ToggleGroupItem value="kanban" aria-label="カンバン" className="gap-1.5 px-3">
                <LayoutGrid className="h-4 w-4" />
                ステップ別
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {filteredSorted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white/70 px-6 py-12 text-center">
              <p className="text-sm font-medium text-gray-700">条件に一致する案件がありません</p>
              <p className="mt-1 text-xs text-gray-500">フィルターやサマリーの選択を調整してください</p>
            </div>
          ) : viewMode === "list" ? (
        <div className="grid gap-6">
          {filteredSorted.map((purchase) => {
            const stageIdx = getStageIndex(purchase);
            const nextInfo =
              NEXT_ACTIONS[purchase.current_stage] ?? NEXT_ACTIONS.BUY_APPLICATION;
            const docs = purchase.documents ?? [];
            const statusLabel =
              purchase.status === "completed"
                ? "完了"
                : purchase.status === "in_progress"
                ? "進行中"
                : purchase.status === "pending"
                ? "待機中"
                : purchase.status === "active"
                ? "進行中"
                : purchase.status;
            return (
              <div
                key={purchase.id}
                className="rounded-2xl border border-gray-200 bg-white shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden"
              >
                <div className="p-6">
                  {/* Top section — Property info + Status badge */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Badge
                          className={cn(
                            "border font-semibold",
                            purchase.status === "completed"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-indigo-200 bg-indigo-50 text-indigo-900"
                          )}
                        >
                          現在: {currentStageLabel(purchase)}
                        </Badge>
                        <Badge variant="outline" className="text-xs font-normal">
                          <MapPin className="mr-1 h-3 w-3" />
                          {purchase.region}
                        </Badge>
                        {purchase.isHighYield && (
                          <Badge className="border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-50">
                            高利回り
                          </Badge>
                        )}
                        {purchase.isDeadlineWarning && purchase.status !== "completed" && (
                          <Badge variant="destructive" className="gap-0.5 font-normal">
                            <AlertTriangle className="h-3 w-3" />
                            要注意
                          </Badge>
                        )}
                      </div>
                      <Link href={`/mypage/purchases/${purchase.id}`} className="group block">
                        <h2 className="truncate text-xl font-semibold text-gray-900 group-hover:text-blue-700">
                          {purchase.property?.title ?? "—"}
                        </h2>
                      </Link>
                      <div className="mt-3 h-1.5 w-full max-w-lg overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                          style={{ width: `${purchase.progressPercent}%` }}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                        {purchase.nearestDeadline && purchase.status !== "completed" && (
                          <span className="flex items-center gap-1 font-medium text-amber-900/90">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            次の期限: {purchase.nearestDeadline.toLocaleDateString("ja-JP")}
                          </span>
                        )}
                        <span className="tabular-nums">未完了タスク: {purchase.pendingTaskCount}</span>
                        {purchase.assignee && (
                          <span className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-gray-400" />
                            担当: {purchase.assignee}
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5">
                          <JapaneseYen className="w-4 h-4 shrink-0 text-gray-400" />
                          {purchase.property?.price != null
                            ? `¥${(purchase.property.price / 1_0000).toLocaleString()}万円`
                            : "—"}
                        </span>
                        {purchase.property?.yield != null && (
                          <span className="flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 shrink-0 text-gray-400" />
                            表面利回り {purchase.property.yield}%
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={statusBadgeClass(statusLabel)}>
                      {statusLabel}
                    </span>
                  </div>

                  {/* Progress stepper — horizontal on desktop, vertical on mobile */}
                  <div className="mt-8">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                      進捗（ステップ {(purchase.stage ?? stageIdx + 1)} / 4）
                    </p>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4 sm:gap-2">
                      {STAGE_DEFS.map((stage, i) => {
                        const isCompleted = i < stageIdx;
                        const isCurrent = i === stageIdx;
                        const isLast = i === STAGE_DEFS.length - 1;
                        return (
                          <div key={stage.key} className="flex items-center gap-2 shrink-0">
                            <span
                              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium shrink-0 transition-all duration-200 ${
                                isCompleted
                                  ? "bg-emerald-500 text-white shadow-sm"
                                  : isCurrent
                                  ? "bg-blue-500 text-white shadow-md ring-2 ring-blue-200"
                                  : "bg-gray-100 text-gray-400"
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="w-4 h-4" strokeWidth={2.5} />
                              ) : (
                                <span className="text-xs font-semibold">{i + 1}</span>
                              )}
                            </span>
                            <div className="flex flex-col min-w-0">
                              <span
                                className={`text-sm font-medium ${
                                  isCurrent ? "text-gray-900" : "text-gray-500"
                                }`}
                              >
                                {stage.label}
                              </span>
                              <span className="text-xs text-gray-400 truncate max-w-[140px]">
                                （{stage.owner}）
                              </span>
                            </div>
                            {!isLast && (
                              <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 hidden sm:block ml-1" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Next action — highlighted box */}
                  <div className="mt-6 rounded-xl bg-blue-50 border border-blue-200 p-4">
                    <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                      次にやること
                    </p>
                    <p className="text-base font-bold text-gray-900 mt-1">
                      {nextInfo.action}
                    </p>
                    <p className="text-sm text-gray-600 mt-0.5">
                      期限: {nextInfo.deadline}
                    </p>
                  </div>

                  {/* Step 3: Inline loan approval form */}
                  {stageIdx === 2 && purchase.status !== "completed" && (
                    <div className="mt-6 space-y-4">
                      <p className="text-sm font-semibold text-gray-700">融資承認</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-gray-50/80 rounded-xl border border-gray-200">
                        {(() => {
                          const lf = loanForms[purchase.id] ?? EMPTY_LOAN_FORM;
                          return (
                            <>
                              <div className="sm:col-span-2 space-y-2">
                                <Label className="text-xs font-medium text-gray-600">銀行</Label>
                                {banks.length === 0 ? (
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-white/80 px-4 py-4">
                                    <p className="text-sm text-gray-600 flex-1">
                                      銀行が登録されていません
                                    </p>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="rounded-lg shrink-0 gap-1.5"
                                      onClick={() => {
                                        setBankModalPurchaseId(purchase.id);
                                        setShowBankModal(true);
                                      }}
                                    >
                                      <Plus className="w-4 h-4" />
                                      銀行を追加
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                                    <div className="flex-1 min-w-0">
                                      <Select
                                        value={lf.selectedBankId || undefined}
                                        onValueChange={(value) =>
                                          applyBankSelection(purchase.id, value)
                                        }
                                      >
                                        <SelectTrigger className="w-full rounded-lg border-gray-200 bg-white transition-all duration-200 h-10">
                                          <SelectValue placeholder="銀行を選択" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {banks.map((bank) => (
                                            <SelectItem key={bank.id} value={bank.id}>
                                              {bank.branch_name
                                                ? `${bank.bank_name}（${bank.branch_name}）`
                                                : bank.bank_name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="rounded-lg shrink-0 gap-1.5 h-10"
                                      onClick={() => {
                                        setBankModalPurchaseId(purchase.id);
                                        setShowBankModal(true);
                                      }}
                                    >
                                      <Plus className="w-4 h-4" />
                                      銀行を追加
                                    </Button>
                                  </div>
                                )}
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-gray-600">金利（%）</Label>
                                <Input
                                  className="rounded-lg border-gray-200 bg-white transition-all duration-200"
                                  type="number"
                                  step="0.01"
                                  inputMode="decimal"
                                  value={lf.interestRate}
                                  onChange={(e) =>
                                    setLoanForms((prev) => ({
                                      ...prev,
                                      [purchase.id]: {
                                        ...(prev[purchase.id] ?? EMPTY_LOAN_FORM),
                                        interestRate: e.target.value,
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-gray-600">融資期間（年）</Label>
                                <Input
                                  className="rounded-lg border-gray-200 bg-white transition-all duration-200"
                                  type="number"
                                  inputMode="numeric"
                                  value={lf.loanTerm}
                                  onChange={(e) =>
                                    setLoanForms((prev) => ({
                                      ...prev,
                                      [purchase.id]: {
                                        ...(prev[purchase.id] ?? EMPTY_LOAN_FORM),
                                        loanTerm: e.target.value,
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-gray-600">
                                  融資予定金額（円）
                                </Label>
                                <Input
                                  className="rounded-lg border-gray-200 bg-white transition-all duration-200"
                                  type="number"
                                  inputMode="numeric"
                                  value={lf.loanAmount}
                                  onChange={(e) =>
                                    setLoanForms((prev) => ({
                                      ...prev,
                                      [purchase.id]: {
                                        ...(prev[purchase.id] ?? EMPTY_LOAN_FORM),
                                        loanAmount: e.target.value,
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-gray-600">承認予定日</Label>
                                <Input
                                  className="rounded-lg border-gray-200 bg-white transition-all duration-200"
                                  type="date"
                                  value={lf.approvalDate}
                                  onChange={(e) =>
                                    setLoanForms((prev) => ({
                                      ...prev,
                                      [purchase.id]: {
                                        ...(prev[purchase.id] ?? EMPTY_LOAN_FORM),
                                        approvalDate: e.target.value,
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <Button
                                  className="rounded-lg bg-gray-900 hover:bg-gray-800 px-4 py-2 text-sm font-medium shadow-sm hover:shadow transition-all duration-200"
                                  disabled={loanSubmitting === purchase.id}
                                  onClick={() => submitLoanApproval(purchase.id)}
                                >
                                  {loanSubmitting === purchase.id ? "送信中..." : "承認済"}
                                </Button>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Document accordion */}
                  {(stageIdx === 1 || stageIdx === 3) && purchase.status !== "completed" && (
                    <div className="mt-6 border-t border-gray-100">
                      <Collapsible
                        open={expandedPurchaseId === purchase.id}
                        onOpenChange={(open) =>
                          setExpandedPurchaseId(open ? purchase.id : null)
                        }
                      >
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            className="w-full justify-between rounded-xl py-4 px-4 hover:bg-gray-50 text-gray-700 font-medium transition-all duration-200"
                          >
                            <span className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-gray-500" />
                              書類を確認
                            </span>
                            {expandedPurchaseId === purchase.id ? (
                              <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="pt-2 pb-4 space-y-1">
                            {(() => {
                              const currentStage = (purchase.stage ?? stageIdx + 1);
                              const docTypes = getDocsForStage(currentStage);
                              const docList = docTypes.map((dt) => {
                                const doc = docs.find((d) => d.document_type === dt);
                                return {
                                  type: dt,
                                  label: DOC_TYPE_LABELS[dt] ?? dt,
                                  doc,
                                };
                              });
                              return docList.map(({ type, label, doc }) => {
                                const status = doc ? docStatusLabel(doc.status) : "確認待ち";
                                const isConfirmed = status === "確認済";
                                return (
                                  <div
                                    key={type}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-lg hover:bg-gray-50 transition-all duration-200 border border-transparent hover:border-gray-100"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gray-100 shrink-0">
                                        <FileText className="w-4 h-4 text-gray-500" />
                                      </div>
                                      <span className="font-medium text-gray-900">{label}</span>
                                    </div>
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${
                                        isConfirmed
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                          : "bg-amber-50 text-amber-700 border border-amber-200"
                                      }`}
                                    >
                                      {status}
                                    </span>
                                    <div className="flex gap-2 shrink-0">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="rounded-lg px-3 py-1.5 text-sm border-gray-200 hover:bg-gray-100 hover:shadow-sm transition-all duration-200"
                                        onClick={() =>
                                          openDocumentViewer(
                                            purchase.id,
                                            doc?.id ?? type,
                                            doc?.document_type ?? type
                                          )
                                        }
                                      >
                                        <Eye className="w-3.5 h-3.5 mr-1" />
                                        閲覧
                                      </Button>
                                      <Button
                                        size="sm"
                                        className="rounded-lg px-3 py-1.5 text-sm bg-gray-900 hover:bg-gray-800 text-white font-medium shadow-sm hover:shadow transition-all duration-200"
                                        onClick={() =>
                                          type === "SALE_CONTRACT"
                                            ? doc
                                              ? confirmDocument(purchase.id, doc.id)
                                              : ensureDocumentThenConfirm(purchase.id, type)
                                            : doc && confirmDocument(purchase.id, doc.id)
                                        }
                                        disabled={
                                          type === "SALE_CONTRACT"
                                            ? doc?.status === "CONFIRMED"
                                            : !doc || doc.status === "CONFIRMED"
                                        }
                                      >
                                        <Check className="w-3.5 h-3.5 mr-1" />
                                        確認済
                                      </Button>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              {STAGE_DEFS.map((stage) => {
                const col = filteredSorted.filter((p) => p.current_stage === stage.key);
                return (
                  <div
                    key={stage.key}
                    className="flex min-h-[260px] flex-col rounded-2xl border border-gray-200 bg-slate-50/50 shadow-sm"
                  >
                    <div className="rounded-t-2xl border-b border-gray-200 bg-white px-3 py-2.5">
                      <p className="text-sm font-bold text-gray-800">{stage.label}</p>
                      <p className="text-[11px] text-gray-500">{col.length}件</p>
                    </div>
                    <div className="max-h-[min(60vh,520px)] flex-1 space-y-2 overflow-y-auto p-2">
                      {col.map((purchase) => (
                        <Link
                          key={purchase.id}
                          href={`/mypage/purchases/${purchase.id}`}
                          className="block rounded-xl border border-gray-100 bg-white p-3 text-left shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
                        >
                          <p className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
                            {purchase.property?.title ?? "—"}
                          </p>
                          <p className="mt-1 text-xs tabular-nums text-gray-500">
                            {purchase.property?.price != null
                              ? `¥${priceInMan(purchase.property.price).toLocaleString()}万`
                              : "—"}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {purchase.isHighYield && (
                              <Badge className="bg-amber-100 text-[10px] text-amber-800 hover:bg-amber-100">
                                高利回り
                              </Badge>
                            )}
                            {purchase.isDeadlineWarning && (
                              <Badge variant="destructive" className="text-[10px]">
                                要注意
                              </Badge>
                            )}
                            {purchase.nearestDeadline && (
                              <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                                <Clock className="h-3 w-3 shrink-0" />
                                {purchase.nearestDeadline.toLocaleDateString("ja-JP")}
                              </span>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        )}

        {/* Property Selection Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[560px] max-h-[85vh] flex flex-col rounded-2xl border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-gray-900">物件選択</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500 -mt-2">
            VAS推薦物件・外部サイト物件から選択できます
          </p>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="物件名・管理番号で検索"
              value={propertySearch}
              onChange={(e) => setPropertySearch(e.target.value)}
              className="pl-9 rounded-xl"
            />
          </div>
          <div className="border rounded-xl overflow-hidden flex-1 min-h-[240px] max-h-[320px] overflow-y-auto">
            {filteredProperties.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                物件がありません。物件検索から登録してください。
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredProperties.map((prop) => (
                  <li
                    key={prop.id}
                    className={`flex items-center justify-between gap-4 p-4 hover:bg-slate-50 transition-colors ${
                      selectedPropertyId === prop.id ? "bg-indigo-50" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">
                        {prop.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                        <span>
                          {prop.price != null
                            ? `${(prop.price / 1_0000).toLocaleString()}万円`
                            : "—"}
                        </span>
                        {prop.yield != null && (
                          <span>利回り {prop.yield}%</span>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {prop.source_platform ?? "—"}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant={selectedPropertyId === prop.id ? "default" : "outline"}
                      size="sm"
                      className="rounded-lg shrink-0"
                      onClick={() =>
                        setSelectedPropertyId(
                          selectedPropertyId === prop.id ? null : prop.id
                        )
                      }
                    >
                      選択
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={handleCreatePurchase}
              disabled={!selectedPropertyId || isSubmitting}
              className="bg-slate-900 hover:bg-slate-800"
            >
              {isSubmitting ? "作成中..." : "買付申込"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Document viewer modal (no redirect) */}
      <Dialog
        open={documentModal.open}
        onOpenChange={(open) =>
          !open && setDocumentModal((prev) => ({ ...prev, open: false }))
        }
      >
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border-gray-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <FileText className="w-5 h-5 text-blue-500" />
              {documentModal.title ?? "契約書"}
            </DialogTitle>
          </DialogHeader>
          {documentModalLoading ? (
            <div className="py-12 text-center text-slate-500">読み込み中...</div>
          ) : (
            <div className="space-y-6 overflow-y-auto flex-1 min-h-0">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                    物件情報
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <span className="text-slate-500 w-16 shrink-0">物件名</span>
                      <span className="font-medium text-slate-900">
                        {documentModal.property?.title ?? "—"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <span className="text-slate-500 w-16 shrink-0">所在地</span>
                      <span className="text-slate-700">
                        {documentModal.property?.address ?? "—"}
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                    契約情報
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <JapaneseYen className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">契約金額</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {(documentModal.contractPrice ?? 0).toLocaleString()}円
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">売主</span>
                      <span className="text-slate-800">（記載省略）</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">買主</span>
                      <span className="text-slate-800">（記載省略）</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">契約日</span>
                      <span className="text-slate-800">
                        {new Date().toLocaleDateString("ja-JP")}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <JapaneseYen className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">手付金</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {(documentModal.depositAmount ?? 0).toLocaleString()}円
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <JapaneseYen className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">残金</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {((documentModal.contractPrice ?? 0) - (documentModal.depositAmount ?? 0)).toLocaleString()}円
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                  PDFプレビュー
                </h3>
                <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 min-h-[280px] flex items-center justify-center">
                  {(() => {
                    const pdfUrl =
                      documentModal.file_url ||
                      (documentModal.document_type && SAMPLE_PDF_BY_DOC_TYPE[documentModal.document_type]);
                    return pdfUrl ? (
                      <iframe
                        src={pdfUrl}
                        title={documentModal.title}
                        className="w-full h-[320px] rounded-lg"
                      />
                    ) : (
                      <p className="text-slate-400 text-sm">
                        PDFがアップロードされるとここに表示されます
                      </p>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <BankQuickAddModal
        open={showBankModal}
        onOpenChange={(open) => {
          setShowBankModal(open);
          if (!open) setBankModalPurchaseId(null);
        }}
        onCreated={handleBankCreated}
      />
      </div>
    </div>
  );
}
