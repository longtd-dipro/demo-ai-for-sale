"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus, Search, RotateCcw, Bookmark, FileText, User, Globe, Building2,
  Banknote, List, ArrowUpDown, ChevronDown, CheckCircle2, XCircle, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { JapanGridMap } from "@/components/banks/JapanGridMap";

// ─── Types ───────────────────────────────────────────────────────
type PublishRecord = {
  id: string;
  bank_name: string;
  branch_name?: string | null;
  property_pref?: string | null;
  property_city?: string | null;
  loan_status?: string | null;
  approval_date?: string | null;
  structure?: string | null;
  property_price?: number | null;
  loan_amount?: number | null;
  interest_rate?: number | null;
  loan_term?: number | null;
  department?: string | null;
  is_bookmarked: boolean;
  is_own: boolean;
  created_at: string;
};

// ─── Dummy data (for when API / DB is unavailable) ───────────────
const MOCK_RECORDS: PublishRecord[] = [
  { id: "r1", bank_name: "三井住友銀行", branch_name: "渋谷支店", property_pref: "東京都", property_city: "渋谷区", loan_status: "融資OK", approval_date: "2024-03", structure: "RC", property_price: 85000000, loan_amount: 80000000, interest_rate: 1.45, loan_term: 35, department: "会社員", is_bookmarked: false, is_own: true, created_at: new Date().toISOString() },
  { id: "r2", bank_name: "みずほ銀行", branch_name: "新宿支店", property_pref: "東京都", property_city: "新宿区", loan_status: "融資OK", approval_date: "2024-02", structure: "SRC", property_price: 120000000, loan_amount: 100000000, interest_rate: 1.35, loan_term: 30, department: "役員", is_bookmarked: true, is_own: false, created_at: new Date().toISOString() },
  { id: "r3", bank_name: "大阪商工信用金庫", branch_name: "本店", property_pref: "大阪府", property_city: "中央区", loan_status: "融資NG", approval_date: "2024-01", structure: "W", property_price: 45000000, loan_amount: 0, interest_rate: null, loan_term: null, department: "自営業者", is_bookmarked: false, is_own: false, created_at: new Date().toISOString() },
  { id: "r4", bank_name: "横浜銀行", branch_name: "横浜駅前支店", property_pref: "神奈川県", property_city: "横浜市西区", loan_status: "融資OK", approval_date: "2024-03", structure: "RC", property_price: 68000000, loan_amount: 60000000, interest_rate: 1.6, loan_term: 25, department: "公務員", is_bookmarked: false, is_own: true, created_at: new Date().toISOString() },
  { id: "r5", bank_name: "福岡銀行", branch_name: "博多支店", property_pref: "福岡県", property_city: "博多区", loan_status: "判断待ち", approval_date: "2024-03", structure: "S", property_price: 52000000, loan_amount: 48000000, interest_rate: 1.7, loan_term: 30, department: "会社員", is_bookmarked: true, is_own: false, created_at: new Date().toISOString() },
  { id: "r6", bank_name: "京都銀行", branch_name: "四条支店", property_pref: "京都府", property_city: "下京区", loan_status: "融資OK", approval_date: "2024-02", structure: "RC", property_price: 95000000, loan_amount: 85000000, interest_rate: 1.55, loan_term: 35, department: "医師", is_bookmarked: false, is_own: false, created_at: new Date().toISOString() },
];

const MOCK_BANK_COUNTS: Record<string, number> = {
  "東京都": 145, "大阪府": 82, "神奈川県": 64, "愛知県": 53, "福岡県": 40,
  "北海道": 35, "京都府": 28, "兵庫県": 47, "埼玉県": 38, "千葉県": 33,
  "宮城県": 22, "広島県": 18,
};

const STRUCTURE_MAP: Record<string, string> = {
  "1": "RC", "2": "SRC", "3": "S", "4": "W", "5": "W(劣化)",
  "RC": "RC", "SRC": "SRC", "S": "S", "W": "W",
};

function fmt万円(n: number | null | undefined) {
  if (!n) return "—";
  return (n / 10000).toLocaleString("ja-JP") + "万円";
}

function LoanStatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="text-slate-400">—</span>;
  if (status === "融資OK") return (
    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-bold gap-1">
      <CheckCircle2 className="w-3 h-3" />{status}
    </Badge>
  );
  if (status === "融資NG") return (
    <Badge className="bg-red-50 text-red-700 border-red-200 font-bold gap-1">
      <XCircle className="w-3 h-3" />{status}
    </Badge>
  );
  return (
    <Badge className="bg-orange-50 text-orange-700 border-orange-200 font-bold gap-1">
      <Clock className="w-3 h-3" />{status}
    </Badge>
  );
}

// ─── Main content ─────────────────────────────────────────────────
function PublishListContent() {
  const router = useRouter();
  const [records, setRecords] = useState<PublishRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("search");

  // Filters
  const [selectedPrefectures, setSelectedPrefectures] = useState<string[]>([]);
  const [freeWord, setFreeWord] = useState("");
  const [freeWordLogic, setFreeWordLogic] = useState<"AND" | "OR">("AND");
  const [loanStatusFilter, setLoanStatusFilter] = useState("all");
  const [structureFilter, setStructureFilter] = useState("all");
  const [propertyPriceMin, setPropertyPriceMin] = useState("");
  const [propertyPriceMax, setPropertyPriceMax] = useState("");
  const [interestRateMin, setInterestRateMin] = useState("");
  const [interestRateMax, setInterestRateMax] = useState("");
  const [loanTermMin, setLoanTermMin] = useState("");
  const [loanTermMax, setLoanTermMax] = useState("");
  const [location, setLocation] = useState("");
  const [attributeFilter, setAttributeFilter] = useState("all");
  const [authorOwn, setAuthorOwn] = useState(true);
  const [authorOther, setAuthorOther] = useState(true);
  const [bankTypes, setBankTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("newest");

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/publish-records");
      if (res.ok) {
        setRecords(await res.json());
      } else {
        setRecords(MOCK_RECORDS);
      }
    } catch {
      setRecords(MOCK_RECORDS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reload whenever prefecture selection changes (critical bug fix)
  useEffect(() => {
    fetchRecords();
  }, [fetchRecords, selectedPrefectures]);

  const handleBookmark = async (id: string) => {
    // Optimistic UI
    setRecords((prev) =>
      prev.map((r) => r.id === id ? { ...r, is_bookmarked: !r.is_bookmarked } : r)
    );
    try {
      await fetch(`/api/publish-records/${id}/bookmark`, { method: "POST" });
      toast.success("ブックマークを更新しました");
    } catch {
      // Revert
      setRecords((prev) =>
        prev.map((r) => r.id === id ? { ...r, is_bookmarked: !r.is_bookmarked } : r)
      );
      toast.error("ブックマークの更新に失敗しました");
    }
  };

  const handleReset = () => {
    setSelectedPrefectures([]);
    setFreeWord("");
    setLoanStatusFilter("all");
    setStructureFilter("all");
    setPropertyPriceMin("");
    setPropertyPriceMax("");
    setInterestRateMin("");
    setInterestRateMax("");
    setLoanTermMin("");
    setLoanTermMax("");
    setLocation("");
    setAttributeFilter("all");
    setAuthorOwn(true);
    setAuthorOther(true);
    setBankTypes([]);
    setSortBy("newest");
  };

  const handleBankTypeChange = (type: string, checked: boolean) => {
    if (checked) {
      setBankTypes((prev) => [...prev, type]);
    } else {
      setBankTypes((prev) => prev.filter((t) => t !== type));
    }
  };

  // ── Filtering ──────────────────────────────────────────────────
  let filtered = [...records];

  if (activeTab === "bookmark") {
    filtered = filtered.filter((r) => r.is_bookmarked);
  } else {
    if (selectedPrefectures.length > 0) {
      filtered = filtered.filter((r) => r.property_pref && selectedPrefectures.includes(r.property_pref));
    }
    if (freeWord.trim()) {
      const words = freeWord.trim().split(/\s+/);
      filtered = filtered.filter((r) => {
        const haystack = `${r.bank_name} ${r.branch_name ?? ""} ${r.property_pref ?? ""} ${r.property_city ?? ""}`.toLowerCase();
        return freeWordLogic === "AND"
          ? words.every((w) => haystack.includes(w.toLowerCase()))
          : words.some((w) => haystack.includes(w.toLowerCase()));
      });
    }
    if (loanStatusFilter && loanStatusFilter !== "all") {
      filtered = filtered.filter((r) => r.loan_status === loanStatusFilter);
    }
    if (structureFilter && structureFilter !== "all") {
      filtered = filtered.filter((r) => r.structure === structureFilter || STRUCTURE_MAP[r.structure ?? ""] === structureFilter);
    }
    if (propertyPriceMin) filtered = filtered.filter((r) => (r.property_price || 0) >= Number(propertyPriceMin) * 10000);
    if (propertyPriceMax) filtered = filtered.filter((r) => (r.property_price || 0) <= Number(propertyPriceMax) * 10000);
    if (interestRateMin) filtered = filtered.filter((r) => (r.interest_rate || 0) >= Number(interestRateMin));
    if (interestRateMax) filtered = filtered.filter((r) => (r.interest_rate || 0) <= Number(interestRateMax));
    if (loanTermMin) filtered = filtered.filter((r) => (r.loan_term || 0) >= Number(loanTermMin));
    if (loanTermMax) filtered = filtered.filter((r) => (r.loan_term || 0) <= Number(loanTermMax));
    if (location) {
      filtered = filtered.filter((r) => 
        (r.property_pref || "").includes(location) || (r.property_city || "").includes(location)
      );
    }
    if (attributeFilter && attributeFilter !== "all") {
      filtered = filtered.filter((r) => r.department === attributeFilter);
    }
    
    // Author filter
    if (!authorOwn) filtered = filtered.filter((r) => !r.is_own);
    if (!authorOther) filtered = filtered.filter((r) => r.is_own);
    
    // Bank Types Filter
    if (bankTypes.length > 0) {
      filtered = filtered.filter((r) => {
        // Map current records logic to the types
        const typeMapping: Record<string, string> = {
          "mega": "メガ",
          "regional": "地銀",
          "shinkin": "信金",
          "credit": "信用組合",
          "other": "その他"
        };
        // Simple mock matching logic: Check if bank_name contains the keywords or just assume mapping.
        // As we don't have a reliable bank_type property in the mock record, we can filter based on name matching:
        const name = r.bank_name || "";
        const matchesMega = name.includes("メガ") || name.includes("銀行") && !name.includes("地方");
        const matchesRegional = name.includes("地銀") || name.includes("銀行") && name.includes("地方");
        const matchesShinkin = name.includes("信用金庫");
        const matchesCredit = name.includes("信用組合");
        
        let rType = "other";
        if (matchesMega) rType = "mega";
        if (matchesRegional) rType = "regional";
        if (matchesShinkin) rType = "shinkin";
        if (matchesCredit) rType = "credit";
        
        return bankTypes.includes(rType);
      });
    }
  }

  // ── Sorting ────────────────────────────────────────────────────
  if (sortBy === "newest") filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));
  else if (sortBy === "rate_asc") filtered.sort((a, b) => (a.interest_rate ?? 99) - (b.interest_rate ?? 99));
  else if (sortBy === "price_desc") filtered.sort((a, b) => (b.property_price ?? 0) - (a.property_price ?? 0));

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300 pb-20">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none px-3 py-1 font-bold mb-2">
            公開実績
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">公開実績一覧</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">融資実績・アタック結果の共有データベース</p>
        </div>
        <Button
          className="rounded-xl font-bold h-12 px-7 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => router.push("/mypage/publish/new")}
        >
          <Plus className="w-5 h-5 mr-2" />
          新規公開実績を作成
        </Button>
      </div>

      {/* ── Tabs ───────────────────────────────────────────────── */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl mb-8">
          <TabsTrigger
            value="search"
            className="rounded-xl px-12 py-2.5 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-indigo-600"
          >
            検索
          </TabsTrigger>
          <TabsTrigger
            value="bookmark"
            className="rounded-xl px-12 py-2.5 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-indigo-600"
          >
            ブックマーク
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6 mt-0 border-none p-0 outline-none">
          {/* ── Map ──────────────────────────────────────────── */}
          <Card className="rounded-[28px] border-slate-200 shadow-sm overflow-hidden bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-700">都道府県から絞り込む</h2>
              {selectedPrefectures.length > 0 && (
                <button onClick={() => setSelectedPrefectures([])} className="text-xs font-bold text-slate-400 hover:text-slate-700 underline underline-offset-2">
                  クリア
                </button>
              )}
            </div>
            <JapanGridMap
              selectedPrefectures={selectedPrefectures}
              onChange={setSelectedPrefectures}
              bankCounts={MOCK_BANK_COUNTS}
            />
          </Card>

          {/* ── Search Filters ───────────────────────────────── */}
          <div className="bg-white p-6 inset-x-0 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400" />フリーワード検索
              </Label>
              <RadioGroup
                value={freeWordLogic}
                onValueChange={(v: "AND" | "OR") => setFreeWordLogic(v)}
                className="flex items-center gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="AND" id="pub-and" />
                  <Label htmlFor="pub-and" className="text-xs font-medium cursor-pointer">AND</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="OR" id="pub-or" />
                  <Label htmlFor="pub-or" className="text-xs font-medium cursor-pointer">OR</Label>
                </div>
              </RadioGroup>
            </div>
            <Input
              value={freeWord}
              onChange={(e) => setFreeWord(e.target.value)}
              placeholder="金融機関コード、店舗コード、金融機関名、店舗名、郵便番号、所在地、電話番号"
              className="h-12 rounded-xl bg-slate-50 border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              {/* Bank Types */}
              <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
                <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  金融機関種別
                </Label>
                <div className="flex flex-wrap gap-4">
                  {[
                    { id: "mega", label: "メガ" },
                    { id: "regional", label: "地銀" },
                    { id: "shinkin", label: "信金" },
                    { id: "credit", label: "信用組合" },
                    { id: "other", label: "その他" },
                  ].map((type) => (
                    <div key={type.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`type-${type.id}`}
                        checked={bankTypes.includes(type.id)}
                        onChange={(e) => handleBankTypeChange(type.id, e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      />
                      <Label htmlFor={`type-${type.id}`} className="text-sm font-medium cursor-pointer">
                        {type.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Author Types */}
              <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
                <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  投稿者タイプ
                </Label>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="author-own"
                      checked={authorOwn}
                      onChange={(e) => setAuthorOwn(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                    />
                    <Label htmlFor="author-own" className="text-sm font-medium cursor-pointer">
                      自分
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="author-other"
                      checked={authorOther}
                      onChange={(e) => setAuthorOther(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                    />
                    <Label htmlFor="author-other" className="text-sm font-medium cursor-pointer">
                      他ユーザー
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            {/* Loan/Attack Conditions */}
            <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
              <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Banknote className="w-4 h-4 text-slate-400" />
                融資・アタック実績条件
              </Label>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="detail" className="border-none">
                  <AccordionTrigger className="hover:no-underline py-2 rounded-xl bg-slate-50 px-4 text-sm font-bold text-slate-600 border border-slate-200 data-[state=open]:bg-indigo-50 data-[state=open]:text-indigo-700 data-[state=open]:border-indigo-100 transition-colors">
                    詳細条件を設定する
                  </AccordionTrigger>
                  <AccordionContent className="pt-4 space-y-4">
                    
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-slate-500">融資評価</Label>
                      <RadioGroup
                        value={loanStatusFilter !== "all" ? loanStatusFilter : ""}
                        onValueChange={(val) => setLoanStatusFilter(val || "all")}
                        className="flex flex-wrap gap-4"
                      >
                        {[
                          { id: "status-ok", value: "融資OK", color: "text-emerald-600" },
                          { id: "status-ng", value: "融資NG", color: "text-red-600" },
                          { id: "status-wait", value: "判断待ち", color: "text-orange-600" },
                        ].map((item) => (
                          <div key={item.id} className="flex items-center space-x-2">
                            <RadioGroupItem value={item.value} id={item.id} />
                            <Label htmlFor={item.id} className={cn("text-sm font-bold cursor-pointer", item.color)}>
                              {item.value}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">物件価格 (万円/億)</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            placeholder="Min"
                            className="h-9 rounded-lg text-sm"
                            value={propertyPriceMin}
                            onChange={(e) => setPropertyPriceMin(e.target.value)}
                          />
                          <span className="text-slate-400">~</span>
                          <Input
                            type="number"
                            placeholder="Max"
                            className="h-9 rounded-lg text-sm"
                            value={propertyPriceMax}
                            onChange={(e) => setPropertyPriceMax(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">構造</Label>
                        <Select value={structureFilter} onValueChange={setStructureFilter}>
                          <SelectTrigger className="h-9 rounded-lg"><SelectValue placeholder="選択" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">すべて</SelectItem>
                            <SelectItem value="RC">RC（鉄筋コンクリート造）</SelectItem>
                            <SelectItem value="SRC">SRC（鉄骨鉄筋コンクリート造）</SelectItem>
                            <SelectItem value="S">S（重量鉄骨造）</SelectItem>
                            <SelectItem value="W">W（木造）</SelectItem>
                            <SelectItem value="W-ext">W（木造 劣化対策等級）</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">借入金利 (%)</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Min"
                            className="h-9 rounded-lg text-sm"
                            value={interestRateMin}
                            onChange={(e) => setInterestRateMin(e.target.value)}
                          />
                          <span className="text-slate-400">~</span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Max"
                            className="h-9 rounded-lg text-sm"
                            value={interestRateMax}
                            onChange={(e) => setInterestRateMax(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">借入期間 (年)</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            placeholder="Min"
                            className="h-9 rounded-lg text-sm"
                            value={loanTermMin}
                            onChange={(e) => setLoanTermMin(e.target.value)}
                          />
                          <span className="text-slate-400">~</span>
                          <Input
                            type="number"
                            placeholder="Max"
                            className="h-9 rounded-lg text-sm"
                            value={loanTermMax}
                            onChange={(e) => setLoanTermMax(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-500">自宅・法人所在地</Label>
                        <Input
                          placeholder="エリア名を入力"
                          className="h-9 rounded-lg text-sm"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label className="text-xs font-bold text-slate-500">属性</Label>
                        <Select value={attributeFilter} onValueChange={setAttributeFilter}>
                          <SelectTrigger className="h-9 rounded-lg">
                            <SelectValue placeholder="属性を選択" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">すべて</SelectItem>
                            <SelectItem value="1">上場企業（東証一部）</SelectItem>
                            <SelectItem value="2">上場企業（東証一部以外）</SelectItem>
                            <SelectItem value="3">外資系・グローバル企業</SelectItem>
                            <SelectItem value="4">非上場の大手企業</SelectItem>
                            <SelectItem value="5">非上場の中小企業</SelectItem>
                            <SelectItem value="6">小規模企業</SelectItem>
                            <SelectItem value="7">自営業者（士業）</SelectItem>
                            <SelectItem value="8">自営業者（士業以外）</SelectItem>
                            <SelectItem value="9">公務員（国家公務員）</SelectItem>
                            <SelectItem value="10">公務員（地方公務員）</SelectItem>
                            <SelectItem value="11">国内金融機関（メガバンク）</SelectItem>
                            <SelectItem value="12">国内金融機関（メガバンク以外）</SelectItem>
                            <SelectItem value="13">外資系金融機関（メガバンク）</SelectItem>
                            <SelectItem value="14">外資系金融機関（メガバンク以外）</SelectItem>
                            <SelectItem value="15">医療機関（病院）</SelectItem>
                            <SelectItem value="16">医療機関（診療所）</SelectItem>
                            <SelectItem value="17">治療院</SelectItem>
                            <SelectItem value="18">国内保険代理店</SelectItem>
                            <SelectItem value="19">外資系保険代理店</SelectItem>
                            <SelectItem value="20">不動産（仲介業）</SelectItem>
                            <SelectItem value="21">不動産（管理業）</SelectItem>
                            <SelectItem value="22">不動産（投資業）</SelectItem>
                            <SelectItem value="23">機関投資家</SelectItem>
                            <SelectItem value="99">その他</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pt-4">
            <Button variant="outline" className="h-12 px-8 rounded-xl font-bold border-slate-200 hover:bg-slate-50 text-slate-600" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />条件をリセット
            </Button>
            <Button className="h-12 px-12 rounded-xl bg-[#4A3AFF] hover:bg-[#3d31d4] text-white font-bold shadow-md shadow-[#4a3aff]/20 transition-all hover:-translate-y-0.5" onClick={() => {/* Currently search is reactive, this just feels active */}}>
              <Search className="w-4 h-4 mr-2" />この条件で検索する
            </Button>
          </div>

        </TabsContent>

        {/* Bookmark tab has no separate filter UI — table is filtered above */}
        <TabsContent value="bookmark" className="mt-0 border-none p-0 outline-none" />
      </Tabs>

      {/* ── Result Header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          {activeTab === "bookmark" ? "ブックマーク一覧" : "検索結果"}
          <span className="text-sm font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200">
            {filtered.length}件
          </span>
        </h2>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-9 w-36 rounded-xl text-sm font-bold border-slate-200 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">新着順</SelectItem>
              <SelectItem value="rate_asc">金利が低い順</SelectItem>
              <SelectItem value="price_desc">物件価格が高い順</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────────── */}
      <Card className="rounded-3xl border-slate-200/60 shadow-sm overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
                <TableHead className="font-bold text-slate-500 h-14 w-12 text-center">No</TableHead>
                <TableHead className="font-bold text-slate-900 h-14 min-w-[160px]">金融機関名</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">店舗名</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">物件所在地</TableHead>
                <TableHead className="font-bold text-slate-900 h-14">融資評価</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">構造</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">物件価格</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">融資金額</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">金利</TableHead>
                <TableHead className="font-bold text-slate-500 h-14">期間</TableHead>
                <TableHead className="font-bold text-slate-900 h-14 text-center">投稿者</TableHead>
                <TableHead className="font-bold text-slate-900 h-14 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 12 }).map((_, j) => (
                      <TableCell key={j}>
                        <div className="h-4 bg-slate-100 rounded-md animate-pulse" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <FileText className="w-12 h-12 opacity-30" />
                      <p className="font-bold text-lg">公開実績が見つかりません</p>
                      <p className="text-sm">条件を変更するか、新しい実績を登録してください</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((record, index) => (
                  <TableRow
                    key={record.id}
                    className={cn(
                      "hover:bg-slate-50/80 border-slate-100/60 transition-colors cursor-pointer group",
                      record.is_own && "bg-indigo-50/30 hover:bg-indigo-50/50"
                    )}
                    onClick={() => router.push(`/mypage/publish/${record.id}`)}
                  >
                    <TableCell className="text-center text-slate-400 text-sm font-mono">{index + 1}</TableCell>
                    <TableCell>
                      <span className="font-bold text-slate-900">{record.bank_name}</span>
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm">{record.branch_name || "—"}</TableCell>
                    <TableCell className="text-slate-500 text-sm">
                      {record.property_pref}{record.property_city ? ` ${record.property_city}` : ""}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <LoanStatusBadge status={record.loan_status} />
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm font-mono">{record.structure || "—"}</TableCell>
                    <TableCell className="text-slate-700 text-sm font-bold">{fmt万円(record.property_price)}</TableCell>
                    <TableCell className="text-slate-700 text-sm font-bold">{fmt万円(record.loan_amount)}</TableCell>
                    <TableCell className="text-slate-700 text-sm font-bold">
                      {record.interest_rate != null ? `${record.interest_rate}%` : "—"}
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm">
                      {record.loan_term != null ? `${record.loan_term}年` : "—"}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
                      {record.is_own ? (
                        <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 font-bold gap-1 text-[11px]">
                          <User className="w-3 h-3" />自分
                        </Badge>
                      ) : (
                        <Badge className="bg-slate-50 text-slate-500 border-slate-200 font-bold gap-1 text-[11px]">
                          <Globe className="w-3 h-3" />他ユーザー
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 px-3 text-xs font-bold rounded-lg border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/mypage/publish/${record.id}`);
                          }}
                        >
                          詳細
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-9 w-9 border-none rounded-lg transition-all",
                            record.is_bookmarked
                              ? "bg-amber-50 text-amber-500 hover:bg-amber-100"
                              : "bg-transparent text-slate-400 hover:text-amber-500 hover:bg-amber-50 hover:border-amber-200"
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookmark(record.id);
                          }}
                          title={record.is_bookmarked ? "ブックマーク解除" : "ブックマーク追加"}
                        >
                          <Bookmark
                            className="w-4 h-4"
                            strokeWidth={record.is_bookmarked ? 0 : 2}
                            fill={record.is_bookmarked ? "currentColor" : "none"}
                          />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

export default function PublishListPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-400">読み込み中...</div>}>
      <PublishListContent />
    </Suspense>
  );
}
