import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { id } = await params;
    const property = await prisma.property.findUnique({
      where: { id },
    });
    if (!property) {
      return NextResponse.json({ error: "物件が見つかりません" }, { status: 404 });
    }
    return NextResponse.json(property);
  } catch (error) {
    console.error("Fetch property error:", error);
    return NextResponse.json({ error: "物件を取得できませんでした。" }, { status: 500 });
  }
}
