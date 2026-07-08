"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Circle,
  FileText,
  Eye,
  JapaneseYen,
  Calendar,
  Percent,
  Banknote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { BankRegisterModal } from "@/components/purchases/bank-register-modal";
import { BankSelectCombobox } from "@/components/purchases/bank-select-combobox";
import type { BankListItem } from "@/lib/bank-types";
import { DEMO_BANK_LIST } from "@/lib/banks-default-list";
import { cn } from "@/lib/utils";

const DUMMY_DEFAULT_BANK = DEMO_BANK_LIST.find((b) => b.id === "demo-bank-01") ?? DEMO_BANK_LIST[0];

const STAGES = [
  { key: "BUY_APPLICATION", label: "買付申込" },
  { key: "SALES_CONTRACT", label: "売買契約" },
  { key: "LOAN_APPROVAL", label: "融資承認" },
  { key: "SETTLEMENT", label: "決済・引渡" },
] as const;

const DOC_TYPE_LABELS: Record<string, string> = {
  SALE_CONTRACT: "売買契約書",
  BROKERAGE_CONTRACT: "媒介契約書",
  IMPORTANT_EXPLANATION: "重要事項説明書",
  PAYMENT_AGREEMENT: "支払約定書",
  SETTLEMENT_STATEMENT: "決済明細",
};

type PurchaseDoc = {
  id: string;
  document_type: string;
  file_url: string | null;
  status: string;
};

type PurchaseDetail = {
  id: string;
  property_id: string;
  stage?: number;
  current_stage: string;
  status: string;
  offer_price: number | null;
  deposit_amount: number | null;
  desired_handover_date: string | null;
  bank_id: string | null;
  bank_name: string | null;
  approval_date: string | null;
  loan_amount: number | null;
  interest_rate: number | null;
  loan_term: number | null;
  bank?: BankListItem | null;
  property: {
    id: string;
    title: string;
    price: number;
    yield: number | null;
    address?: string;
  };
  documents: PurchaseDoc[];
};

const DOC_STATUS_LABEL: Record<string, string> = {
  PENDING: "確認待ち",
  VIEWED: "閲覧",
  CONFIRMED: "確認済",
};

function getDummyPurchaseDetail(purchaseId: string): PurchaseDetail {
  const baseDate = new Date();
  const handoverDate = new Date(baseDate);
  handoverDate.setMonth(handoverDate.getMonth() + 2);
  return {
    id: purchaseId,
    property_id: "dummy-prop-1",
    current_stage: "LOAN_APPROVAL",
    stage: 3,
    status: "active",
    offer_price: 85000000,
    deposit_amount: 8500000,
    desired_handover_date: handoverDate.toISOString(),
    bank_id: DUMMY_DEFAULT_BANK.id,
    bank_name: `${DUMMY_DEFAULT_BANK.bank_name} ${DUMMY_DEFAULT_BANK.branch_name ?? ""}`.trim(),
    approval_date: null,
    loan_amount: DUMMY_DEFAULT_BANK.loan_amount,
    interest_rate: DUMMY_DEFAULT_BANK.interest_rate,
    loan_term: DUMMY_DEFAULT_BANK.loan_term,
    bank: DUMMY_DEFAULT_BANK,
    property: {
      id: "dummy-prop-1",
      title: "【高利回り】東京都新宿区一棟アパート",
      price: 85000000,
      yield: 7.2,
      address: "東京都新宿区西新宿1-2-3",
    },
    documents: [
      { id: "dummy-doc-1", document_type: "SALE_CONTRACT", file_url: null, status: "PENDING" },
      { id: "dummy-doc-2", document_type: "BROKERAGE_CONTRACT", file_url: null, status: "PENDING" },
      { id: "dummy-doc-3", document_type: "IMPORTANT_EXPLANATION", file_url: null, status: "CONFIRMED" },
    ],
  };
}

