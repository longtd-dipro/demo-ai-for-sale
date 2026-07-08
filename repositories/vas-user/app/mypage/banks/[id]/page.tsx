"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft, Building, ChevronRight, Briefcase, Plus, MapPin, Banknote, Calendar, BadgeIcon as IdCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Types
interface BankRecord {
  id: string;
  bank_id: string;
  bank_name: string;
  branch_name: string | null;
  home_pref: string | null;
  home_city: string | null;
  property_pref: string | null;
  property_city: string | null;
  loan_status: string | null;
  approval_date: string | null;
  structure: string | null;
  property_price: number | null;
  loan_amount: number | null;
  interest_rate: number | null;
  loan_term: number | null;
  attribute: string | null;
  body: string | null;
  is_own: boolean;
  created_at: string;
  is_vas_brokerage?: boolean;
}

interface BankDetails {
  id: string;
  bank_name: string;
  branch_name: string | null;
  contact_person: string | null;
  interest_rate: number | null;
  loan_amount: number | null;
  loan_term: number | null;
  status: string;
}

const statusColor = (status: string | null) => {
  switch (status) {
    case "融資OK":
      return "bg-emerald-100 text-emerald-700";
    case "融資NG":
      return "bg-red-100 text-red-700";
    case "判断待ち":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

const fmt万円 = (val: number | null | undefined) => {
  if (val == null) return "—";
  return `${(val / 10000).toLocaleString()}万円`;
};

export default function BankDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [records, setRecords] = useState<BankRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch Bank Detail (We use the list and find it since there's no single GET by default in mock)
        const banksRes = await fetch("/api/banks");
        if (banksRes.ok) {
          const banksList: BankDetails[] = await banksRes.json();
          const foundBank = banksList.find((b) => b.id === id);
          if (foundBank) setBank(foundBank);
        }

        // Fetch Bank Records
        const recordsRes = await fetch(`/api/banks/${id}/records`);
        if (recordsRes.ok) {
          setRecords(await recordsRes.json());
        }
      } catch (e) {
        console.error("Failed to load bank detail data", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (isLoading) {
    return <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center text-slate-400">読み込み中...</div>;
  }

  if (!bank) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex flex-col items-center justify-center space-y-4">
        <p className="text-slate-500 font-bold">金融機関情報の取得に失敗しました</p>
        <Button onClick={() => router.push("/mypage/banks")} variant="outline">一覧に戻る</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans pb-24">
      {/* ── Header ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="flex h-16 items-center px-4 md:px-8 max-w-5xl mx-auto justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/mypage/banks")}
              className="h-10 w-10 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-slate-900 leading-tight">金融機関 詳細</h1>
              <div className="flex items-center text-xs text-slate-500 gap-1 font-medium">
                <span className="cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => router.push("/mypage/banks")}>金融機関一覧</span>
                <ChevronRight className="w-3 h-3" />
                <span>金融機関情報</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-10 px-5 shadow-sm"
              onClick={() => router.push(`/mypage/records/new?bank_id=${bank.id}&branch_id=${bank.branch_name || ""}`)}
            >
              <Plus className="w-4 h-4 mr-2" />
              実績を登録する
            </Button>
          </div>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12 flex flex-col gap-8">
        
        {/* Top Summary Card */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none font-bold px-3 py-1">
                  {bank.status === "REGISTERED" ? "口座開設済" : bank.status === "INQUIRY" ? "打診中" : bank.status === "UNDER_REVIEW" ? "審査中" : "承認済"}
                </Badge>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2 flex items-center gap-3">
                <Building className="w-7 h-7 text-slate-400" />
                {bank.bank_name} 
                <span className="text-xl md:text-2xl font-bold text-slate-600 ml-1">{bank.branch_name}</span>
              </h2>
              {bank.contact_person && (
                <p className="text-sm font-bold text-slate-500 mt-1">
                  担当者: {bank.contact_person}
                </p>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">基本金利目安</span>
              <span className="text-xl font-extrabold text-indigo-600">{bank.interest_rate != null ? `${bank.interest_rate}%` : "—"}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">最大融資目安</span>
              <span className="text-xl font-extrabold text-slate-900">{fmt万円(bank.loan_amount)}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">標準期間</span>
              <span className="text-xl font-extrabold text-slate-900">{bank.loan_term != null ? `${bank.loan_term}年` : "—"}</span>
            </div>
          </div>
        </div>

        {/* Records List Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
             <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-500" />
                公開実績・アタック記録
             </h3>
             <Badge className="bg-slate-100 text-slate-500 font-bold">{records.length}件</Badge>
          </div>

          {records.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[32px] border border-slate-200/60 shadow-sm">
              <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 mb-2">該当データがありません</h3>
              <p className="text-slate-500 font-medium">
                まだ公開されている実績はありません。
              </p>
              <Button
                variant="outline"
                className="mt-6 rounded-xl font-bold h-11"
                onClick={() => router.push(`/mypage/records/new?bank_id=${bank.id}&branch_id=${bank.branch_name || ""}`)}
              >
                最初に追加する
              </Button>
            </div>
          ) : (
             <div className="space-y-4">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="bg-white rounded-[24px] border border-slate-200/80 shadow-sm p-6 space-y-6 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group"
                    onClick={() => router.push(`/mypage/publish/${record.id}`)}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <Badge className="font-bold border-none px-3 py-1 bg-slate-100 text-slate-600">
                          {record.approval_date ? `${record.approval_date} 承認` : "日付未入力"}
                        </Badge>
                        <Badge className={`font-bold border-none px-3 py-1 ${statusColor(record.loan_status)}`}>
                          {record.loan_status || "未評価"}
                        </Badge>
                        {record.is_own && (
                          <Badge className="bg-indigo-50 text-indigo-700 border-none font-bold">
                            自分の投稿
                          </Badge>
                        )}
                        {record.is_vas_brokerage && (
                          <Badge className="bg-orange-50 text-orange-600 border-none font-bold">
                            VAS仲介物件
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center text-indigo-500 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                        詳細を見る <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-8">
                       <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5" /> 融資金額 / 金利</div>
                        <div className="font-black text-slate-900 text-base lg:text-lg">
                          {record.loan_amount != null ? `${record.loan_amount}万` : "—"} / {record.interest_rate != null ? `${record.interest_rate}%` : "—"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> 借入期間</div>
                        <div className="font-bold text-slate-800 text-base lg:text-lg">
                          {record.loan_term != null ? `${record.loan_term}年` : "—"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> 物件価格</div>
                        <div className="font-bold text-slate-800 text-sm lg:text-base">
                          {record.property_price != null ? `${record.property_price}万` : "—"}
                        </div>
                      </div>
                      
                      {/* Property/Location */}
                      <div className="space-y-1 col-span-2 md:col-span-3">
                         <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> 所在地・物件エリア</div>
                         <div className="font-medium text-slate-700 text-sm grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                           <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex items-center gap-2">
                             <span className="text-xs text-slate-400 w-8">物件</span>
                             <span>{record.property_pref} {record.property_city}</span>
                           </div>
                           <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex items-center gap-2">
                             <span className="text-xs text-slate-400 w-8">自宅</span>
                             <span>{record.home_pref} {record.home_city}</span>
                           </div>
                         </div>
                      </div>

                      {/* Attributes */}
                      <div className="space-y-1 col-span-2 md:col-span-3 pb-2">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><IdCard className="w-3.5 h-3.5" /> 属性</div>
                        <div className="font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 mt-1 inline-block text-sm">
                          {record.attribute || "未入力"}
                        </div>
                      </div>
                    </div>

                    {/* Text body */}
                    {record.body && (
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-wrap line-clamp-2">
                          {record.body}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
             </div>
          )}
        </div>

      </main>
    </div>
  );
}
