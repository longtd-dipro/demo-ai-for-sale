import { NextRequest, NextResponse } from "next/server";
import { Platform, Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import { getDummyPropertySeedForDb } from "@/lib/dummy-property-options";
import { buildPurchaseJsonFromLocal, saveLocalPurchaseDemo } from "@/lib/purchase-local-demo";

function parseOptionalDate(value: unknown): string | null {
  if (value == null || value === "") return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function parseDateOrUndefined(value: unknown): Date | undefined {
  if (value == null || value === "") return undefined;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function respondWithLocalDemo(body: {
  property_id: string;
  offer_price?: number;
  deposit_amount?: number;
  desired_handover_date?: string | null;
}) {
  const id = `local-${crypto.randomUUID()}`;
  saveLocalPurchaseDemo(id, {
    property_id: body.property_id,
    offer_price: body.offer_price != null && Number.isFinite(body.offer_price) ? body.offer_price : null,
    deposit_amount:
      body.deposit_amount != null && Number.isFinite(body.deposit_amount) ? body.deposit_amount : null,
    desired_handover_date: parseOptionalDate(body.desired_handover_date),
  });
  const json = buildPurchaseJsonFromLocal(id);
  if (!json) {
    return NextResponse.json({ error: "デモ応答の生成に失敗しました。" }, { status: 500 });
  }
  return NextResponse.json(json, { status: 201 });
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const purchases = await prisma.purchase.findMany({
      include: { property: true, documents: { orderBy: { created_at: "asc" } } },
      orderBy: { updated_at: "desc" },
    });
    return NextResponse.json(purchases);
  } catch (error) {
    console.error("Fetch purchases error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  let body: {
    property_id?: string;
    offer_price?: number;
    deposit_amount?: number;
    desired_handover_date?: string | null;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { property_id, offer_price, deposit_amount, desired_handover_date } = body;
  if (!property_id) {
    return NextResponse.json({ error: "property_id is required" }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return respondWithLocalDemo({
      property_id,
      offer_price,
      deposit_amount,
      desired_handover_date,
    });
  }

  try {
    const dummySeed = getDummyPropertySeedForDb(property_id);
    if (dummySeed) {
      await prisma.property.upsert({
        where: { id: dummySeed.id },
        create: {
          id: dummySeed.id,
          title: dummySeed.title,
          address: dummySeed.address,
          price: dummySeed.price,
          source_platform: Platform.INTERNAL,
        },
        update: { title: dummySeed.title },
      });
    } else {
      const prop = await prisma.property.findUnique({ where: { id: property_id } });
      if (!prop) {
        return NextResponse.json(
          {
            error:
              "選択した物件がデータベースに存在しません。連携物件（ダミー）を選ぶか、物件一覧を同期してください。",
          },
          { status: 400 }
        );
      }
    }

    const purchase = await prisma.purchase.create({
      data: {
        property_id,
        user_id: "default-user",
        stage: 1,
        current_stage: "BUY_APPLICATION",
        status: "in_progress",
        offer_price: offer_price != null ? Number(offer_price) : undefined,
        deposit_amount: deposit_amount != null ? Number(deposit_amount) : undefined,
        desired_handover_date: parseDateOrUndefined(desired_handover_date),
      },
      include: { property: true, documents: true },
    });
    return NextResponse.json(purchase, { status: 201 });
  } catch (error) {
    console.error("Create purchase error:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return NextResponse.json(
          { error: "物件が見つかりません。連携物件を選び直してください。" },
          { status: 400 }
        );
      }
    }

    return respondWithLocalDemo({
      property_id,
      offer_price,
      deposit_amount,
      desired_handover_date,
    });
  }
}
