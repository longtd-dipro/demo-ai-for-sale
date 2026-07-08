"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Building2,
  Search,
  Eye,
  User,
  Percent,
  Banknote,
  Calendar,
  Star,
  Map as MapIcon,
  List,
  FileText,
  Bookmark
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { BankSearchFilters, BankSearchParams } from "@/components/banks/BankSearchFilters";
import { PublicRecordsDrawer } from "@/components/banks/PublicRecordsDrawer";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  REGISTERED: "登録済",
  INQUIRY: "打診中",
  UNDER_REVIEW: "審査中",
  APPROVED: "承認済",
};

type Bank = {
  id: string;
  bank_name: string;
  branch_name: string | null;
  contact_person: string | null;
  interest_rate: number | null;
  loan_amount: number | null;
  loan_term: number | null;
  status: string;
  is_bookmarked?: boolean;
  created_at: string;
};

const MOCK_BANK_COUNTS: Record<string, number> = {
  "東京都": 145,
  "大阪府": 82,
  "神奈川県": 64,
  "愛知県": 53,
  "福岡県": 40,
  "北海道": 35,
  "京都府": 28,
  "兵庫県": 47,
  "埼玉県": 38,
  "千葉県": 33,
  "宮城県": 22,
  "広島県": 18,
};

const DUMMY_BANKS: Bank[] = [
  { id: "dummy-bank-1", bank_name: "三井住友銀行", branch_name: "赤坂支店", contact_person: "山田太郎", interest_rate: 1.5, loan_amount: 40000000, loan_term: 30, status: "REGISTERED", is_bookmarked: true, created_at: new Date().toISOString() },
  { id: "dummy-bank-2", bank_name: "みずほ銀行", branch_name: "丸の内支店", contact_person: "佐藤花子", interest_rate: 1.35, loan_amount: 35000000, loan_term: 35, status: "INQUIRY", is_bookmarked: false, created_at: new Date().toISOString() },
  { id: "dummy-bank-3", bank_name: "横浜銀行", branch_name: "横浜駅前支店", contact_person: "鈴木一郎", interest_rate: 1.6, loan_amount: 28000000, loan_term: 25, status: "UNDER_REVIEW", is_bookmarked: true, created_at: new Date().toISOString() },
  { id: "dummy-bank-4", bank_name: "三菱UFJ銀行", branch_name: "渋谷支店", contact_person: "高橋健一", interest_rate: 1.45, loan_amount: 45000000, loan_term: 30, status: "APPROVED", is_bookmarked: false, created_at: new Date().toISOString() },
  { id: "dummy-bank-5", bank_name: "りそな銀行", branch_name: "新宿支店", contact_person: "伊藤美咲", interest_rate: 1.55, loan_amount: 32000000, loan_term: 28, status: "UNDER_REVIEW", is_bookmarked: false, created_at: new Date().toISOString() },
];

