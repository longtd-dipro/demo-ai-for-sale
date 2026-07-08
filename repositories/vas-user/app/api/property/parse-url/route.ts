import { NextRequest, NextResponse } from "next/server";
import { parsePropertyUrl } from "@/services/propertyScraper";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }
    const property = await parsePropertyUrl(url);
    return NextResponse.json(property);
  } catch (error) {
    console.error("Scraping error:", error);
    return NextResponse.json({ error: "物件情報を取得できませんでした。" }, { status: 500 });
  }
}
