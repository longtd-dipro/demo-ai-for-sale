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
import type { BankListItem } from "@/lib/bank-types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (bank: BankListItem) => void;
};

export function BankQuickAddModal({ open, onOpenChange, onCreated }: Props) {
  const [bank_name, setBankName] = useState("");
  const [branch_name, setBranchName] = useState("");
  const [interest_rate, setInterestRate] = useState("");
  const [loan_term, setLoanTerm] = useState("");
  const [loan_amount, setLoanAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setBankName("");
    setBranchName("");
    setInterestRate("");
    setLoanTerm("");
    setLoanAmount("");
    setError(null);
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const submit = async () => {
    setError(null);
    if (!bank_name.trim() || !branch_name.trim()) {
      setError("銀行名と支店名は必須です。");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/banks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bank_name: bank_name.trim(),
          branch_name: branch_name.trim(),
          interest_rate: interest_rate === "" ? undefined : Number(interest_rate),
          loan_term: loan_term === "" ? undefined : Number(loan_term),
          loan_amount: loan_amount === "" ? undefined : Number(loan_amount),
        }),
      });
      const data = (await res.json()) as { error?: string } & Partial<BankListItem>;
      if (!res.ok) throw new Error(data.error || "登録に失敗しました");
      onCreated(data as BankListItem);
      reset();
      handleOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "登録に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>銀行を追加</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="qa-bank">銀行名 *</Label>
            <Input
              id="qa-bank"
              value={bank_name}
              onChange={(e) => setBankName(e.target.value)}
              className="rounded-xl"
              placeholder="例: 三井住友銀行"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qa-branch">支店名 *</Label>
            <Input
              id="qa-branch"
              value={branch_name}
              onChange={(e) => setBranchName(e.target.value)}
              className="rounded-xl"
              placeholder="例: 渋谷支店"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qa-rate">金利（%）</Label>
              <Input
                id="qa-rate"
                type="number"
                step="0.01"
                value={interest_rate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="rounded-xl"
                placeholder="1.45"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qa-term">融資期間（年）</Label>
              <Input
                id="qa-term"
                type="number"
                value={loan_term}
                onChange={(e) => setLoanTerm(e.target.value)}
                className="rounded-xl"
                placeholder="35"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qa-amt">融資可能額（円）</Label>
            <Input
              id="qa-amt"
              type="number"
              inputMode="numeric"
              value={loan_amount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="rounded-xl"
              placeholder="50000000"
            />
          </div>
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" className="rounded-xl" onClick={() => handleOpenChange(false)}>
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
