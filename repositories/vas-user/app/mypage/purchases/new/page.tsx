"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { DUMMY_PROPERTY_OPTIONS_FOR_PURCHASE } from "@/lib/dummy-property-options";

/** DOM id for scroll/focus on validation error (matches validate() keys) */
const ERROR_SCROLL_ORDER = [
  "applicationType",
  "applicantName",
  "applicantAddress",
  "companyName",
  "companyAddress",
  "applicationDate",
  "brokerName",
  "propertyId",
  "propertyName",
  "propertyAddress",
  "financeBankName",
  "financeBranchName",
  "depositAmount",
  "depositDueDate",
  "salePrice",
  "validUntil",
] as const;

const ERROR_FIELD_DOM_ID: Partial<Record<(typeof ERROR_SCROLL_ORDER)[number], string>> = {
  applicationType: "section-application-type",
};

function scrollToFirstErrorField(errors: Record<string, string>) {
  for (const key of ERROR_SCROLL_ORDER) {
    if (!errors[key]) continue;
    const domId = ERROR_FIELD_DOM_ID[key as keyof typeof ERROR_FIELD_DOM_ID] ?? key;
    const el = document.getElementById(domId);
    if (!el) continue;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const focusable =
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLButtonElement ||
      el instanceof HTMLSelectElement
        ? el
        : el.querySelector<HTMLElement>(
            "input:not([type=hidden]), textarea, button, [role=combobox]"
          );
    focusable?.focus({ preventScroll: true });
    break;
  }
}

type PropertyOption = {
  id: string;
  title: string;
  address?: string;
  price?: number;
};

type RawPropertyOption = {
  id?: string | number | null;
  property_id?: string | number | null;
  title?: string | null;
  name?: string | null;
  address?: string | null;
  price?: number | string | null;
};

type FormState = {
  applicationType: "VAS" | "OTHER" | "DIRECT";
  applicantCategory: "PERSONAL" | "CORPORATE";
  applicantName: string;
  applicantAddress: string;
  companyName: string;
  companyAddress: string;
  applicationDate: string;

  brokerName: string;

  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  landCategory: string;
  landArea: string;
  propertyKind: string;
  structure: string;

  contractDate: string;
  settlementDate: string;

  financeBankName: string;
  financeBranchName: string;
  loanClause: "有り" | "無し";

  depositAmount: string;
  depositDueDate: string;
  salePrice: string;

  landPrice: string;
  buildingPrice: string;

  loanAmount: string;
  loanAmountUndecided: boolean;
  loanRate: string;
  loanRateUndecided: boolean;
  loanTerm: string;
  loanTermUndecided: boolean;

  ownFunds: string;
  otherNotes: string;

  validUntil: string;
};

const DRAFT_KEY = "purchase_application_draft_v2";

const today = () => new Date().toISOString().slice(0, 10);

const plusOneMonth = (dateStr: string) => {
  const d = new Date(dateStr || today());
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
};

const defaultForm = (): FormState => {
  const now = today();
  return {
    applicationType: "VAS",
    applicantCategory: "PERSONAL",
    applicantName: "",
    applicantAddress: "",
    companyName: "",
    companyAddress: "",
    applicationDate: now,

    brokerName: "",

    propertyId: "",
    propertyName: "",
    propertyAddress: "",
    landCategory: "",
    landArea: "",
    propertyKind: "共同住宅",
    structure: "",

    contractDate: "",
    settlementDate: "",

    financeBankName: "",
    financeBranchName: "",
    loanClause: "有り",

    depositAmount: "",
    depositDueDate: "",
    salePrice: "",

    landPrice: "",
    buildingPrice: "",

    loanAmount: "",
    loanAmountUndecided: false,
    loanRate: "",
    loanRateUndecided: false,
    loanTerm: "",
    loanTermUndecided: false,

    ownFunds: "",
    otherNotes: "",

    validUntil: plusOneMonth(now),
  };
};

function digitsOnly(value: string) {
  return value.replace(/[^\d]/g, "");
}

function fmtCurrencyDigits(value: string) {
  if (!value) return "";
  const n = Number(digitsOnly(value));
  if (!Number.isFinite(n) || n <= 0) return "";
  return n.toLocaleString("ja-JP");
}

