import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { id: purchaseId, docId } = await params;
    const body = await req.json();
    const { status } = body;

    const doc = await prisma.purchaseDocument.findFirst({
      where: { id: docId, purchase_id: purchaseId },
    });
    if (!doc) {
      return NextResponse.json(
        { error: "書類が見つかりません" },
        { status: 404 }
      );
    }

    const updated = await prisma.purchaseDocument.update({
      where: { id: docId },
      data: { status: status ?? doc.status },
    });

    if (status === "CONFIRMED") {
      const purchase = await prisma.purchase.findUnique({
        where: { id: purchaseId },
        include: { documents: true },
      });
      if (!purchase) return NextResponse.json(updated);

      const saleDocTypes = ["SALE_CONTRACT", "BROKERAGE_CONTRACT", "IMPORTANT_EXPLANATION"];
      const settlementDocTypes = ["PAYMENT_AGREEMENT", "SETTLEMENT_STATEMENT"];

      if (purchase.current_stage === "SALES_CONTRACT" && saleDocTypes.includes(doc.document_type)) {
        const saleDocs = purchase.documents.filter((d) => saleDocTypes.includes(d.document_type));
        const afterConfirm = saleDocs.map((d) => (d.id === docId ? "CONFIRMED" : d.status));
        if (afterConfirm.every((s) => s === "CONFIRMED")) {
          await prisma.purchase.update({
            where: { id: purchaseId },
            data: { stage: 3, current_stage: "LOAN_APPROVAL" },
          });
        }
      }

      if (purchase.current_stage === "SETTLEMENT") {
        const settlementDocs = purchase.documents.filter((d) =>
          settlementDocTypes.includes(d.document_type)
        );
        const afterConfirm = settlementDocs.map((d) =>
          d.id === docId ? "CONFIRMED" : d.status
        );
        if (afterConfirm.every((s) => s === "CONFIRMED")) {
          await prisma.purchase.update({
            where: { id: purchaseId },
            data: { status: "completed" },
          });
        }
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update document error:", error);
    return NextResponse.json(
      { error: "書類を更新できませんでした。" },
      { status: 500 }
    );
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { id: purchaseId, docId } = await params;
    const doc = await prisma.purchaseDocument.findFirst({
      where: { id: docId, purchase_id: purchaseId },
      include: { purchase: { include: { property: true } } },
    });
    if (!doc) {
      return NextResponse.json(
        { error: "書類が見つかりません" },
        { status: 404 }
      );
    }
    return NextResponse.json(doc);
  } catch (error) {
    console.error("Fetch document error:", error);
    return NextResponse.json(
      { error: "書類を取得できませんでした。" },
      { status: 500 }
    );
  }
}
