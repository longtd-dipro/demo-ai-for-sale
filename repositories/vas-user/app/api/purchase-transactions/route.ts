import { NextResponse } from 'next/server';
import { getPurchaseTransactions, createPurchaseTransaction } from '@/lib/purchase-transaction-data';

export async function GET() {
  const transactions = getPurchaseTransactions();
  return NextResponse.json(transactions);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newTx = createPurchaseTransaction(body);
    return NextResponse.json(newTx, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
