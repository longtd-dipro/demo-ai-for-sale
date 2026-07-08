import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import type { BankListItem, CreateBankBody } from "@/lib/bank-types";
import { mergeDemoWithDbRows } from "@/lib/banks-default-list";
import { getMemoryBanks, pushMemoryBank } from "@/lib/banks-memory";

function mapPrismaToListItem(b: {
  id: string;
  bank_name: string;
  branch_name: string | null;
  contact_person: string | null;
  contact_info: string | null;
  interest_rate: number | null;
  loan_amount: number | null;
  loan_term: number | null;
  ltv_percent: number | null;
  loan_product_type: string | null;
  review_speed: string | null;
  review_difficulty: string | null;
  memo: string | null;
  status: string;
  created_at: Date;
}): BankListItem {
  return {
    id: b.id,
    bank_name: b.bank_name,
    branch_name: b.branch_name,
    contact_person: b.contact_person,
    contact_info: b.contact_info,
    interest_rate: b.interest_rate,
    loan_amount: b.loan_amount,
    loan_term: b.loan_term,
    ltv_percent: b.ltv_percent,
    loan_product_type: b.loan_product_type,
    review_speed: b.review_speed,
    review_difficulty: b.review_difficulty,
    memo: b.memo,
    status: b.status,
    created_at: b.created_at.toISOString(),
  };
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(mergeDemoWithDbRows(getMemoryBanks()));
  }
  try {
    const rows = await prisma.bank.findMany({
      orderBy: { updated_at: "desc" },
    });
    const mapped = rows.map(mapPrismaToListItem);
    return NextResponse.json(mergeDemoWithDbRows(mapped));
  } catch (e) {
    console.error("banks GET", e);
    return NextResponse.json(mergeDemoWithDbRows(getMemoryBanks()));
  }
}

export async function POST(req: NextRequest) {
  let body: CreateBankBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { bank_name, branch_name } = body;
  if (!bank_name?.trim() || !branch_name?.trim()) {
    return NextResponse.json(
      { error: "銀行名と支店名は必須です。" },
      { status: 400 }
    );
  }

  const prisma = getPrisma();
  if (!prisma) {
    const row: BankListItem = {
      id: `mem-${crypto.randomUUID()}`,
      bank_name: bank_name.trim(),
      branch_name: branch_name.trim(),
      contact_person: body.contact_person?.trim() || null,
      contact_info: body.contact_info?.trim() || null,
      interest_rate: body.interest_rate != null ? Number(body.interest_rate) : null,
      loan_amount: body.loan_amount != null ? Number(body.loan_amount) : null,
      loan_term: body.loan_term != null ? Number(body.loan_term) : null,
      ltv_percent: body.ltv_percent != null ? Number(body.ltv_percent) : null,
      loan_product_type: body.loan_product_type?.trim() || null,
      review_speed: body.review_speed?.trim() || null,
      review_difficulty: body.review_difficulty?.trim() || null,
      memo: body.memo?.trim() || null,
      status: "REGISTERED",
      created_at: new Date().toISOString(),
    };
    pushMemoryBank(row);
    return NextResponse.json(row, { status: 201 });
  }

  try {
    const created = await prisma.bank.create({
      data: {
        bank_name: bank_name.trim(),
        branch_name: branch_name.trim(),
        contact_person: body.contact_person?.trim() || null,
        contact_info: body.contact_info?.trim() || null,
        interest_rate: body.interest_rate != null ? Number(body.interest_rate) : null,
        loan_amount: body.loan_amount != null ? Number(body.loan_amount) : null,
        loan_term: body.loan_term != null ? Number(body.loan_term) : null,
        ltv_percent: body.ltv_percent != null ? Number(body.ltv_percent) : null,
        loan_product_type: body.loan_product_type?.trim() || null,
        review_speed: body.review_speed?.trim() || null,
        review_difficulty: body.review_difficulty?.trim() || null,
        memo: body.memo?.trim() || null,
        status: "REGISTERED",
      },
    });
    return NextResponse.json(mapPrismaToListItem(created), { status: 201 });
  } catch (e) {
    console.error("banks POST (fallback memory)", e);
    const row: BankListItem = {
      id: `mem-${crypto.randomUUID()}`,
      bank_name: bank_name.trim(),
      branch_name: branch_name.trim(),
      contact_person: body.contact_person?.trim() || null,
      contact_info: body.contact_info?.trim() || null,
      interest_rate: body.interest_rate != null ? Number(body.interest_rate) : null,
      loan_amount: body.loan_amount != null ? Number(body.loan_amount) : null,
      loan_term: body.loan_term != null ? Number(body.loan_term) : null,
      ltv_percent: body.ltv_percent != null ? Number(body.ltv_percent) : null,
      loan_product_type: body.loan_product_type?.trim() || null,
      review_speed: body.review_speed?.trim() || null,
      review_difficulty: body.review_difficulty?.trim() || null,
      memo: body.memo?.trim() || null,
      status: "REGISTERED",
      created_at: new Date().toISOString(),
    };
    pushMemoryBank(row);
    return NextResponse.json(row, { status: 201 });
  }
}