export default function BanksPage() {
  const router = useRouter();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [detailBank, setDetailBank] = useState<Bank | null>(null);
  const [recordsDrawerBank, setRecordsDrawerBank] = useState<Bank | null>(null);

  const [activeTab, setActiveTab] = useState("search");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [searchParams, setSearchParams] = useState<BankSearchParams | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    bank_name: "",
    branch_name: "",
    contact_person: "",
    interest_rate: "",
    loan_amount: "",
    loan_term: "",
    status: "REGISTERED",
  });

  const fetchBanks = async () => {
    try {
      const res = await fetch("/api/banks");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setBanks(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setBanks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const handleToggleBookmark = async (bankId: string) => {
    // Optimistic UI
    setBanks((prev) =>
      prev.map((b) => (b.id === bankId ? { ...b, is_bookmarked: !b.is_bookmarked } : b))
    );
    try {
      const res = await fetch(`/api/banks/${bankId}/bookmark`, { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("ブックマークを更新しました");
    } catch (e) {
      toast.error("ブックマークの更新に失敗しました");
      // Revert Optimistic UI
      setBanks((prev) =>
        prev.map((b) => (b.id === bankId ? { ...b, is_bookmarked: !b.is_bookmarked } : b))
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bank_name.trim()) {
      toast.error("銀行名を入力してください");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/banks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bank_name: form.bank_name.trim(),
          branch_name: form.branch_name.trim() || undefined,
          contact_person: form.contact_person.trim() || undefined,
          interest_rate: form.interest_rate ? parseFloat(form.interest_rate) : undefined,
          loan_amount: form.loan_amount ? parseFloat(form.loan_amount) : undefined,
          loan_term: form.loan_term ? parseInt(form.loan_term, 10) : undefined,
          status: form.status,
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to create");
      }
      toast.success("金融機関を登録しました");
      setIsFormOpen(false);
      setForm({
        bank_name: "",
        branch_name: "",
        contact_person: "",
        interest_rate: "",
        loan_amount: "",
        loan_term: "",
        status: "REGISTERED",
      });
      fetchBanks();
    } catch (e) {
      toast.error("登録できませんでした。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusBadge = (status: string) => {
    const label = STATUS_LABELS[status] ?? status;
    const variant =
      status === "APPROVED"
        ? "default"
        : status === "UNDER_REVIEW"
        ? "secondary"
        : "outline";
    return (
      <Badge variant={variant} className="font-medium">
        {label}
      </Badge>
    );
  };

  const displayBanks = banks.length > 0 ? banks : DUMMY_BANKS;

  // Filter logic
  let filteredBanks = displayBanks;
  if (activeTab === "bookmark") {
    filteredBanks = filteredBanks.filter((b) => b.is_bookmarked);
  } else if (activeTab === "search" && searchParams) {
    if (searchParams.freeWord) {
      const w = searchParams.freeWord.toLowerCase();
      filteredBanks = filteredBanks.filter((b) =>
        b.bank_name.toLowerCase().includes(w) ||
        b.branch_name?.toLowerCase().includes(w)
      );
    }
    // Implement logic for other filters as requested...
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300 pb-20">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none px-3 py-1 font-bold mb-2">
            Bank Hub
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">金融機関</h1>
        </div>
        <Button
          className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold h-11 px-6 shadow-md shadow-slate-200"
          onClick={() => setIsFormOpen(true)}
        >
          <Plus className="w-5 h-5 mr-1" />
          新規登録
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl mb-8">
          <TabsTrigger value="search" className="rounded-xl px-12 py-2.5 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-indigo-600">
            検索
          </TabsTrigger>
          <TabsTrigger value="bookmark" className="rounded-xl px-12 py-2.5 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-indigo-600">
            ブックマーク
          </TabsTrigger>
        </TabsList>

        {/* 2. 検索条件エリア */}
        <TabsContent value="search" className="space-y-8 mt-0 border-none p-0 outline-none">
          <BankSearchFilters
            onSearch={setSearchParams}
            onReset={() => setSearchParams(null)}
            bankCounts={MOCK_BANK_COUNTS}
          />
        </TabsContent>

        <TabsContent value="bookmark" className="mt-0 border-none p-0 outline-none">
          {/* Bookmark Tab: Just shows the table with filter applied */}
        </TabsContent>
      </Tabs>

      {/* 3. 表示切替 */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          {activeTab === "bookmark" ? "ブックマーク一覧" : "検索結果"}
          <span className="text-sm font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full ml-1 pb-0.5 border border-slate-200">
            {filteredBanks.length}件
          </span>
        </h2>
        <div className="bg-slate-100 p-1 rounded-xl flex items-center">
          <Button
            variant="ghost"
            className={cn(
              "h-8 px-4 rounded-lg text-xs font-bold transition-all",
              viewMode === "list" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            )}
            onClick={() => setViewMode("list")}
          >
            <List className="w-3.5 h-3.5 mr-1.5" />
            一覧表示
          </Button>
          <Button
            variant="ghost"
            className={cn(
              "h-8 px-4 rounded-lg text-xs font-bold transition-all",
              viewMode === "map" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            )}
            onClick={() => setViewMode("map")}
          >
            <MapIcon className="w-3.5 h-3.5 mr-1.5" />
            地図表示
          </Button>
        </div>
      </div>

      {/* 4. 検索結果テーブル */}
      {viewMode === "map" ? (
        <Card className="rounded-3xl border-slate-200/60 shadow-sm overflow-hidden h-[500px] flex items-center justify-center bg-slate-50">
           <div className="text-center space-y-4">
             <MapIcon className="w-16 h-16 text-slate-300 mx-auto" />
             <p className="text-xl font-bold text-slate-400">地図表示機能は<br/>現在開発中です</p>
           </div>
        </Card>
      ) : (
        <Card className="rounded-3xl border-slate-200/60 shadow-sm overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
                  <TableHead className="font-bold text-slate-500 h-14 min-w-[120px]">業態</TableHead>
                  <TableHead className="font-bold text-slate-500 h-14">金融機関コード</TableHead>
                  <TableHead className="font-bold text-slate-500 h-14">店舗コード</TableHead>
                  <TableHead className="font-bold text-slate-900 h-14 min-w-[200px]">金融機関名</TableHead>
                  <TableHead className="font-bold text-slate-900 h-14 min-w-[160px]">店舗名</TableHead>
                  <TableHead className="font-bold text-slate-500 h-14">郵便番号 / 所在地</TableHead>
                  <TableHead className="font-bold text-slate-500 h-14">電話番号</TableHead>
                  <TableHead className="font-bold text-slate-900 h-14 text-center min-w-[320px]">アクション</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBanks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-40 text-center text-slate-500 font-medium">
                      データが見つかりませんでした
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBanks.map((bank) => (
                    <TableRow key={bank.id} className="hover:bg-slate-50/80 border-slate-100/60 group cursor-default transition-colors">
                      <TableCell className="text-slate-500 text-sm">
                        メガ
                      </TableCell>
                      <TableCell className="font-mono text-slate-500">
                        {`00${(bank.id.charCodeAt(bank.id.length-1) % 9) + 1}X`}
                      </TableCell>
                      <TableCell className="font-mono text-slate-500">
                        {`C${String((bank.id.charCodeAt(bank.id.length-2) % 99)).padStart(3,'0')}`}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                           <span className="text-[10px] text-slate-400 font-bold mb-0.5">{bank.bank_name}（カナ）</span>
                           <span className="font-bold text-slate-900">{bank.bank_name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex flex-col">
                           <span className="text-[10px] text-slate-400 font-bold mb-0.5">{bank.branch_name}（カナ）</span>
                           <span className="font-bold text-slate-800">{bank.branch_name || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-500">
                        <div className="text-xs mb-0.5">〒100-0000</div>
                        <div className="text-sm truncate max-w-[150px]">東京都港区...</div>
                      </TableCell>
                      <TableCell className="text-slate-500 font-mono text-sm">
                        03-xxxx-xxxx
                      </TableCell>
                      
                      {/* 4.1 Action Column */}
                      <TableCell>
                        <div className="flex items-center justify-end gap-2 pr-4">
                            <Button
                             variant="outline"
                             className="h-9 px-3 rounded-lg border-slate-200 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-all font-bold gap-1.5"
                             onClick={() => router.push(`/mypage/banks/${bank.id}`)}
                            >
                            <FileText className="w-4 h-4" />
                            公開実績
                           </Button>
                           <Button
                            variant="ghost"
                            className={cn(
                              "h-9 w-9 p-0 rounded-lg transition-all border",
                              bank.is_bookmarked 
                                ? "bg-amber-50 border-amber-200 text-amber-500 hover:bg-amber-100 hover:text-amber-600 hover:border-amber-300"
                                : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-amber-500 hover:border-slate-300"
                            )}
                            onClick={() => handleToggleBookmark(bank.id)}
                            title={bank.is_bookmarked ? "ブックマーク解除" : "ブックマーク追加"}
                           >
                            <Bookmark className="w-4 h-4" strokeWidth={bank.is_bookmarked ? 0 : 2} fill={bank.is_bookmarked ? "currentColor" : "none"} />
                           </Button>
                           <Button
                            className="h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold gap-1.5 shadow-sm"
                            onClick={() => router.push(`/mypage/records/new?bank_id=${bank.id}&branch_id=${bank.branch_name || ""}`)}
                           >
                            <Plus className="w-4 h-4" />
                            実績登録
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
      )}

      <PublicRecordsDrawer
        isOpen={!!recordsDrawerBank}
        onClose={() => setRecordsDrawerBank(null)}
        bank={recordsDrawerBank}
      />

      {/* New Bank Form Modal (Preserved from old implementation) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>金融機関を新規登録</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="bank_name">銀行名 *</Label>
              <Input
                id="bank_name"
                value={form.bank_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bank_name: e.target.value }))
                }
                placeholder="例: 三井住友銀行"
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch_name">支店</Label>
              <Input
                id="branch_name"
                value={form.branch_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, branch_name: e.target.value }))
                }
                placeholder="例: 赤坂支店"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_person">担当者</Label>
              <Input
                id="contact_person"
                value={form.contact_person}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contact_person: e.target.value }))
                }
                placeholder="例: 山田太郎"
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="interest_rate">金利 (%)</Label>
                <Input
                  id="interest_rate"
                  type="number"
                  step="0.01"
                  value={form.interest_rate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, interest_rate: e.target.value }))
                  }
                  placeholder="1.5"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan_amount">融資額 (万円)</Label>
                <Input
                  id="loan_amount"
                  type="number"
                  value={form.loan_amount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, loan_amount: e.target.value }))
                  }
                  placeholder="4000"
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="loan_term">期間 (年)</Label>
              <Input
                id="loan_term"
                type="number"
                value={form.loan_term}
                onChange={(e) =>
                  setForm((f) => ({ ...f, loan_term: e.target.value }))
                }
                placeholder="30"
                className="rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-slate-900 hover:bg-slate-800"
              >
                {isSubmitting ? "登録中..." : "登録する"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
