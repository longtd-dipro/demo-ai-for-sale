"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BankListItem, CreateBankBody } from "@/lib/bank-types";
import {
  LOAN_PRODUCT_TYPES,
  REVIEW_DIFFICULTIES,
  REVIEW_SPEEDS,
} from "@/lib/bank-types";

const emptyForm = (): CreateBankBody => ({
  bank_name: "",
  branch_name: "",
  contact_person: "",
  contact_info: "",
  loan_product_type: "",
  loan_amount: undefined,
  interest_rate: undefined,
  loan_term: undefined,
  ltv_percent: undefined,
  review_speed: "",
  review_difficulty: "",
  memo: "",
});

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (bank: BankListItem) => void;
};

export function BankRegisterModal({ open, onOpenChange, onCreated }: Props) {
  const [form, setForm] = useState<CreateBankBody>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = (next: boolean) => {
    if (!next) {
      setForm(emptyForm());
      setError(null);
    }
    onOpenChange(next);
  };

  const submit = async () => {
    setError(null);
    if (!form.bank_name?.trim() || !form.branch_name?.trim()) {
      setError("銀行名と支店名は必須です。");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/banks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bank_name: form.bank_name.trim(),
          branch_name: form.branch_name.trim(),
          contact_person: form.contact_person?.trim() || undefined,
          contact_info: form.contact_info?.trim() || undefined,
          loan_product_type: form.loan_product_type || undefined,
          loan_amount: form.loan_amount === "" || form.loan_amount == null ? undefined : Number(form.loan_amount),
          interest_rate: form.interest_rate === "" || form.interest_rate == null ? undefined : Number(form.interest_rate),
          loan_term: form.loan_term === "" || form.loan_term == null ? undefined : Number(form.loan_term),
          ltv_percent: form.ltv_percent === "" || form.ltv_percent == null ? undefined : Number(form.ltv_percent),
          review_speed: form.review_speed || undefined,
          review_difficulty: form.review_difficulty || undefined,
          memo: form.memo?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "登録に失敗しました");
      }
      onCreated(data as BankListItem);
      setForm(emptyForm());
      handleClose(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "登録に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[min(90vh,800px)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>銀行登録</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">基本情報</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="br-bank">銀行名 *</Label>
                <Input
                  id="br-bank"
                  value={form.bank_name}
                  onChange={(e) => setForm((f) => ({ ...f, bank_name: e.target.value }))}
                  className="rounded-xl"
                  placeholder="例: 三井住友銀行"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="br-branch">支店名 *</Label>
                <Input
                  id="br-branch"
                  value={form.branch_name}
                  onChange={(e) => setForm((f) => ({ ...f, branch_name: e.target.value }))}
                  className="rounded-xl"
                  placeholder="例: 渋谷支店"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-person">担当者名</Label>
                <Input
                  id="br-person"
                  value={form.contact_person ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, contact_person: e.target.value }))}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-contact">連絡先（電話 or メール）</Label>
                <Input
                  id="br-contact"
                  value={form.contact_info ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, contact_info: e.target.value }))}
                  className="rounded-xl"
                  placeholder="03-xxxx-xxxx / mail@..."
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">融資条件（目安）</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-1.5">
                <Label>融資種別</Label>
                <Select
                  value={form.loan_product_type || "__none__"}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, loan_product_type: v === "__none__" ? "" : v }))
                  }
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">指定なし</SelectItem>
                    {LOAN_PRODUCT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-loan-amt">融資可能金額（目安・円）</Label>
                <Input
                  id="br-loan-amt"
                  type="number"
                  inputMode="numeric"
                  value={form.loan_amount === undefined || form.loan_amount === null ? "" : form.loan_amount}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      loan_amount: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  className="rounded-xl"
                  placeholder="40000000"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-rate">金利（%）</Label>
                <Input
                  id="br-rate"
                  type="number"
                  step="0.01"
                  value={form.interest_rate === undefined || form.interest_rate === null ? "" : form.interest_rate}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      interest_rate: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  className="rounded-xl"
                  placeholder="1.45"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-term">融資期間（年）</Label>
                <Input
                  id="br-term"
                  type="number"
                  value={form.loan_term === undefined || form.loan_term === null ? "" : form.loan_term}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      loan_term: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  className="rounded-xl"
                  placeholder="35"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="br-ltv">融資比率（LTV %）</Label>
                <Input
                  id="br-ltv"
                  type="number"
                  step="0.1"
                  value={form.ltv_percent === undefined || form.ltv_percent === null ? "" : form.ltv_percent}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      ltv_percent: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  className="rounded-xl"
                  placeholder="80 / 90"
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">審査</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>審査スピード</Label>
                <Select
                  value={form.review_speed || "__none__"}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, review_speed: v === "__none__" ? "" : v }))
                  }
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">指定なし</SelectItem>
                    {REVIEW_SPEEDS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>審査難易度</Label>
                <Select
                  value={form.review_difficulty || "__none__"}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, review_difficulty: v === "__none__" ? "" : v }))
                  }
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="選択" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">指定なし</SelectItem>
                    {REVIEW_DIFFICULTIES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <section className="space-y-1.5">
            <Label htmlFor="br-memo">メモ</Label>
            <Textarea
              id="br-memo"
              value={form.memo ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
              className="rounded-xl min-h-[88px]"
              placeholder="例: 法人OK / フルローン可能 / 木造NG"
            />
          </section>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" className="rounded-xl" onClick={() => handleClose(false)}>
            キャンセル
          </Button>
          <Button type="button" className="rounded-xl bg-slate-900" disabled={saving} onClick={() => void submit()}>
            {saving ? "保存中..." : "保存"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