function parseCurrency(value: string) {
  const n = Number(digitsOnly(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function currencyText(value: string) {
  if (!value) return "未入力";
  return `¥${fmtCurrencyDigits(value)}`;
}

function normalizePropertyOptions(raw: unknown): PropertyOption[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item) => {
      const p = item as RawPropertyOption;
      const id = String(p.id ?? p.property_id ?? "").trim();
      if (!id) return null;
      const title = String(p.title ?? p.name ?? "").trim();
      const parsedPrice = Number(p.price);
      return {
        id,
        title: title || `物件 #${id.slice(0, 8)}`,
        address: p.address ?? undefined,
        price: Number.isFinite(parsedPrice) ? parsedPrice : undefined,
      } satisfies PropertyOption;
    })
    .filter((item): item is PropertyOption => item !== null);
}

/** デモ用物件を先頭に並べ、API結果と重複IDは先勝ち */
function mergePropertyLists(api: PropertyOption[]): PropertyOption[] {
  const dummy: PropertyOption[] = DUMMY_PROPERTY_OPTIONS_FOR_PURCHASE.map((p) => ({
    id: p.id,
    title: p.title,
    address: p.address,
    price: p.price,
  }));
  const seen = new Set<string>();
  const out: PropertyOption[] = [];
  for (const p of [...dummy, ...api]) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
  }
  return out;
}

function SectionTitle({ num, title, required }: { num: string; title: string; required?: boolean }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
        {num}
      </span>
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {required && (
        <Badge variant="destructive" className="h-5 px-1.5 text-[10px] font-semibold">
          必須
        </Badge>
      )}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
}

function CurrencyInput({
  id,
  label,
  value,
  required,
  onChange,
  error,
  placeholder,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </Label>
      <div
        className={cn(
          "flex items-center rounded-xl border bg-white px-3",
          error ? "border-red-400" : "border-slate-200",
          disabled ? "bg-slate-100" : ""
        )}
      >
        <span className="text-sm text-slate-500">¥</span>
        <Input
          id={id}
          value={fmtCurrencyDigits(value)}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => onChange(digitsOnly(e.target.value))}
          className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          inputMode="numeric"
        />
      </div>
      <FieldError message={error} />
    </div>
  );
}

