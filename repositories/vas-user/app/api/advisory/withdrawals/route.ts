import { NextRequest, NextResponse } from "next/server";
import {
  createWithdrawalRequest,
  getWithdrawalRequests,
} from "@/lib/advisory-earnings-data";

export async function GET(req: NextRequest) {
  const advisorId = req.nextUrl.searchParams.get("advisorId") ?? "tanaka";
  return NextResponse.json(getWithdrawalRequests(advisorId));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const advisorId = typeof body.advisorId === "string" ? body.advisorId : "tanaka";
    const amount = Number(body.amount);
    const bankAccountLabel =
      typeof body.bankAccountLabel === "string" ? body.bankAccountLabel.trim() : "";
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "出金額が不正です" }, { status: 400 });
    }
    if (!bankAccountLabel) {
      return NextResponse.json({ error: "振込先を入力してください" }, { status: 400 });
    }
    const row = createWithdrawalRequest({ advisorId, amount, bankAccountLabel });
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
