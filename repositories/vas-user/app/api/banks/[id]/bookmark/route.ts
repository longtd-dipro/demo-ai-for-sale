import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // In Next.js 15, params is a promise
) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { id } = await params;
    
    // Find the current bank to get the current is_bookmarked state
    const currentBank = await prisma.bank.findUnique({
      where: { id },
      select: { is_bookmarked: true }
    });

    if (!currentBank) {
      return NextResponse.json({ error: "Bank not found" }, { status: 404 });
    }

    // Toggle the bookmark
    const updatedBank = await prisma.bank.update({
      where: { id },
      data: { is_bookmarked: !currentBank.is_bookmarked },
    });

    return NextResponse.json(updatedBank);
  } catch (error) {
    console.error("Toggle bookmark error:", error);
    return NextResponse.json(
      { error: "ブックマークを更新できませんでした。" },
      { status: 500 }
    );
  }
}