export default function NewPurchasePage() {
  const router = useRouter();
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [loadingProps, setLoadingProps] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [deadlineTouched, setDeadlineTouched] = useState(false);
  const [form, setForm] = useState<FormState>(defaultForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const brokerSuggestions = ["株式会社VAS不動産", "ABCリアルティ", "みらい不動産", "青山プロパティ"];

  useEffect(() => {
    fetch("/api/properties")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setProperties(mergePropertyLists(normalizePropertyOptions(data))))
      .catch(() => setProperties(mergePropertyLists([])))
      .finally(() => setLoadingProps(false));
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<FormState>;
      const merged = { ...defaultForm(), ...parsed };
      setForm(merged);
    } catch {
      // ignore broken draft
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    }, 500);
    return () => clearTimeout(timer);
  }, [form]);

  useEffect(() => {
    if (!deadlineTouched) {
      setForm((prev) => ({ ...prev, validUntil: plusOneMonth(prev.applicationDate) }));
    }
  }, [form.applicationDate, deadlineTouched]);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === form.propertyId),
    [properties, form.propertyId]
  );

  const salePrice = parseCurrency(form.salePrice);
  const ownFunds = parseCurrency(form.ownFunds);
  const suggestedLoan = salePrice > 0 ? Math.max(0, salePrice - ownFunds) : 0;

  const sectionStatus = useMemo(() => {
    const s1 = !!form.applicationType;
    const s2 =
      form.applicantCategory === "PERSONAL"
        ? !!form.applicantName && !!form.applicantAddress
        : !!form.companyName && !!form.companyAddress;
    const s3 = !!form.brokerName;
    const s4 = !!form.propertyName && !!form.propertyAddress;
    const s5 =
      !!form.financeBankName &&
      !!form.financeBranchName &&
      !!form.depositAmount &&
      !!form.depositDueDate &&
      !!form.salePrice;
    return [s1, s2, s3, s4, s5];
  }, [form]);

  const stepItems = [
    "申込種別",
    "申込情報",
    "売主情報",
    "物件情報",
    "契約条件",
  ];

  const validate = (f: FormState) => {
    const next: Record<string, string> = {};
    if (!f.applicationType) next.applicationType = "申込種別を選択してください";

    if (f.applicantCategory === "PERSONAL") {
      if (!f.applicantName.trim()) next.applicantName = "申込者氏名は必須です";
      if (!f.applicantAddress.trim()) next.applicantAddress = "申込者住所は必須です";
    } else {
      if (!f.companyName.trim()) next.companyName = "会社名は必須です";
      if (!f.companyAddress.trim()) next.companyAddress = "会社住所は必須です";
    }

    if (!f.applicationDate) next.applicationDate = "申込日は必須です";
    if (!f.brokerName.trim()) next.brokerName = "不動産業者名は必須です";

    if (!f.propertyId) next.propertyId = "連携物件を選択してください";
    if (!f.propertyName.trim()) next.propertyName = "物件名は必須です";
    if (!f.propertyAddress.trim()) next.propertyAddress = "所在地住所は必須です";

    if (!f.financeBankName.trim()) next.financeBankName = "利用予定金融機関名は必須です";
    if (!f.financeBranchName.trim()) next.financeBranchName = "支店名は必須です";

    if (!digitsOnly(f.depositAmount)) next.depositAmount = "手付金は必須です";
    if (!f.depositDueDate) next.depositDueDate = "手付金入金予定日は必須です";
    if (!digitsOnly(f.salePrice)) next.salePrice = "売買代金は必須です";

    if (!f.validUntil) next.validUntil = "有効期限は必須です";

    return next;
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key as string];
      return copy;
    });
  };

  const saveDraft = async () => {
    setSavingDraft(true);
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    await new Promise((r) => setTimeout(r, 250));
    setSavingDraft(false);
    toast({
      title: "下書きを保存しました",
      description: "この端末のブラウザに保存されています。",
    });
  };

  const submit = async () => {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast({
        variant: "destructive",
        title: "入力エラー",
        description: "必須項目を確認してください。未入力の箇所にスクロールしました。",
      });
      requestAnimationFrame(() => {
        setTimeout(() => scrollToFirstErrorField(nextErrors), 0);
      });
      return;
    }

    setSubmitting(true);
    const abort = new AbortController();
    const abortTimer = setTimeout(() => abort.abort(), 60_000);
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({
          property_id: form.propertyId,
          offer_price: salePrice || undefined,
          deposit_amount: parseCurrency(form.depositAmount) || undefined,
          desired_handover_date: form.settlementDate || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error || "Failed");
      }

      const purchase = await res.json();
      localStorage.removeItem(DRAFT_KEY);
      toast({
        title: "提出しました",
        description: "買付一覧へ移動します。",
      });
      router.push(`/mypage/purchases/${purchase.id}`);
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.name === "AbortError"
            ? "通信がタイムアウトしました。もう一度お試しください。"
            : e.message
          : "提出に失敗しました";
      toast({
        variant: "destructive",
        title: "提出に失敗しました",
        description: `${msg}。下書きは保持されています。`,
      });
    } finally {
      clearTimeout(abortTimer);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28 lg:pb-24">
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => router.push("/mypage/purchases")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="truncate text-lg font-bold text-slate-900">新規買付申込</h1>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-slate-500">必須項目を先に入力すると提出まで最短で進めます</p>
          </div>
          <div className="relative z-10 flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-xl sm:w-auto"
              onClick={saveDraft}
              disabled={savingDraft || submitting}
            >
              <Save className="mr-1 h-4 w-4" />
              {savingDraft ? "保存中..." : "保存（下書き）"}
            </Button>
            <Button
              type="button"
              className="w-full rounded-xl bg-slate-900 sm:w-auto"
              onClick={() => void submit()}
              disabled={submitting}
            >
              <Send className="mr-1 h-4 w-4" />
              {submitting ? "提出中..." : "提出"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <Card className="rounded-2xl border-slate-200">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                {stepItems.map((step, idx) => (
                  <div key={step} className="flex items-center gap-2 text-sm">
                    {sectionStatus[idx] ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-300" />
                    )}
                    <span className={cn(sectionStatus[idx] ? "text-slate-900" : "text-slate-500")}>{step}</span>
                    {idx < stepItems.length - 1 && <span className="mx-1 text-slate-300">/</span>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card id="section-application-type" className="rounded-2xl border-slate-200">
            <CardContent className="p-5">
              <SectionTitle num="1" title="申込種別" required />
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { v: "VAS", l: "VAS仲介" },
                  { v: "OTHER", l: "他社仲介" },
                  { v: "DIRECT", l: "売主（直接）" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setField("applicationType", opt.v as FormState["applicationType"])}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left text-sm transition",
                      form.applicationType === opt.v ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                  >
                    {opt.l}
                  </button>
                ))}
              </div>
              <FieldError message={errors.applicationType} />
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardContent className="p-5">
              <SectionTitle num="2" title="申込情報" required />

              <div className="mb-4 flex gap-2">
                <Button
                  type="button"
                  variant={form.applicantCategory === "PERSONAL" ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => setField("applicantCategory", "PERSONAL")}
                >
                  個人
                </Button>
                <Button
                  type="button"
                  variant={form.applicantCategory === "CORPORATE" ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => setField("applicantCategory", "CORPORATE")}
                >
                  法人
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {form.applicantCategory === "PERSONAL" ? (
                  <>
                    <div>
                      <Label htmlFor="applicantName">申込者氏名 *</Label>
                      <Input id="applicantName" value={form.applicantName} onChange={(e) => setField("applicantName", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.applicantName && "border-red-400")} />
                      <FieldError message={errors.applicantName} />
                    </div>
                    <div>
                      <Label htmlFor="applicantAddress">申込者住所 *</Label>
                      <Input id="applicantAddress" value={form.applicantAddress} onChange={(e) => setField("applicantAddress", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.applicantAddress && "border-red-400")} />
                      <FieldError message={errors.applicantAddress} />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="companyName">会社名 *</Label>
                      <Input id="companyName" value={form.companyName} onChange={(e) => setField("companyName", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.companyName && "border-red-400")} />
                      <FieldError message={errors.companyName} />
                    </div>
                    <div>
                      <Label htmlFor="companyAddress">会社住所 *</Label>
                      <Input id="companyAddress" value={form.companyAddress} onChange={(e) => setField("companyAddress", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.companyAddress && "border-red-400")} />
                      <FieldError message={errors.companyAddress} />
                    </div>
                  </>
                )}
                <div>
                  <Label htmlFor="applicationDate">申込日 *</Label>
                  <Input id="applicationDate" type="date" value={form.applicationDate} onChange={(e) => setField("applicationDate", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.applicationDate && "border-red-400")} />
                  <FieldError message={errors.applicationDate} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardContent className="p-5">
              <SectionTitle num="3" title="売主情報" required />
              <div>
                <Label htmlFor="brokerName">不動産業者名 *</Label>
                <Input
                  id="brokerName"
                  list="broker-suggest"
                  value={form.brokerName}
                  onChange={(e) => setField("brokerName", e.target.value)}
                  placeholder={form.applicationType === "DIRECT" ? "売主名を入力" : "業者名を入力"}
                  className={cn("mt-1.5 rounded-xl", errors.brokerName && "border-red-400")}
                />
                <datalist id="broker-suggest">
                  {brokerSuggestions.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
                <FieldError message={errors.brokerName} />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardContent className="p-5">
              <SectionTitle num="4" title="物件情報" required />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label>連携物件（一覧反映用） *</Label>
                  <Select
                    value={form.propertyId}
                    onValueChange={(v) => {
                      setField("propertyId", v);
                      const p = properties.find((x) => x.id === v);
                      if (p) {
                        setField("propertyName", p.title || "");
                        setField("propertyAddress", p.address || "");
                        if (p.price) setField("salePrice", String(p.price));
                      }
                    }}
                  >
                    <SelectTrigger id="propertyId" className={cn("mt-1.5 w-full rounded-xl", errors.propertyId && "border-red-400")}>
                      <SelectValue placeholder={loadingProps ? "読込中..." : "物件を選択"} />
                    </SelectTrigger>
                    <SelectContent>
                      {properties.length === 0 ? (
                        <SelectItem value="_empty" disabled>
                          {loadingProps ? "読込中..." : "物件データがありません"}
                        </SelectItem>
                      ) : (
                        properties.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.title}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.propertyId} />
                </div>

                <div>
                  <Label htmlFor="propertyName">物件名 *</Label>
                  <Input id="propertyName" value={form.propertyName} onChange={(e) => setField("propertyName", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.propertyName && "border-red-400")} />
                  <FieldError message={errors.propertyName} />
                </div>
                <div>
                  <Label htmlFor="propertyAddress">所在地住所 *</Label>
                  <Input id="propertyAddress" value={form.propertyAddress} onChange={(e) => setField("propertyAddress", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.propertyAddress && "border-red-400")} />
                  <FieldError message={errors.propertyAddress} />
                </div>
                <div>
                  <Label htmlFor="landCategory">地目</Label>
                  <Input id="landCategory" value={form.landCategory} onChange={(e) => setField("landCategory", e.target.value)} className="mt-1.5 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="landArea">土地面積（㎡）</Label>
                  <Input id="landArea" inputMode="decimal" value={form.landArea} onChange={(e) => setField("landArea", e.target.value)} className="mt-1.5 rounded-xl" />
                </div>
                <div>
                  <Label>種類</Label>
                  <Select value={form.propertyKind} onValueChange={(v) => setField("propertyKind", v)}>
                    <SelectTrigger className="mt-1.5 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="共同住宅">共同住宅</SelectItem>
                      <SelectItem value="戸建て">戸建て</SelectItem>
                      <SelectItem value="区分マンション">区分マンション</SelectItem>
                      <SelectItem value="土地">土地</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="structure">構造</Label>
                  <Input id="structure" value={form.structure} onChange={(e) => setField("structure", e.target.value)} className="mt-1.5 rounded-xl" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-0">
              <SectionTitle num="5" title="契約条件" required />
            </CardHeader>
            <CardContent className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contractDate">契約予定日（未定可）</Label>
                  <Input id="contractDate" type="date" value={form.contractDate} onChange={(e) => setField("contractDate", e.target.value)} className="mt-1.5 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="settlementDate">決済予定日（未定可）</Label>
                  <Input id="settlementDate" type="date" value={form.settlementDate} onChange={(e) => setField("settlementDate", e.target.value)} className="mt-1.5 rounded-xl" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="financeBankName">利用予定金融機関名 *</Label>
                  <Input id="financeBankName" value={form.financeBankName} onChange={(e) => setField("financeBankName", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.financeBankName && "border-red-400")} />
                  <FieldError message={errors.financeBankName} />
                </div>
                <div>
                  <Label htmlFor="financeBranchName">支店名 *</Label>
                  <Input id="financeBranchName" value={form.financeBranchName} onChange={(e) => setField("financeBranchName", e.target.value)} className={cn("mt-1.5 rounded-xl", errors.financeBranchName && "border-red-400")} />
                  <FieldError message={errors.financeBranchName} />
                </div>
                <div>
                  <Label>ローン特約</Label>
                  <Select value={form.loanClause} onValueChange={(v) => setField("loanClause", v as "有り" | "無し")}>
                    <SelectTrigger className="mt-1.5 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="有り">有り</SelectItem>
                      <SelectItem value="無し">無し</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
                <p className="mb-3 text-sm font-bold text-blue-900">重要金額入力（必須）</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <CurrencyInput id="depositAmount" label="手付金" required value={form.depositAmount} onChange={(v) => setField("depositAmount", v)} error={errors.depositAmount} placeholder="5,000,000" />
                  <div className="space-y-1.5">
                    <Label htmlFor="depositDueDate">手付金入金予定日 *</Label>
                    <Input id="depositDueDate" type="date" value={form.depositDueDate} onChange={(e) => setField("depositDueDate", e.target.value)} className={cn("rounded-xl", errors.depositDueDate && "border-red-400")} />
                    <FieldError message={errors.depositDueDate} />
                  </div>
                  <CurrencyInput id="salePrice" label="売買代金" required value={form.salePrice} onChange={(v) => setField("salePrice", v)} error={errors.salePrice} placeholder="85,000,000" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <CurrencyInput id="landPrice" label="土地代金（任意）" value={form.landPrice} onChange={(v) => setField("landPrice", v)} />
                <CurrencyInput id="buildingPrice" label="建物代金（任意）" value={form.buildingPrice} onChange={(v) => setField("buildingPrice", v)} />
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-900">融資情報（任意）</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <Label htmlFor="loanAmount">融資予定金額</Label>
                      <label className="flex items-center gap-1 text-xs text-slate-500">
                        <input type="checkbox" checked={form.loanAmountUndecided} onChange={(e) => setField("loanAmountUndecided", e.target.checked)} /> 未定
                      </label>
                    </div>
                    <CurrencyInput id="loanAmount" label="" value={form.loanAmount} onChange={(v) => setField("loanAmount", v)} disabled={form.loanAmountUndecided} />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <Label htmlFor="loanRate">金利（%）</Label>
                      <label className="flex items-center gap-1 text-xs text-slate-500">
                        <input type="checkbox" checked={form.loanRateUndecided} onChange={(e) => setField("loanRateUndecided", e.target.checked)} /> 未定
                      </label>
                    </div>
                    <Input id="loanRate" inputMode="decimal" value={form.loanRate} disabled={form.loanRateUndecided} onChange={(e) => setField("loanRate", e.target.value)} className="rounded-xl" placeholder="1.25" />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <Label htmlFor="loanTerm">期間（年）</Label>
                      <label className="flex items-center gap-1 text-xs text-slate-500">
                        <input type="checkbox" checked={form.loanTermUndecided} onChange={(e) => setField("loanTermUndecided", e.target.checked)} /> 未定
                      </label>
                    </div>
                    <Input id="loanTerm" inputMode="numeric" value={form.loanTerm} disabled={form.loanTermUndecided} onChange={(e) => setField("loanTerm", e.target.value)} className="rounded-xl" placeholder="35" />
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <p>
                    自動提案: 売買代金 - 自己資金 = <span className="font-bold">¥{suggestedLoan.toLocaleString("ja-JP")}</span>
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-2 rounded-lg"
                    onClick={() => setField("loanAmount", String(suggestedLoan))}
                    disabled={suggestedLoan <= 0 || form.loanAmountUndecided}
                  >
                    融資予定金額に反映
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <CurrencyInput id="ownFunds" label="自己資金（任意）" value={form.ownFunds} onChange={(v) => setField("ownFunds", v)} />
                <div className="space-y-1.5">
                  <Label htmlFor="validUntil">有効期限 *</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={form.validUntil}
                    onChange={(e) => {
                      setDeadlineTouched(true);
                      setField("validUntil", e.target.value);
                    }}
                    className={cn("rounded-xl", errors.validUntil && "border-red-400")}
                  />
                  <p className="text-xs text-slate-500">デフォルト: 申込日 + 1ヶ月</p>
                  <FieldError message={errors.validUntil} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="otherNotes">その他</Label>
                <Textarea id="otherNotes" value={form.otherNotes} onChange={(e) => setField("otherNotes", e.target.value)} className="rounded-xl bg-white" placeholder="特記事項、条件メモなど" />
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="text-base">リアルタイムサマリー</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">売買代金</p>
                <p className="text-lg font-bold text-slate-900">{currencyText(form.salePrice)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">手付金</p>
                <p className="text-lg font-bold text-slate-900">{currencyText(form.depositAmount)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">利回り（物件連携）</p>
                <p className="text-lg font-bold text-slate-900">
                  {selectedProperty?.price && salePrice > 0
                    ? `${Math.max(0, ((salePrice - parseCurrency(form.depositAmount)) / salePrice) * 100).toFixed(1)}%`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-600">
                下書きは自動保存されます。画面を閉じても再開できます。
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* 長いフォーム用：下部でも常に操作可能（ヘッダーが隠れる・被さる端末向け） */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgba(15,23,42,0.08)] backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="mx-auto flex max-w-7xl gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 flex-1 rounded-xl"
            onClick={saveDraft}
            disabled={savingDraft || submitting}
          >
            <Save className="mr-1 h-4 w-4 shrink-0" />
            {savingDraft ? "保存中..." : "下書き"}
          </Button>
          <Button
            type="button"
            className="min-h-11 min-w-[44px] flex-[1.2] rounded-xl bg-slate-900"
            onClick={() => void submit()}
            disabled={submitting}
          >
            <Send className="mr-1 h-4 w-4 shrink-0" />
            {submitting ? "提出中..." : "提出"}
          </Button>
        </div>
      </div>
    </div>
  );
}
