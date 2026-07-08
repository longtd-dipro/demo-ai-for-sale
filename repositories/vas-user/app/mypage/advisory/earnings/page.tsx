"use client";

import React, { useMemo, useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Wallet,
  CalendarRange,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Banknote,
  ClipboardList,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CURRENT_USER } from "@/lib/coaching-booking-data";
import {
  getAdvisoryEarningSessions,
  sumTotalEarnings,
  sumThisMonthEarnings,
  sumUnpaidSessionRewards,
  countCompletedSessions,
  availableWithdrawalAmount,
  getWithdrawalRequests,
  ADVISORY_BANK_ACCOUNTS,
  type AdvisoryDisplayStatus,
  type WithdrawalRequest,
} from "@/lib/advisory-earnings-data";

function formatYen(n: number) {
  return `¥${n.toLocaleString("ja-JP")}`;
}

function formatSessionDate(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const STATUS_OPTIONS: (AdvisoryDisplayStatus | "all")[] = [
  "all",
  "完了",
  "予約済み",
  "未実施",
  "キャンセル",
];

const PAY_FILTER_OPTIONS = ["all", "未払い", "支払済", "—"] as const;

export default function AdvisoryEarningsPage() {
  const router = useRouter();
  const advisorId = CURRENT_USER.advisorId || "tanaka";

  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawalRequest[]>(() =>
    getWithdrawalRequests(advisorId)
  );

  const allSessions = useMemo(
    () => getAdvisoryEarningSessions(advisorId),
    [advisorId]
  );

  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_OPTIONS)[number]>("all");
  const [payFilter, setPayFilter] = useState<(typeof PAY_FILTER_OPTIONS)[number]>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankSelect, setBankSelect] = useState<string>(ADVISORY_BANK_ACCOUNTS[0]?.id ?? "");
  const [bankFreeform, setBankFreeform] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filteredSessions = useMemo(() => {
    let list = [...allSessions];
    if (statusFilter !== "all") {
      list = list.filter((s) => s.displayStatus === statusFilter);
    }
    if (payFilter !== "all") {
      list = list.filter((s) => {
        if (payFilter === "—") return s.paymentStatus == null;
        return s.paymentStatus === payFilter;
      });
    }
    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      list = list.filter((s) => (s.scheduledAt ? new Date(s.scheduledAt).getTime() >= from : false));
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      const toT = to.getTime();
      list = list.filter((s) => (s.scheduledAt ? new Date(s.scheduledAt).getTime() <= toT : false));
    }
    list.sort((a, b) => b.sortTime - a.sortTime);
    return list;
  }, [allSessions, statusFilter, payFilter, dateFrom, dateTo]);

  const summary = useMemo(() => {
    const totalEarnings = sumTotalEarnings(allSessions);
    const thisMonth = sumThisMonthEarnings(allSessions);
    const unpaidGross = sumUnpaidSessionRewards(allSessions);
    const completed = countCompletedSessions(allSessions);
    const available = availableWithdrawalAmount(advisorId, allSessions);
    return {
      totalEarnings,
      thisMonth,
      unpaidGross,
      completed,
      available,
    };
  }, [allSessions, advisorId, withdrawRequests]);

  const downloadCsv = useCallback(() => {
    const rows = [...allSessions].sort((a, b) => b.sortTime - a.sortTime);
    const header = ["日付", "会員名", "回数", "報酬", "支払ステータス"];
    const lines = [
      header.join(","),
      ...rows.map((s) => {
        const date = s.scheduledAt
          ? new Date(s.scheduledAt).toISOString().slice(0, 16).replace("T", " ")
          : "";
        const pay =
          s.paymentStatus == null ? "—" : s.paymentStatus === "未払い" ? "未払い" : "支払済";
        const cells = [
          `"${date}"`,
          `"${s.memberName.replace(/"/g, '""')}"`,
          `"${s.sessionLabel}"`,
          String(s.rewardYen),
          `"${pay}"`,
        ];
        return cells.join(",");
      }),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `advisory-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("CSVをダウンロードしました");
  }, [allSessions]);

  const submitWithdrawal = async () => {
    const amount = Number(String(withdrawAmount).replace(/,/g, ""));
    const max = summary.available;
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("出金申請額を入力してください");
      return;
    }
    if (amount > max) {
      toast.error("出金可能金額を超えています");
      return;
    }
    const acc =
      bankSelect === "other"
        ? bankFreeform.trim()
        : ADVISORY_BANK_ACCOUNTS.find((a) => a.id === bankSelect)?.label ?? "";
    if (!acc) {
      toast.error("振込先口座を入力してください");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/advisory/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          advisorId,
          amount,
          bankAccountLabel: acc,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error || "送信に失敗しました");
      setWithdrawRequests(getWithdrawalRequests(advisorId));
      toast.success("出金申請を受け付けました");
      setWithdrawOpen(false);
      setWithdrawAmount("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "送信に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!CURRENT_USER.isAdvisory) {
      router.replace("/mypage/ivp");
    }
  }, [router]);

  if (!CURRENT_USER.isAdvisory) {
    return null;
  }

  const availableReadonly = summary.available;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/mypage/advisory"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              アドバイザーダッシュボード
            </Link>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              セッション履歴 & 収益管理
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              IVP会員向けコーチングの実績・報酬・出金をまとめて確認できます
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2" onClick={downloadCsv}>
              <Download className="h-4 w-4" />
              CSVダウンロード
            </Button>
            <Button className="gap-2 bg-emerald-700 hover:bg-emerald-800" onClick={() => setWithdrawOpen(true)}>
              <Wallet className="h-4 w-4" />
              出金申請
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-5 flex items-start gap-3">
              <div className="rounded-xl bg-slate-100 p-2.5">
                <Banknote className="h-5 w-5 text-slate-700" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">合計収益</p>
                <p className="text-xl font-bold tabular-nums">{formatYen(summary.totalEarnings)}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-5 flex items-start gap-3">
              <div className="rounded-xl bg-emerald-100 p-2.5">
                <CalendarRange className="h-5 w-5 text-emerald-800" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">今月の収益</p>
                <p className="text-xl font-bold tabular-nums text-emerald-800">
                  {formatYen(summary.thisMonth)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-amber-100 border-2 shadow-sm bg-amber-50/40">
            <CardContent className="p-5 flex items-start gap-3">
              <div className="rounded-xl bg-amber-100 p-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <p className="text-xs font-medium text-amber-900/80">未払い金額</p>
                <p className="text-xl font-bold tabular-nums text-amber-900">
                  {formatYen(summary.unpaidGross)}
                </p>
                <p className="text-[10px] text-amber-800/70 mt-0.5">
                  出金可能: {formatYen(availableReadonly)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-5 flex items-start gap-3">
              <div className="rounded-xl bg-blue-100 p-2.5">
                <ClipboardList className="h-5 w-5 text-blue-800" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">完了セッション数</p>
                <p className="text-xl font-bold tabular-nums">{summary.completed}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 md:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-4">
              <Filter className="h-4 w-4" />
              絞り込み
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">ステータス</Label>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v as (typeof STATUS_OPTIONS)[number])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="すべて" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">すべて</SelectItem>
                    <SelectItem value="完了">完了</SelectItem>
                    <SelectItem value="予約済み">予約済み</SelectItem>
                    <SelectItem value="未実施">未実施</SelectItem>
                    <SelectItem value="キャンセル">キャンセル</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">支払ステータス</Label>
                <Select
                  value={payFilter}
                  onValueChange={(v) => setPayFilter(v as (typeof PAY_FILTER_OPTIONS)[number])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">すべて</SelectItem>
                    <SelectItem value="未払い">未払い</SelectItem>
                    <SelectItem value="支払済">支払済</SelectItem>
                    <SelectItem value="—">対象外（未完了）</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">開始日</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">終了日</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>会員名</TableHead>
                  <TableHead>カテゴリ</TableHead>
                  <TableHead>回数</TableHead>
                  <TableHead>実施日時</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead className="text-right">コーチング報酬</TableHead>
                  <TableHead>支払ステータス</TableHead>
                  <TableHead className="w-[100px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-12">
                      該当するセッションがありません
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSessions.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.memberName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.category}</TableCell>
                      <TableCell>{s.sessionLabel}</TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {formatSessionDate(s.scheduledAt)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">
                          {s.displayStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {formatYen(s.rewardYen)}
                      </TableCell>
                      <TableCell>
                        {s.paymentStatus == null ? (
                          <span className="text-muted-foreground text-sm">—</span>
                        ) : s.paymentStatus === "未払い" ? (
                          <Badge className="bg-amber-100 text-amber-900 border border-amber-300 gap-1 font-normal">
                            <AlertTriangle className="h-3 w-3" />
                            未払い
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 gap-1 font-normal">
                            <CheckCircle2 className="h-3 w-3" />
                            支払済
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="text-emerald-700" asChild>
                          <Link href={`/mypage/advisory/sessions?booking=${s.id}`}>詳細</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {withdrawRequests.length > 0 && (
          <Card>
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold mb-3">出金申請履歴</h3>
              <ul className="space-y-2 text-sm">
                {withdrawRequests.map((w) => (
                  <li
                    key={w.id}
                    className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2 last:border-0"
                  >
                    <span className="text-muted-foreground">
                      {new Date(w.createdAt).toLocaleString("ja-JP")}
                    </span>
                    <span className="font-medium tabular-nums">{formatYen(w.amount)}</span>
                    <Badge variant="outline">{w.status}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>出金申請</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs text-muted-foreground">出金可能金額</Label>
              <p className="text-lg font-bold tabular-nums">{formatYen(availableReadonly)}</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wd-amt">出金申請額</Label>
              <Input
                id="wd-amt"
                type="number"
                inputMode="numeric"
                min={1}
                max={availableReadonly}
                placeholder="例: 10000"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>振込先口座</Label>
              <Select value={bankSelect} onValueChange={setBankSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="選択" />
                </SelectTrigger>
                <SelectContent>
                  {ADVISORY_BANK_ACCOUNTS.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="other">その他（手入力）</SelectItem>
                </SelectContent>
              </Select>
              {bankSelect === "other" && (
                <Input
                  className="mt-2"
                  placeholder="銀行名・支店・口座番号など"
                  value={bankFreeform}
                  onChange={(e) => setBankFreeform(e.target.value)}
                />
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setWithdrawOpen(false)}>
              キャンセル
            </Button>
            <Button
              type="button"
              className="bg-emerald-700 hover:bg-emerald-800"
              disabled={submitting}
              onClick={() => void submitWithdrawal()}
            >
              {submitting ? "送信中..." : "送信"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
