import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(DUMMY_RECORDS);
}

const DUMMY_RECORDS = [
  { id: "r1", bank_name: "三井住友銀行", branch_name: "渋谷支店", property_pref: "東京都", property_city: "渋谷区", loan_status: "融資OK", approval_date: "2024-03", structure: "RC", property_price: 85000000, loan_amount: 80000000, interest_rate: 1.45, loan_term: 35, department: "会社員", is_bookmarked: false, is_own: true, created_at: new Date().toISOString() },
  { id: "r2", bank_name: "みずほ銀行", branch_name: "新宿支店", property_pref: "東京都", property_city: "新宿区", loan_status: "融資OK", approval_date: "2024-02", structure: "SRC", property_price: 120000000, loan_amount: 100000000, interest_rate: 1.35, loan_term: 30, department: "役員", is_bookmarked: true, is_own: false, created_at: new Date().toISOString() },
  { id: "r3", bank_name: "大阪商工信用金庫", branch_name: "本店", property_pref: "大阪府", property_city: "中央区", loan_status: "融資NG", approval_date: "2024-01", structure: "W", property_price: 45000000, loan_amount: 0, interest_rate: null, loan_term: null, department: "自営業者", is_bookmarked: false, is_own: false, created_at: new Date().toISOString() },
  { id: "r4", bank_name: "横浜銀行", branch_name: "横浜駅前支店", property_pref: "神奈川県", property_city: "横浜市西区", loan_status: "融資OK", approval_date: "2024-03", structure: "RC", property_price: 68000000, loan_amount: 60000000, interest_rate: 1.6, loan_term: 25, department: "公務員", is_bookmarked: false, is_own: true, created_at: new Date().toISOString() },
  { id: "r5", bank_name: "福岡銀行", branch_name: "博多支店", property_pref: "福岡県", property_city: "博多区", loan_status: "判断待ち", approval_date: "2024-03", structure: "S", property_price: 52000000, loan_amount: 48000000, interest_rate: 1.7, loan_term: 30, department: "会社員", is_bookmarked: true, is_own: false, created_at: new Date().toISOString() },
];
