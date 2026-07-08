import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { PurchaseStage } from "@prisma/client";
import { buildPurchaseJsonFromLocal } from "@/lib/purchase-local-demo";

const STAGE_MAP: Record<number, PurchaseStage> = {
  1: "BUY_APPLICATION",
  2: "SALES_CONTRACT",
  3: "LOAN_APPROVAL",
  4: "SETTLEMENT",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const local = buildPurchaseJsonFromLocal(id);
    if (local) {
      return NextResponse.json(local);
    }

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "買付が見つかりません" }, { status: 404 });
    }

    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: {
        property: true,
        documents: { orderBy: { created_at: "asc" } },
        loan_approval: true,
        bank: true,
      },
    });
    if (!purchase) {
      return NextResponse.json(
        { error: "買付が見つかりません" },
        { status: 404 }
      );
    }
    return NextResponse.json(purchase);
  } catch (error) {
    console.error("Fetch purchase error:", error);
    return NextResponse.json(
      { error: "買付を取得できませんでした。" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json(
        { error: "データベースが未設定のため更新できません。" },
        { status: 503 }
      );
    }

    const purchase = await prisma.purchase.findUnique({ where: { id } });
    if (!purchase) {
      return NextResponse.json(
        { error: "買付が見つかりません" },
        { status: 404 }
      );
    }

    const {
      stage,
      current_stage,
      status,
      offer_price,
      deposit_amount,
      desired_handover_date,
      bank_id,
      bank_name,
      approval_date,
      loan_amount,
      interest_rate,
      loan_term,
    } = body;

    const data: Record<string, unknown> = {};

    if (bank_id !== undefined) {
      if (bank_id === null || bank_id === "") {
        data.bank_id = null;
        data.bank_name = null;
      } else {
        data.bank_id = bank_id;
        const b = await prisma.bank.findUnique({ where: { id: bank_id } });
        if (b) {
          data.bank_name = [b.bank_name, b.branch_name].filter(Boolean).join(" ");
        }
      }
    } else if (bank_name !== undefined) {
      data.bank_name = bank_name;
    }

    if (stage !== undefined && stage >= 1 && stage <= 4) {
      data.stage = Number(stage);
      data.current_stage = STAGE_MAP[stage as 1 | 2 | 3 | 4];
    }
    if (current_stage !== undefined) {
      const valid = ["BUY_APPLICATION", "SALES_CONTRACT", "LOAN_APPROVAL", "SETTLEMENT"];
      if (valid.includes(current_stage)) data.current_stage = current_stage as PurchaseStage;
    }
    if (status !== undefined) data.status = String(status);
    if (offer_price !== undefined) data.offer_price = Number(offer_price);
    if (deposit_amount !== undefined) data.deposit_amount = Number(deposit_amount);
    if (desired_handover_date !== undefined) data.desired_handover_date = new Date(desired_handover_date);
    if (approval_date !== undefined) data.approval_date = new Date(approval_date);
    if (loan_amount !== undefined) data.loan_amount = Number(loan_amount);
    if (interest_rate !== undefined) data.interest_rate = Number(interest_rate);
    if (loan_term !== undefined) data.loan_term = Number(loan_term);

    const updated = await prisma.purchase.update({
      where: { id },
      data: data as never,
      include: {
        property: true,
        documents: { orderBy: { created_at: "asc" } },
        loan_approval: true,
        bank: true,
      },
    });

    const nextStage = (updated as { current_stage: string }).current_stage;

    if (nextStage === "SALES_CONTRACT") {
      const existing = await prisma.purchaseDocument.count({
        where: { purchase_id: id },
      });
      if (existing === 0) {
        await prisma.purchaseDocument.createMany({
          data: [
            { purchase_id: id, document_type: "SALE_CONTRACT", status: "PENDING" },
            { purchase_id: id, document_type: "BROKERAGE_CONTRACT", status: "PENDING" },
            { purchase_id: id, document_type: "IMPORTANT_EXPLANATION", status: "PENDING" },
          ],
        });
      }
    }
    if (nextStage === "SETTLEMENT") {
      const existing = await prisma.purchaseDocument.count({
        where: {
          purchase_id: id,
          document_type: { in: ["PAYMENT_AGREEMENT", "SETTLEMENT_STATEMENT"] },
        },
      });
      if (existing === 0) {
        await prisma.purchaseDocument.createMany({
          data: [
            { purchase_id: id, document_type: "PAYMENT_AGREEMENT", status: "PENDING" },
            { purchase_id: id, document_type: "SETTLEMENT_STATEMENT", status: "PENDING" },
          ],
        });
      }
    }

    const u = updated as {
      bank_name: string | null;
      approval_date: Date | null;
      loan_amount: number | null;
      interest_rate: number | null;
      loan_term: number | null;
    };

    if (stage === 4 && (u.bank_name != null || u.loan_amount != null)) {
      await prisma.loanApproval.upsert({
        where: { purchase_id: id },
        create: {
          purchase_id: id,
          bank_name: u.bank_name ?? undefined,
          approval_date: u.approval_date ?? undefined,
          loan_amount: u.loan_amount ?? undefined,
          interest_rate: u.interest_rate ?? undefined,
          loan_term: u.loan_term ?? undefined,
        },
        update: {
          bank_name: u.bank_name ?? undefined,
          approval_date: u.approval_date ?? undefined,
          loan_amount: u.loan_amount ?? undefined,
          interest_rate: u.interest_rate ?? undefined,
          loan_term: u.loan_term ?? undefined,
        },
      });
    }

    const withDocs = await prisma.purchase.findUnique({
      where: { id },
      include: {
        property: true,
        documents: { orderBy: { created_at: "asc" } },
        loan_approval: true,
        bank: true,
      },
    });
    return NextResponse.json(withDocs ?? updated);
  } catch (error) {
    console.error("Update purchase error:", error);
    return NextResponse.json(
      { error: "買付を更新できませんでした。" },
      { status: 500 }
    );
  }
}
