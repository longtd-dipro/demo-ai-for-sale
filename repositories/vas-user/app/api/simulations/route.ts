import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const { property_id, simulation_type } = await req.json();

    if (!property_id || !simulation_type) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const simulation = await prisma.vasSimulation.create({
      data: {
        property_id,
        simulation_type,
        status: "OPEN",
      },
    });

    return NextResponse.json(simulation);
  } catch (error) {
    console.error("Create simulation error:", error);
    return NextResponse.json({ error: "シミュレーションを作成できませんでした。" }, { status: 500 });
  }
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const simulations = await prisma.vasSimulation.findMany({
      include: {
        property: true,
      },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(simulations);
  } catch (error) {
    return NextResponse.json({ error: "シミュレーション一覧を取得できませんでした。" }, { status: 500 });
  }
}
