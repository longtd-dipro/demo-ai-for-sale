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
    const bank = await prisma.bank.findUnique({ where: { id } });
    if (!bank) {
      return NextResponse.json(
        { error: "金融機関が見つかりません" },
        { status: 404 }
      );
    }
    return NextResponse.json(bank);
  } catch (error) {
    console.error("Fetch bank error:", error);
    return NextResponse.json(
      { error: "金融機関を取得できませんでした。" },
      { status: 500 }
    );
  }
}
