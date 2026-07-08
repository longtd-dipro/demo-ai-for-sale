import { NextRequest, NextResponse } from 'next/server';
import { getPurchaseTransactionDetail } from '@/lib/purchase-transaction-data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const transaction = getPurchaseTransactionDetail(id);
  
  if (!transaction) {
    return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
  }
  
  return NextResponse.json(transaction);
}
