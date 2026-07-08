"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft, Building2, MapPin, Banknote, User, FileText, Bookmark, Calendar, CheckCircle2, ChevronRight, Share2, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Mock implementation to match the new record schema
const MOCK_DETAIL = {
  id: "r1",
  bank_name: "三井住友銀行",
  branch_name: "渋谷支店",
  home_pref: "東京都",
  home_city: "港区",
  property_pref: "東京都",
  property_city: "渋谷区",
  loan_status: "融資OK",
  headquarters_approval: "取得済み",
  approval_date: "2024-03",
  execution_date: "2024-04",
  structure: "RC",
  property_price: 85000000,
  loan_amount: 80000000,
  interest_rate: 1.45,
  loan_term: 35,
  department: "会社員",
  title_or_qualification: "部長",
  body: "今回の物件は都心の駅近ということもあり、評価額が非常に高く出ました。\n担当者のレスポンスも良く、スムーズに審査が進みました。\n自己資金は500万円程度で、残りはフルローンでの審査承認です。",
  is_bookmarked: false,
  is_own: false,
  author_name: "T.K",
  created_at: new Date().toISOString()
};

const fmt万円 = (val: number | null | undefined) => {
  if (val == null) return "—";
  return `${(val / 10000).toLocaleString()}万円`;
};

function LoanStatusBadge({ status }: { status: string | undefined }) {
  if (!status) return null;
  const isOk = status === "融資OK";
  const isNg = status === "融資NG";
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-bold py-1 px-3 border border-transparent shadow-sm",
        isOk && "bg-emerald-50 text-emerald-700 border-emerald-200",
        isNg && "bg-red-50 text-red-700 border-red-200",
        !isOk && !isNg && "bg-orange-50 text-orange-700 border-orange-200"
      )}
    >
      {isOk && <CheckCircle2 className="w-3.5 h-3.5 mr-1" />}
      {isNg && <AlertCircle className="w-3.5 h-3.5 mr-1" />}
      {!isOk && !isNg && <Calendar className="w-3.5 h-3.5 mr-1" />}
      {status}
    </Badge>
  );
}

export default function PublishDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  // In a real app we would fetch by ID here
  const [data, setData] = useState(MOCK_DETAIL);
  const [isLoading, setIsLoading] = useState(false); // set to false since mock is instant

  const handleBookmark = () => {
    setData((d) => ({ ...d, is_bookmarked: !d.is_bookmarked }));
  };

  if (isLoading) {
    return <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center text-slate-400">読み込み中...</div>;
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
              onClick={() => router.push("/mypage/publish")}
              className="h-10 w-10 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-slate-900 leading-tight">公開実績 詳細</h1>
              <div className="flex items-center text-xs text-slate-500 gap-1 font-medium">
                <span className="cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => router.push("/mypage/publish")}>公開実績一覧</span>
                <ChevronRight className="w-3 h-3" />
                <span>実績詳細</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className={cn(
                "h-10 px-4 rounded-xl font-bold transition-all shadow-sm border-slate-200",
                data.is_bookmarked 
                  ? "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100" 
                  : "bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50"
              )}
              onClick={handleBookmark}
            >
              <Bookmark className={cn("w-4 h-4 mr-2", data.is_bookmarked && "fill-current")} />
              {data.is_bookmarked ? "ブックマーク済み" : "ブックマーク保存"}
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
                <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200 font-bold px-3 py-1">
                  {data.property_pref}
                </Badge>
                <LoanStatusBadge status={data.loan_status} />
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">
                {data.bank_name} <span className="text-xl md:text-2xl font-bold text-slate-600 ml-2">{data.branch_name}</span>
              </h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">物件価格</span>
              <span className="text-xl font-extrabold text-slate-900">{fmt万円(data.property_price)}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">融資金額</span>
              <span className="text-xl font-extrabold text-slate-900">{fmt万円(data.loan_amount)}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">金利</span>
              <span className="text-xl font-extrabold text-indigo-600">{data.interest_rate}%</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-slate-500">期間</span>
              <span className="text-xl font-extrabold text-slate-900">{data.loan_term}年</span>
            </div>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column */}
          <div className="space-y-8">
            <Card className="rounded-[24px] border-slate-200/60 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-indigo-500" />
                  融資条件詳細
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <dl className="divide-y divide-slate-100">
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">本部承認取得</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.headquarters_approval || "—"}</dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">承認取得年月</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.approval_date || "—"}</dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">融資実行時期</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.execution_date || "—"}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="rounded-[24px] border-slate-200/60 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-500" />
                  所在地・構造
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <dl className="divide-y divide-slate-100">
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">自宅・法人所在地</dt>
                    <dd className="text-sm font-bold text-slate-900">
                      {data.home_pref} {data.home_city}
                    </dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">物件所在地</dt>
                    <dd className="text-sm font-bold text-slate-900">
                      {data.property_pref} {data.property_city}
                    </dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">構造</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.structure || "—"}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <Card className="rounded-[24px] border-slate-200/60 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-500" />
                  投稿者・属性
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <dl className="divide-y divide-slate-100">
                  <div className="flex justify-between items-center p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">投稿タイプ</dt>
                    <dd className="text-sm font-bold text-slate-900">
                      {data.is_own ? (
                        <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100">自分</Badge>
                      ) : (
                        <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-200">他ユーザー</Badge>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">属性 (Department)</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.department || "—"}</dd>
                  </div>
                  <div className="flex justify-between p-5 hover:bg-slate-50/50 transition-colors">
                    <dt className="text-sm font-bold text-slate-500">役職・資格</dt>
                    <dd className="text-sm font-bold text-slate-900">{data.title_or_qualification || "—"}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="rounded-[24px] border-slate-200/60 shadow-sm overflow-hidden h-full">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500" />
                  本文 (フリーコメント)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {data.body || "コメントはありません。"}
                </div>
              </CardContent>
            </Card>
          </div>
          
        </div>

      </main>
    </div>
  );
}
