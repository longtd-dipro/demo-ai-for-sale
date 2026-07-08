"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  FileText,
  MapPin,
  JapaneseYen,
  User,
  Calendar,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const DOC_TYPE_LABELS: Record<string, string> = {
  SALE_CONTRACT: "売買契約書",
  BROKERAGE_CONTRACT: "媒介契約書",
  IMPORTANT_EXPLANATION: "重要事項説明書",
  PAYMENT_AGREEMENT: "支払約定書",
  SETTLEMENT_STATEMENT: "決済明細",
};

type DocDetail = {
  id: string;
  document_type: string;
  file_url: string | null;
  status: string;
  purchase: {
    id: string;
    offer_price: number | null;
    deposit_amount: number | null;
    property: {
      title: string;
      address: string;
      price: number;
    };
  };
};

export default function DocumentViewerPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const docId = params.docId as string;
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!id || !docId || id.startsWith("dummy")) {
      setLoading(false);
      return;
    }
    fetch(`/api/purchases/${id}/documents/${docId}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setDoc)
      .catch(() => setDoc(null))
      .finally(() => setLoading(false));
  }, [id, docId]);

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      const res = await fetch(`/api/purchases/${id}/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("書類を確認済みにしました");
      router.push(`/mypage/purchases/${id}`);
    } catch {
      toast.error("更新できませんでした");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-slate-500">
        読み込み中...
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-20">
        <Button
          variant="ghost"
          className="gap-2"
          onClick={() => router.push(`/mypage/purchases/${id}`)}
        >
          <ArrowLeft className="w-4 h-4" />
          買付詳細に戻る
        </Button>
        <Card className="rounded-2xl p-8 text-center">
          <p className="text-slate-500">書類が見つかりません。</p>
        </Card>
      </div>
    );
  }

  const title = DOC_TYPE_LABELS[doc.document_type] ?? doc.document_type;
  const prop = doc.purchase?.property;
  const contractPrice = doc.purchase?.offer_price ?? prop?.price ?? 0;
  const deposit = doc.purchase?.deposit_amount ?? 0;
  const remaining = contractPrice - deposit;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <Button
        variant="ghost"
        className="gap-2 text-slate-600"
        onClick={() => router.push(`/mypage/purchases/${id}`)}
      >
        <ArrowLeft className="w-4 h-4" />
        買付詳細に戻る
      </Button>

      <Card className="rounded-2xl border-slate-200 overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-indigo-500" />
              {title}
            </h1>
          </div>

          <div className="grid md:grid-cols-2 gap-6 p-6">
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                物件情報
              </h2>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="text-slate-500 w-20 shrink-0">物件名</span>
                  <span className="font-medium text-slate-900">{prop?.title ?? "—"}</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="text-slate-500 w-20 shrink-0">所在地</span>
                  <span className="text-slate-700">{prop?.address ?? "—"}</span>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                契約情報
              </h2>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <JapaneseYen className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500 w-24 shrink-0">契約金額</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {contractPrice.toLocaleString()}円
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
                    {deposit.toLocaleString()}円
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <JapaneseYen className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500 w-24 shrink-0">残金</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {remaining.toLocaleString()}円
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="px-6 pb-6">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
              PDFプレビュー
            </h2>
            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 min-h-[320px] flex items-center justify-center">
              {doc.file_url ? (
                <iframe
                  src={doc.file_url}
                  title={title}
                  className="w-full h-[400px] rounded-lg"
                />
              ) : (
                <p className="text-slate-400 text-sm">
                  PDFがアップロードされるとここに表示されます
                </p>
              )}
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 flex flex-wrap gap-3">
            {doc.status !== "CONFIRMED" ? (
              <Button
                onClick={handleConfirm}
                disabled={confirming}
                className="rounded-xl bg-slate-900 gap-2"
              >
                <Check className="w-4 h-4" />
                {confirming ? "処理中..." : "確認済にする"}
              </Button>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 text-emerald-700 px-4 py-2 text-sm font-medium">
                <Check className="w-4 h-4" />
                確認済み
              </span>
            )}
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => router.push(`/mypage/purchases/${id}`)}
            >
              買付詳細に戻る
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
