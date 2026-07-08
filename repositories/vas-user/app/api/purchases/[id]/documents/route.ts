import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

const SALE_DOC_TYPES = ["SALE_CONTRACT", "BROKERAGE_CONTRACT", "IMPORTANT_EXPLANATION"] as const;
const SETTLEMENT_DOC_TYPES = ["PAYMENT_AGREEMENT", "SETTLEMENT_STATEMENT"] as const;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const { id: purchaseId } = await params;
    const documents = await prisma.purchaseDocument.findMany({
      where: { purchase_id: purchaseId },
      orderBy: { created_at: "asc" },
    });
    return NextResponse.json(documents);
  } catch (error) {
    console.error("Fetch documents error:", error);
    return NextResponse.json(
      { error: "書類一覧を取得できませんでした。" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { id: purchaseId } = await params;
    const body = await req.json();
    const { document_type } = body;

    const purchase = await prisma.purchase.findUnique({ where: { id: purchaseId } });
    if (!purchase) {
      return NextResponse.json({ error: "買付が見つかりません" }, { status: 404 });
    }

    const atStage2 = purchase.current_stage === "SALES_CONTRACT" || purchase.stage === 2;
    const atStage4 = purchase.current_stage === "SETTLEMENT" || purchase.stage === 4;
    const allowed =
      (document_type === "SALE_CONTRACT" && atStage2) ||
      (SALE_DOC_TYPES.includes(document_type as (typeof SALE_DOC_TYPES)[number]) && atStage2) ||
      (SETTLEMENT_DOC_TYPES.includes(document_type as (typeof SETTLEMENT_DOC_TYPES)[number]) && atStage4);
    if (!allowed) {
      return NextResponse.json(
        { error: "この書類は現在作成できません。" },
        { status: 400 }
      );
    }

    const existing = await prisma.purchaseDocument.findFirst({
      where: { purchase_id: purchaseId, document_type: String(document_type) },
    });
    if (existing) {
      return NextResponse.json(existing);
    }

    const doc = await prisma.purchaseDocument.create({
      data: {
        purchase_id: purchaseId,
        document_type: String(document_type),
        status: "PENDING",
      },
    });
    return NextResponse.json(doc, { status: 201 });
  } catch (error) {
    console.error("Create document error:", error);
    return NextResponse.json(
      { error: "書類を作成できませんでした。" },
      { status: 500 }
    );
  }
}
