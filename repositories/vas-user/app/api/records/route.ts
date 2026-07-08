import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "DATABASE_URL が未設定です。" }, { status: 503 });
  }
  try {
    const body = await req.json();
    const {
      bank_id,
      bank_name,
      branch_name,
      home_pref,
      home_city,
      corporate_pref,
      corporate_city,
      property_pref,
      property_city,
      branch_manager_name,
      person_in_charge,
      loan_status,
      approval_date,
      is_vas_brokerage,
      structure,
      building_date,
      property_price,
      loan_amount,
      interest_rate,
      loan_term,
      own_capital,
      department,
      title,
      body: recordBody
    } = body;

    // Optional: add validation

    const record = await prisma.bankRecord.create({
      data: {
        bank_id: bank_id || null, // Connect if bank_id matches a Bank, else just string
        bank_name: bank_name,
        branch_name: branch_name || null,
        home_pref: home_pref || null,
        home_city: home_city || null,
        corporate_pref: corporate_pref || null,
        corporate_city: corporate_city || null,
        property_pref: property_pref || null,
        property_city: property_city || null,
        branch_manager_name: branch_manager_name || null,
        person_in_charge: person_in_charge || null,
        loan_status: loan_status || null,
        approval_date: approval_date || null,
        is_vas_brokerage: Boolean(is_vas_brokerage),
        structure: structure || null,
        building_date: building_date || null,
        property_price: property_price != null ? parseFloat(property_price) : null,
        loan_amount: loan_amount != null ? parseFloat(loan_amount) : null,
        interest_rate: interest_rate != null ? parseFloat(interest_rate) : null,
        loan_term: loan_term != null ? parseInt(loan_term, 10) : null,
        own_capital: own_capital != null ? parseFloat(own_capital) : null,
        department: department || null,
        title: title || null,
        body: recordBody || null,
      }
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Create bank record error:", error);
    return NextResponse.json(
      { error: "実績を登録できませんでした。" },
      { status: 500 }
    );
  }
}
