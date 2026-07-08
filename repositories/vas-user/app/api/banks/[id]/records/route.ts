import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Mock records logic
    const DUMMY_RECORDS = [
      { id: "r1", bank_id: id, bank_name: "三井住友銀行", branch_name: "渋谷支店", home_pref: "東京都", home_city: "港区", property_pref: "東京都", property_city: "渋谷区", loan_status: "融資OK", approval_date: "2024-03", structure: "RC", property_price: 85000000, loan_amount: 80000000, interest_rate: 1.45, loan_term: 35, attribute: "公務員", body: "スムーズな審査でした。\n担当者のレスポンスも良く、希望額通りに承認いただきました。", is_own: true, created_at: new Date().toISOString() },
      { id: "r2", bank_id: id, bank_name: "みずほ銀行", branch_name: "新宿支店", home_pref: "神奈川県", home_city: "横浜市", property_pref: "東京都", property_city: "新宿区", loan_status: "融資NG", approval_date: "2024-02", structure: "W", property_price: 45000000, loan_amount: null, interest_rate: null, loan_term: null, attribute: "会社員", body: "耐用年数オーバーのためNGの回答。", is_own: false, created_at: new Date().toISOString() },
    ];

    return NextResponse.json(DUMMY_RECORDS);
  } catch (error) {
    console.error("Fetch bank records error:", error);
    return NextResponse.json(
      { error: "実績一覧を取得できませんでした。" },
      { status: 500 }
    );
  }
}