export default function PurchaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isDummy = id?.startsWith("dummy");
  const dummyPurchase = isDummy ? getDummyPurchaseDetail(id) : null;

  const [purchase, setPurchase] = useState<PurchaseDetail | null>(dummyPurchase);
  const [loading, setLoading] = useState(!isDummy);
  const [saving, setSaving] = useState(false);
  const [step1Form, setStep1Form] = useState({
    offer_price: dummyPurchase?.offer_price?.toString() ?? "",
    deposit_amount: dummyPurchase?.deposit_amount?.toString() ?? "",
    desired_handover_date: dummyPurchase?.desired_handover_date
      ? dummyPurchase.desired_handover_date.toString().slice(0, 10)
      : "",
  });
  const [step3Form, setStep3Form] = useState({
    bank_id: dummyPurchase?.bank_id ?? "",
    approval_date: dummyPurchase?.approval_date
      ? dummyPurchase.approval_date.toString().slice(0, 10)
      : "",
    loan_amount: dummyPurchase?.loan_amount?.toString() ?? "",
    interest_rate: dummyPurchase?.interest_rate?.toString() ?? "",
    loan_term: dummyPurchase?.loan_term?.toString() ?? "",
  });
  const [banks, setBanks] = useState<BankListItem[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [bankModalOpen, setBankModalOpen] = useState(false);

  const fetchBanks = useCallback(async () => {
    setBanksLoading(true);
    try {
      const res = await fetch("/api/banks");
      const data = await res.json();
      setBanks(Array.isArray(data) ? data : []);
    } catch {
      setBanks([]);
    } finally {
      setBanksLoading(false);
    }
  }, []);

  const applyBankSuggestion = (bank: BankListItem) => {
    setStep3Form((f) => ({
      ...f,
      bank_id: bank.id,
      loan_amount:
        bank.loan_amount != null ? String(Math.round(bank.loan_amount)) : f.loan_amount,
      interest_rate: bank.interest_rate != null ? String(bank.interest_rate) : f.interest_rate,
      loan_term: bank.loan_term != null ? String(bank.loan_term) : f.loan_term,
    }));
  };

  const handleBankCreated = (bank: BankListItem) => {
    setBanks((prev) => {
      const rest = prev.filter((b) => b.id !== bank.id);
      return [bank, ...rest];
    });
    applyBankSuggestion(bank);
    toast.success("銀行を登録しました");
  };

  const fetchPurchase = async () => {
    try {
      const res = await fetch(`/api/purchases/${id}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPurchase(data);
      setStep1Form({
        offer_price: data.offer_price ?? data.property?.price ?? "",
        deposit_amount: data.deposit_amount ?? "",
        desired_handover_date: data.desired_handover_date
          ? data.desired_handover_date.slice(0, 10)
          : "",
      });
      setStep3Form({
        bank_id: data.bank_id ?? data.bank?.id ?? "",
        approval_date: data.approval_date
          ? data.approval_date.slice(0, 10)
          : "",
        loan_amount:
          data.loan_amount != null
            ? String(data.loan_amount)
            : data.bank?.loan_amount != null
              ? String(data.bank.loan_amount)
              : "",
        interest_rate:
          data.interest_rate != null
            ? String(data.interest_rate)
            : data.bank?.interest_rate != null
              ? String(data.bank.interest_rate)
              : "",
        loan_term:
          data.loan_term != null
            ? String(data.loan_term)
            : data.bank?.loan_term != null
              ? String(data.bank.loan_term)
              : "",
      });
    } catch (e) {
      console.error(e);
      toast.error("買付情報を取得できませんでした");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id && !id.startsWith("dummy")) fetchPurchase();
    else setLoading(false);
  }, [id]);

  useEffect(() => {
    if (purchase) void fetchBanks();
  }, [purchase?.id, fetchBanks]);

  const stageIndex = purchase
    ? purchase.stage != null && purchase.stage >= 1 && purchase.stage <= 4
      ? purchase.stage - 1
      : STAGES.findIndex((s) => s.key === purchase.current_stage)
    : 0;

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDummy) {
      toast.info("ダミーデータのため保存されません");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/purchases/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offer_price: step1Form.offer_price ? Number(step1Form.offer_price) : undefined,
          deposit_amount: step1Form.deposit_amount ? Number(step1Form.deposit_amount) : undefined,
          desired_handover_date: step1Form.desired_handover_date || undefined,
          stage: 2,
          current_stage: "SALES_CONTRACT",
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("申込情報を送信しました");
      fetchPurchase();
    } catch {
      toast.error("送信できませんでした");
    } finally {
      setSaving(false);
    }
  };

  const handleStep3Approve = async () => {
    if (isDummy) {
      toast.info("ダミーデータのため保存されません");
      return;
    }
    if (!step3Form.bank_id) {
      toast.error("銀行を選択してください");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/purchases/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bank_id: step3Form.bank_id,
          approval_date: step3Form.approval_date || undefined,
          loan_amount: step3Form.loan_amount ? Number(step3Form.loan_amount) : undefined,
          interest_rate: step3Form.interest_rate ? Number(step3Form.interest_rate) : undefined,
          loan_term: step3Form.loan_term ? Number(step3Form.loan_term) : undefined,
          stage: 4,
          current_stage: "SETTLEMENT",
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("融資承認を記録しました");
      fetchPurchase();
    } catch {
      toast.error("更新できませんでした");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDoc = async (docId: string) => {
    if (isDummy) {
      toast.info("ダミーデータのため保存されません");
      return;
    }
    try {
      const res = await fetch(`/api/purchases/${id}/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("書類を確認済みにしました");
      fetchPurchase();
    } catch {
      toast.error("更新できませんでした");
    }
  };

  const step2Docs = purchase?.documents?.filter((d) =>
    ["SALE_CONTRACT", "BROKERAGE_CONTRACT", "IMPORTANT_EXPLANATION"].includes(d.document_type)
  ) ?? [];
  const step4Docs = purchase?.documents?.filter((d) =>
    ["PAYMENT_AGREEMENT", "SETTLEMENT_STATEMENT"].includes(d.document_type)
  ) ?? [];

  if (loading || !purchase) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-slate-500">
        {loading ? "読み込み中..." : "買付が見つかりません"}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <Button
        variant="ghost"
        className="gap-2 text-slate-600"
        onClick={() => router.push("/mypage/purchases")}
      >
        <ArrowLeft className="w-4 h-4" />
        買付一覧に戻る
      </Button>

      <Card className="rounded-2xl border-slate-200 overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-slate-100">
            <h1 className="text-xl font-bold text-slate-900">{purchase.property?.title}</h1>
            <p className="text-slate-500 text-sm mt-1">{purchase.property?.address}</p>
            <div className="flex items-center gap-4 mt-3 text-sm">
              <span className="font-semibold text-slate-700">
                {purchase.property?.price != null
                  ? `${(purchase.property.price / 1_0000).toLocaleString()}万円`
                  : "—"}
              </span>
              {purchase.property?.yield != null && (
                <span className="text-indigo-600">利回り {purchase.property.yield}%</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {STAGES.map((stage, i) => {
                const done = i < stageIndex;
                const current = i === stageIndex;
                return (
                  <span
                    key={stage.key}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${
                      done ? "bg-emerald-50 text-emerald-700" : current ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3 h-3" />}
                    {stage.label}
                  </span>
                );
              })}
            </div>
            {purchase.status === "completed" && (
              <p className="mt-3 text-sm font-semibold text-emerald-600">取引完了</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Step 1: 買付申込 */}
      {purchase.current_stage === "BUY_APPLICATION" && (
        <Card className="rounded-2xl border-slate-200">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-2">申込情報</h2>
            <p className="text-sm text-slate-500 mb-4">ユーザー → VAS担当</p>
            <form onSubmit={handleStep1Submit} className="space-y-4 max-w-md">
              <div>
                <Label>物件名</Label>
                <p className="text-slate-700 font-medium mt-1">{purchase.property?.title}</p>
              </div>
              <div>
                <Label htmlFor="offer_price">申込価格（円）</Label>
                <Input
                  id="offer_price"
                  type="number"
                  value={step1Form.offer_price}
                  onChange={(e) => setStep1Form((f) => ({ ...f, offer_price: e.target.value }))}
                  placeholder="例: 85000000"
                  className="mt-1 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="deposit_amount">手付金（円）</Label>
                <Input
                  id="deposit_amount"
                  type="number"
                  value={step1Form.deposit_amount}
                  onChange={(e) => setStep1Form((f) => ({ ...f, deposit_amount: e.target.value }))}
                  placeholder="例: 5000000"
                  className="mt-1 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="desired_handover_date">希望引渡日</Label>
                <Input
                  id="desired_handover_date"
                  type="date"
                  value={step1Form.desired_handover_date}
                  onChange={(e) => setStep1Form((f) => ({ ...f, desired_handover_date: e.target.value }))}
                  className="mt-1 rounded-xl"
                />
              </div>
              <Button type="submit" disabled={saving} className="rounded-xl bg-slate-900">
                {saving ? "送信中..." : "申込を送信"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 2: 売買契約 */}
      {purchase.current_stage === "SALES_CONTRACT" && (
        <Card className="rounded-2xl border-slate-200">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-2">売買契約書類</h2>
            <p className="text-sm text-slate-500 mb-4">VAS担当 → ユーザー確認</p>
            {step2Docs.length === 0 ? (
              <p className="text-slate-500 text-sm">書類は準備中です。</p>
            ) : (
              <ul className="space-y-3">
                {step2Docs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <span className="font-medium text-slate-900">
                        {DOC_TYPE_LABELS[doc.document_type] ?? doc.document_type}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          doc.status === "CONFIRMED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {DOC_STATUS_LABEL[doc.status] ?? doc.status}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg gap-1"
                        onClick={() => router.push(`/mypage/purchases/${id}/documents/${doc.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                        閲覧
                      </Button>
                      {doc.status !== "CONFIRMED" && (
                        <Button
                          size="sm"
                          className="rounded-lg bg-slate-900"
                          onClick={() => handleConfirmDoc(doc.id)}
                        >
                          確認済
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {/* 融資承認 — 常に表示（ステップが未達のときはロック／完了後は閲覧のみ） */}
      <Card className="rounded-2xl border-slate-200 border-indigo-100 bg-gradient-to-b from-white to-slate-50/80">
        <CardContent className="p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">融資承認</h2>
              <p className="text-sm text-slate-500 mt-1">
                銀行名は登録済みマスタから選択、または「＋銀行を追加」でこの場で登録（ページ遷移なし）。選択後は金利・期間・融資額を自動反映し、上書き可能です。
              </p>
            </div>
            {purchase.current_stage === "LOAN_APPROVAL" && (
              <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                入力可能
              </span>
            )}
            {purchase.current_stage === "SETTLEMENT" && (
              <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                登録済
              </span>
            )}
          </div>

          {purchase.current_stage !== "LOAN_APPROVAL" && purchase.current_stage !== "SETTLEMENT" && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
              <p className="font-medium">現在のステップ: {STAGES.find((s) => s.key === purchase.current_stage)?.label ?? purchase.current_stage}</p>
              <p className="mt-1 text-amber-900/90">
                融資承認の<strong className="font-semibold">本入力</strong>は「融資承認」ステップに進むと有効になります。それまでに銀行マスタだけ登録しておけます（下の「＋銀行を追加」）。
              </p>
            </div>
          )}

          {purchase.current_stage === "SETTLEMENT" && (
            <div className="mb-6 grid max-w-2xl gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">銀行</p>
                <p className="font-semibold text-slate-900">
                  {purchase.bank_name ?? purchase.bank?.bank_name ?? "—"}
                  {purchase.bank?.branch_name ? (
                    <span className="block text-xs font-normal text-slate-500">{purchase.bank.branch_name}</span>
                  ) : null}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">承認予定日</p>
                <p className="font-medium text-slate-800">
                  {purchase.approval_date
                    ? String(purchase.approval_date).slice(0, 10)
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">融資予定金額（円）</p>
                <p className="font-medium text-slate-800">
                  {purchase.loan_amount != null ? Number(purchase.loan_amount).toLocaleString("ja-JP") : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">金利（%）</p>
                <p className="font-medium text-slate-800">{purchase.interest_rate ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">融資期間（年）</p>
                <p className="font-medium text-slate-800">{purchase.loan_term ?? "—"}</p>
              </div>
              {purchase.bank?.ltv_percent != null && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">融資比率（LTV）</p>
                  <p className="font-medium text-slate-800">{purchase.bank.ltv_percent}%</p>
                </div>
              )}
            </div>
          )}

          {purchase.current_stage !== "SETTLEMENT" && (
            <>
              {banksLoading ? (
                <p className="text-sm text-slate-500">銀行一覧を読み込み中...</p>
              ) : banks.length === 0 ? (
                <div className="mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center">
                  <p className="text-sm font-medium text-slate-700">銀行が登録されていません</p>
                  <p className="mt-1 text-xs text-slate-500">まず銀行マスタを登録してください。</p>
                  <Button
                    type="button"
                    className="mt-4 rounded-xl bg-slate-900"
                    onClick={() => setBankModalOpen(true)}
                  >
                    ＋銀行を追加
                  </Button>
                </div>
              ) : null}

              {banks.length > 0 && (
                <div
                  className={cn(
                    "space-y-2",
                    purchase.current_stage !== "LOAN_APPROVAL" && "opacity-60"
                  )}
                >
                  <Label className="text-slate-800">銀行名</Label>
                  <BankSelectCombobox
                    banks={banks}
                    value={step3Form.bank_id}
                    onValueChange={(bid) => {
                      const b = banks.find((x) => x.id === bid);
                      if (b) applyBankSuggestion(b);
                      else setStep3Form((f) => ({ ...f, bank_id: bid }));
                    }}
                    onAddBank={() => setBankModalOpen(true)}
                    loading={banksLoading}
                    disabledSelect={saving || purchase.current_stage !== "LOAN_APPROVAL"}
                    disabledAdd={saving}
                  />
                </div>
              )}

              {step3Form.bank_id && banks.find((b) => b.id === step3Form.bank_id) && purchase.current_stage === "LOAN_APPROVAL" && (
                <p className="mt-3 text-xs text-slate-500">
                  選択した銀行の登録条件を融資欄に反映しました。必要に応じて手で上書きできます。
                </p>
              )}

              <div
                className={cn(
                  "mt-6 grid max-w-2xl gap-4 sm:grid-cols-2",
                  purchase.current_stage !== "LOAN_APPROVAL" && "pointer-events-none opacity-60"
                )}
              >
                <div className="sm:col-span-2">
                  <Label htmlFor="approval_date">承認予定日</Label>
                  <Input
                    id="approval_date"
                    type="date"
                    value={step3Form.approval_date}
                    onChange={(e) => setStep3Form((f) => ({ ...f, approval_date: e.target.value }))}
                    className="mt-1 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="loan_amount">融資予定金額（円）</Label>
                  <Input
                    id="loan_amount"
                    type="number"
                    inputMode="numeric"
                    value={step3Form.loan_amount}
                    onChange={(e) => setStep3Form((f) => ({ ...f, loan_amount: e.target.value }))}
                    placeholder="例: 40000000"
                    className="mt-1 rounded-xl"
                  />
                </div>
                <div>
                  <Label htmlFor="interest_rate">金利（%）</Label>
                  <Input
                    id="interest_rate"
                    type="number"
                    step="0.01"
                    value={step3Form.interest_rate}
                    onChange={(e) => setStep3Form((f) => ({ ...f, interest_rate: e.target.value }))}
                    placeholder="1.5"
                    className="mt-1 rounded-xl"
                  />
                </div>
                <div>
                  <Label htmlFor="loan_term">融資期間（年）</Label>
                  <Input
                    id="loan_term"
                    type="number"
                    value={step3Form.loan_term}
                    onChange={(e) => setStep3Form((f) => ({ ...f, loan_term: e.target.value }))}
                    placeholder="30"
                    className="mt-1 rounded-xl"
                  />
                </div>
              </div>

              {purchase.current_stage === "LOAN_APPROVAL" && (
                <Button
                  type="button"
                  onClick={handleStep3Approve}
                  disabled={saving || (!banks.length && !isDummy)}
                  className="mt-6 rounded-xl bg-slate-900 gap-2"
                >
                  {saving ? "処理中..." : "承認済"}
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <BankRegisterModal
        open={bankModalOpen}
        onOpenChange={setBankModalOpen}
        onCreated={handleBankCreated}
      />

      {/* Step 4: 決済・引渡 */}
      {purchase.current_stage === "SETTLEMENT" && (
        <Card className="rounded-2xl border-slate-200">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-2">決済・引渡書類</h2>
            <p className="text-sm text-slate-500 mb-4">VAS担当 → ユーザー確認</p>
            {step4Docs.length === 0 ? (
              <p className="text-slate-500 text-sm">書類は準備中です。</p>
            ) : (
              <ul className="space-y-3">
                {step4Docs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <span className="font-medium text-slate-900">
                        {DOC_TYPE_LABELS[doc.document_type] ?? doc.document_type}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          doc.status === "CONFIRMED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {DOC_STATUS_LABEL[doc.status] ?? doc.status}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg gap-1"
                        onClick={() => router.push(`/mypage/purchases/${id}/documents/${doc.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                        閲覧
                      </Button>
                      {doc.status !== "CONFIRMED" && (
                        <Button
                          size="sm"
                          className="rounded-lg bg-slate-900"
                          onClick={() => handleConfirmDoc(doc.id)}
                        >
                          確認済
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-sm text-slate-500 mt-4">
              すべての書類を確認済にすると取引完了となります。
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
