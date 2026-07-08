import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { Platform } from "@prisma/client";

function normalizePlatform(value: string | undefined): Platform | null {
  if (!value) return null;
  const v = String(value).toUpperCase();
  if (v === "RAKUMACHI" || v === "SUUMO" || v === "HOMES" || v === "INTERNAL") {
    return v as Platform;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const data = await req.json();

    const {
      title,
      price,
      address,
      station,
      nearest_station,
      building_age,
      area,
      floor_area,
      yield: propertyYield,
      image_urls,
      source_platform,
      source_url,
    } = data;

    if (!title || price == null || !address) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const stationValue = station ?? nearest_station;
    const areaValue = area ?? floor_area;
    const platform = normalizePlatform(source_platform) ?? Platform.INTERNAL;

    const count = await prisma.property.count();
    const property_code = `P-${String(count + 1).padStart(4, "0")}`;

    const property = await prisma.property.create({
      data: {
        property_code,
        title,
        price: parseFloat(String(price)),
        address,
        nearest_station: stationValue ?? null,
        building_age: building_age != null ? parseInt(String(building_age), 10) : null,
        floor_area: areaValue != null ? parseFloat(String(areaValue)) : null,
        yield: propertyYield != null ? parseFloat(String(propertyYield)) : null,
        image_urls: Array.isArray(image_urls) ? image_urls : null,
        source_platform: platform,
        source_url: source_url ?? null,
        latitude: 35.6895 + (Math.random() - 0.5) * 0.01,
        longitude: 139.6917 + (Math.random() - 0.5) * 0.01,
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Save property error:", error);
    return NextResponse.json({ error: "物件を保存できませんでした。" }, { status: 500 });
  }
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json([]);
  }
  try {
    const properties = await prisma.property.findMany({
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(properties);
  } catch (error) {
    console.error("Fetch properties error:", error);
    return NextResponse.json({ error: "物件一覧を取得できませんでした。" }, { status: 500 });
  }
}
