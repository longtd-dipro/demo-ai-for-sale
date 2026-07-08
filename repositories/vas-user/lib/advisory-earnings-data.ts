/**
 * Advisory earnings & session history — derived from coaching bookings + payment flags.
 * Demo: in-memory withdrawal requests (replace with API).
 */

import { getBookingsByAdvisor, type BookingRecord } from "@/lib/coaching-booking-data";

export type AdvisoryDisplayStatus = "完了" | "予約済み" | "未実施" | "キャンセル";

export type AdvisoryPaymentStatus = "未払い" | "支払済";

export type AdvisoryEarningSession = {
  id: number;
  memberName: string;
  category: string;
  sessionNumber: number;
  sessionLabel: string;
  scheduledAt: string | null;
  displayStatus: AdvisoryDisplayStatus;
  rewardYen: number;
  paymentStatus: AdvisoryPaymentStatus | null;
  sortTime: number;
};

export type WithdrawalRequest = {
  id: string;
  advisorId: string;
  amount: number;
  bankAccountLabel: string;
  status: "申請中" | "処理済";
  createdAt: string;
};

const PAYMENT_BY_BOOKING_ID: Record<number, AdvisoryPaymentStatus> = {
  7: "未払い",
  11: "支払済",
  16: "未払い",
};

let withdrawalRequests: WithdrawalRequest[] = [];

export const ADVISORY_BANK_ACCOUNTS: { id: string; label: string }[] = [
  { id: "acc-1", label: "みずほ銀行 東京支店（普通）****1234" },
  { id: "acc-2", label: "三菱UFJ銀行 渋谷支店（普通）****5678" },
];

function bookingToDisplayStatus(b: BookingRecord): AdvisoryDisplayStatus {
  if (b.status === "日程未確定") return "未実施";
  if (b.status === "完了") return "完了";
  if (b.status === "予約済み") return "予約済み";
  if (b.status === "キャンセル") return "キャンセル";
  return "予約済み";
}

function paymentForBooking(b: BookingRecord): AdvisoryPaymentStatus | null {
  if (b.status !== "完了") return null;
  return PAYMENT_BY_BOOKING_ID[b.id] ?? "未払い";
}

function sortKeyTime(b: BookingRecord): number {
  const t = b.scheduled_at ?? b.updated_at ?? b.created_at;
  return new Date(t).getTime();
}

/** Build earning rows for advisor (1 booking = 1 row). */
export function getAdvisoryEarningSessions(advisorId: string): AdvisoryEarningSession[] {
  const list = getBookingsByAdvisor(advisorId);
  return list.map((b) => {
    const reward = b.price ?? 0;
    const pay = paymentForBooking(b);
    return {
      id: b.id,
      memberName: b.client_name,
      category: b.category,
      sessionNumber: b.session_number,
      sessionLabel: `第${b.session_number}回`,
      scheduledAt: b.scheduled_at,
      displayStatus: bookingToDisplayStatus(b),
      rewardYen: reward,
      paymentStatus: pay,
      sortTime: sortKeyTime(b),
    };
  });
}

/** 合計収益: 完了 かつ 支払い状態が 未払い or 支払済 */
export function sumTotalEarnings(sessions: AdvisoryEarningSession[]): number {
  return sessions
    .filter((s) => s.displayStatus === "完了" && s.paymentStatus != null)
    .reduce((a, s) => a + s.rewardYen, 0);
}

/** 今月（ローカル日付基準）の収益 */
export function sumThisMonthEarnings(sessions: AdvisoryEarningSession[], now = new Date()): number {
  const y = now.getFullYear();
  const m = now.getMonth();
  return sessions
    .filter((s) => {
      if (s.displayStatus !== "完了" || s.paymentStatus == null) return false;
      if (!s.scheduledAt) return false;
      const d = new Date(s.scheduledAt);
      return d.getFullYear() === y && d.getMonth() === m;
    })
    .reduce((a, s) => a + s.rewardYen, 0);
}

/** 未払いの報酬合計（セッション） */
export function sumUnpaidSessionRewards(sessions: AdvisoryEarningSession[]): number {
  return sessions
    .filter((s) => s.displayStatus === "完了" && s.paymentStatus === "未払い")
    .reduce((a, s) => a + s.rewardYen, 0);
}

export function countCompletedSessions(sessions: AdvisoryEarningSession[]): number {
  return sessions.filter((s) => s.displayStatus === "完了").length;
}

export function getWithdrawalRequests(advisorId: string): WithdrawalRequest[] {
  return withdrawalRequests.filter((w) => w.advisorId === advisorId);
}

/** 申請中の出金額（未払い残高から差し引く） */
export function sumPendingWithdrawalAmount(advisorId: string): number {
  return getWithdrawalRequests(advisorId)
    .filter((w) => w.status === "申請中")
    .reduce((a, w) => a + w.amount, 0);
}

export function availableWithdrawalAmount(
  advisorId: string,
  sessions: AdvisoryEarningSession[]
): number {
  const unpaid = sumUnpaidSessionRewards(sessions);
  const held = sumPendingWithdrawalAmount(advisorId);
  return Math.max(0, unpaid - held);
}

export function createWithdrawalRequest(params: {
  advisorId: string;
  amount: number;
  bankAccountLabel: string;
}): WithdrawalRequest {
  const row: WithdrawalRequest = {
    id: `wd-${crypto.randomUUID()}`,
    advisorId: params.advisorId,
    amount: params.amount,
    bankAccountLabel: params.bankAccountLabel,
    status: "申請中",
    createdAt: new Date().toISOString(),
  };
  withdrawalRequests = [row, ...withdrawalRequests];
  return row;
}
